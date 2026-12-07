# Konfirs web platform

Five hosts, one Next application, one database. The accounting practice
(`konfirs.com`), the product (`liro.konfirs.com`), the analysis service
(`intelligence.konfirs.com`), the reporting service (`insights.konfirs.com`)
and the courses (`akademija.konfirs.com`).

Everything a visitor reads is a document in Payload; the code holds the
sections those documents are assembled from, the arithmetic, and the routes
that cannot be a document.

## Running it

You need Node 22+, pnpm, and PostgreSQL 16 with `pgvector`, `pg_trgm` and
`unaccent`.

```bash
pnpm install
cp .env.example .env
```

Create the database and its extensions:

```bash
createdb -O konfirs konfirs
psql -d konfirs -c 'CREATE EXTENSION vector; CREATE EXTENSION pg_trgm; CREATE EXTENSION unaccent;'
```

Fill the database and start the server:

```bash
pnpm seed
pnpm dev
```

The seed prints the administrator's e-mail, first password and TOTP secret
once. Put the secret into an authenticator app before the first login: the
platform allows no account without a second factor, and the secret cannot be
read back out of the database.

### The hosts in development

Every `*.localhost` name resolves to 127.0.0.1 without touching `/etc/hosts`:

| Host         | Address                                    |
| ------------ | ------------------------------------------ |
| Konfirs      | http://www.konfirs.localhost:3000          |
| Liro         | http://liro.konfirs.localhost:3000         |
| Intelligence | http://intelligence.konfirs.localhost:3000 |
| Insights     | http://insights.konfirs.localhost:3000     |
| Akademija    | http://akademija.konfirs.localhost:3000    |
| Admin        | http://www.konfirs.localhost:3000/admin    |

Two addresses worth knowing while building:

- `/_blocks` — every section type, in every variant, in every host's theme,
  with a chooser for the three accent candidates. Development only.
- `?pismo=cir` — the same page in Cyrillic. The choice is remembered in a
  cookie. Nothing is stored twice: the conversion happens on the server, in
  the message catalogue and in every string coming out of the database.

## Commands

| Command                                | What it does                                                  |
| -------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                             | Development server.                                           |
| `pnpm build` / `pnpm start`            | Production build and server.                                  |
| `pnpm seed`                            | Fill or refresh the seeded content. Safe to re-run.           |
| `pnpm verify`                          | Formatting, lint, types and tests. Run before committing.     |
| `pnpm test`                            | Unit tests.                                                   |
| `pnpm e2e`                             | Playwright tests.                                             |
| `pnpm smoke`                           | Every address, against a running `pnpm dev`.                  |
| `pnpm generate:types`                  | Regenerate `src/payload-types.ts` after a collection changes. |
| `pnpm migrate:create` / `pnpm migrate` | Database migrations, for production.                          |

## How it is put together

```
src/
  app/(sites)/[site]/[locale]/   every public page of every host
  app/(payload)/                 the admin
  proxy.ts                       host and locale decided here, once
  lib/site.ts                    the host table: one entry per host
  lib/i18n/                      locales, scripts, transliteration, formatting
  lib/access/                    who may see what. One function, used everywhere
  lib/calculators/               the arithmetic, as pure functions with tests
  lib/forms/                     schemas, anti-spam, the server action
  payload/collections/           the content model
  payload/blocks/                the section types an editor can choose
  components/sections/           one component per section type
  components/blocks/             the block-to-component map
scripts/seed/                    the seed, split by what it fills
docker/                          compose, Caddy and the image for the VPS
docs/DECISIONS.md                every deviation from the brief, with reasons
```

A request takes this path: `proxy.ts` reads the `Host` header, decides the
host and the locale, and rewrites the URL to `/{site}/{locale}{path}`. The
route under `app/(sites)/[site]/[locale]` looks the page up by slug, and
`components/blocks/render-page.tsx` renders its sections.

Adding a host is one entry in `src/lib/site.ts`, one row in the
`siteSettings` global, and one `pages` document with the slug `pocetna`.

Adding a section type is three places: a block config in
`src/payload/blocks`, a component in `src/components/sections`, and one line
in the map in `src/components/blocks/render-blocks.tsx`. `/_blocks` shows
whether you missed one.

## Adding a language

Five steps, in this order. They were found by adding `sl` to a working
checkout, seeing it serve `/sl` on every host, and taking it out again.

1. **`src/lib/i18n/locales.ts`** — the code in `LOCALES`, and an entry in
   `LOCALE_META` with the label as it is written in that language and the
   BCP 47 tag for `lang` and `hreflang`.
2. **`messages/<code>.json`** — the whole catalogue. A missing key is a crash
   in production and a silent fallback in development, and the test in
   `src/lib/i18n/__tests__/messages.test.ts` refuses a key that is in one
   language and not the other, so start from `en.json` and translate.
3. **`pnpm generate:types`** — Payload generates the union every query is
   typed against. Skip this and `pnpm typecheck` fails in a dozen places with
   "not assignable to `'sr' | 'en'`"; it is not a code change, it is a
   generated file nobody edits by hand.
4. **The launch-set assertion** in `messages.test.ts` ("has one file per
   locale"), which pins the list on purpose so that a language cannot be
   added by accident.
5. **Start the application once** against the database. Payload stores the
   locale as an enum value in every localized table and adds the new one on
   the next schema push, without asking anything.

Nothing else. The proxy, the prefix in the address, the language switcher,
`hreflang`, the canonical and the Payload admin all read the same list. The
Cyrillic rendering is not affected, because it is a script of `sr` rather
than a locale of its own.

Taking a language out again is the same five steps in reverse, with one
remainder: the value stays in the database's locale enums, because Postgres
does not drop an enum value. It is unreachable once the code is gone.

That exercise also found a real fault: `pageHref` in the blog index had
`'sr' | 'en'` typed into it by hand rather than `Locale`. It is `Locale` now,
and it is the sort of thing only this exercise finds.

## What is not built yet

Block A laid the foundation and Block B is building the pages on top of it.
These addresses are linked from the shell or the seeded pages and are still
to be written:

- `/pretraga`, which waits on the Meilisearch index (brief section 9)
- the pages of liro, intelligence, insights and akademija beyond their home
  page and blog: `/kursevi`, `/poredjenje/[competitor]`, `/changelog`,
  `/arhiva-pitanja`, `/primeri-izvestaja`, `/kako-citati-bilans`,
  `/jedno-pitanje`, `/probni-izvestaj`
- `/nalog/*`, the members area, two-factor enrolment, plans, orders, the pro
  forma PDF and the IPS QR
- the newsletter job that actually sends the monthly message

What Block B has added so far: the blog and its feed, the five calculators,
documents, the knowledge base, the glossary, industries, case studies, the
filing calendar and its iCal feed, the intake questionnaire with chunked
uploads, the paušal-or-d.o.o. chooser, the share images, newsletter
confirmation and unsubscription, and draft preview.

## Things that are decisions, not oversights

- **No telephone number.** Not in a form, not in the footer, not in the
  structured data. Contact is written, on `office@konfirs.com` and through the
  forms. The footer says why in one sentence.
- **No cookie banner,** because there are no tracking cookies to consent to.
- **Seeded copy is marked.** Every seeded document carries `[PLACEHOLDER]` in
  its text and in `placeholderNote`. Nothing seeded is a promise to anyone.
- **Prices, testimonials, the team and the 2027 tax table are not filled in.**
  They are the things only Veljko can supply, and inventing them would be
  worse than leaving them visible as gaps.
- **The chooser's judgements are drafts.** `/pausal-ili-doo` separates what
  the law settles from what Konfirs thinks; the second kind is wording to be
  confirmed, and the page tells the reader as much.
- **E-mails are Serbian only.** The templates make promises about response
  times, and translating them before the wording is confirmed would mean
  writing them twice.
- **Share images use the layout engine's font,** because the brand faces are
  not readable from a route handler. One file changes when the font files
  arrive.
- **The worked balance sheet is invented.** `/kako-citati-bilans` says so
  twice. The figures hold together and the readings are computed from them,
  but the example, and the profit-tax rate it uses, are Veljko's to confirm.
- **No favicon.** Every host answers 404 for `/favicon.ico`, because the mark
  is one of the files still to be supplied. It is a single file per host once
  the artwork arrives, and the wordmark's placeholder symbol is marked in the
  markup so nobody ships it by accident.

`docs/DECISIONS.md` has the rest, including the places where the
implementation departs from the build brief and why.
