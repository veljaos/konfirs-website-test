# Konfirs web platform

Five hosts, one Next application, one database. The accounting practice
(`konfirs.com`), the product (`liro.konfirs.com`), the analysis service
(`intelligence.konfirs.com`), the reporting service (`insights.konfirs.com`)
and the courses (`akademija.konfirs.com`).

Everything a visitor reads is a document in Payload; the code holds the
sections those documents are assembled from, the arithmetic, and the routes
that cannot be a document.

## Running it

You need Node 26, the line `.nvmrc` pins (22.18 or newer also works),
pnpm, and PostgreSQL 16 with `pgvector`,
`pg_trgm` and `unaccent`. The simplest way to all three is the container —
the steps for Windows and for Linux are in the [README](../README.md), and
they are the same steps on both.

The short version, once Docker is running:

```bash
pnpm install
cp .env.example .env
docker run --name konfirs-db -e POSTGRES_USER=konfirs -e POSTGRES_PASSWORD=konfirs -e POSTGRES_DB=konfirs -p 5432:5432 -d pgvector/pgvector:pg16
docker exec konfirs-db psql -U konfirs -d konfirs -c "CREATE EXTENSION IF NOT EXISTS vector; CREATE EXTENSION IF NOT EXISTS pg_trgm; CREATE EXTENSION IF NOT EXISTS unaccent;"
pnpm seed
pnpm dev
```

A Postgres already on the machine works just as well; point `DATABASE_URI`
at it and create the three extensions in the database it serves.

### On Windows

Nothing here is bash. Every command in this repository is a Node script or
a one-line call, and every path is built with `node:path`, so PowerShell
needs no Git Bash and no WSL. Two things are worth knowing:

- `.gitattributes` stores every text file with LF and checks it out with LF
  on Windows too. An editor that insists on CRLF will show whole files as
  changed; set it to keep the file's own endings.
- `pnpm dev` and `pnpm smoke` are two terminals, not one: the smoke check
  asks a server that is already up.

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
| `pnpm e2e`                             | Playwright: accessibility and smoke, against a running site.  |
| `pnpm smoke`                           | Every address, against a running server. `--base` for a port. |
| `pnpm reindex`                         | Rebuild the search index from the database.                   |
| `pnpm newsletter`                      | List what is waiting, or send one. See the runbook.           |
| `pnpm generate:types`                  | Regenerate `src/payload-types.ts` after a collection changes. |
| `pnpm migrate:create` / `pnpm migrate` | Database migrations, for production.                          |
| `pnpm apr:import`                      | Import the APR company register by hand. Monthly on its own.  |
| `pnpm nbs:fetch`                       | Fetch one exchange-rate list now. On a schedule on its own.   |
| `pnpm nbs:probe`                       | Print what the National Bank's service actually answers.      |
| `pnpm folio:types`                     | Print the document engine's catalogue of type keys.           |

`pnpm e2e` runs against a server that is already up rather than starting
one, and the whole suite wants a production build (`pnpm build && pnpm
start`): the link crawl asks for every address on five hosts, and a dev
server compiling each one as it goes runs out of memory before the end
— see `e2e/README.md`, which also explains the two variables the signed-in
tests need. Without them those tests skip and the rest runs.

Search needs Meilisearch. Without it the site falls back to a database
query, which is slower and unforgiving about spelling, so start one while
working on search:

```bash
docker run -p 7700:7700 -e MEILI_MASTER_KEY=dev getmeili/meilisearch:v1.60.2
```

Then put `MEILI_HOST` and `MEILI_MASTER_KEY` in `.env` and run
`pnpm reindex`.

## What comes from outside

Three things are not written here, and none of them is fetched while a
visitor waits. Each is imported on a schedule, stored in Postgres, and read
from there, so a page always says the date of what it is showing and a bad
afternoon at the other end is invisible.

| What                    | Where from                   | How often               | Without it                                        |
| ----------------------- | ---------------------------- | ----------------------- | ------------------------------------------------- |
| The company register    | APR open data, one bulk file | 3rd of the month, 02h   | The questionnaire asks for the company name       |
| The exchange rates      | NBS `ExchangeRateXmlService` | 07:30, 10:30, 13:30 UTC | The currency calculator says no rate is available |
| The generated documents | liro-folio, its own service  | While the visitor waits | The page says the document cannot be made yet     |

The first two are jobs on Payload's own queue (`src/payload/jobs`), so there
is no crontab and no second container; the admin lists every run under Jobs,
and the reports page counts what was imported and when. `RUN_JOBS=false`
turns them off on a machine that is only a copy.

The third is a service in the compose file, on the internal network only.
Its image is not published anywhere, so the server builds it, from a fresh
clone pinned by `LIRO_FOLIO_REF`:

```bash
scripts/build-liro-folio.sh
```

Compose runs that image and never builds; a missing image fails with a line
telling you to run the script. Nothing in the liro-folio repository changes
for this, and nothing is copied out of it into here. The runbook has the
reason and the three steps for an update.

It renders under its own licence, which is activated once inside the
container and kept in a volume, so a rebuild does not need it again:

```bash
docker compose exec documents liro-folio license activate <token>
docker compose exec documents liro-folio license status
```

A document type key is never invented: `pnpm folio:types` prints the
catalogue, and the key is typed into the `documents` row in the admin beside
the fields the visitor fills in.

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

## The exchange rate feed

`/srednji-kurs` is the page. The same list, for a machine, is at
`/srednji-kurs.json`, `/srednji-kurs.xml` and `/srednji-kurs.csv`. They are
open, need no key, allow any origin and are `noindex`.

They live outside the `(sites)` tree, in `src/app/srednji-kurs.<format>/`,
because the proxy passes any path with an extension through without
rewriting the host into it. All three call `serveFeed` in
`src/lib/nbs/respond.ts`; the shapes and the query parsing are pure
functions in `src/lib/nbs/feed.ts` and are tested without a database.

Parameters, each with a Serbian and an English spelling: `datum`/`date`,
`od`/`from`, `do`/`to`, `valuta`/`currency`, `lista`/`type`, and for CSV
`razdvojnik`/`sep`, `decimala`/`decimal`, `zaglavlje`/`header`, `bom`. JSON
takes `citko`/`pretty`. A day with no list of its own answers the list in
force on it, and the answer carries both dates.

Nothing is served until the bank's credentials are in `.env` and
`pnpm nbs:fetch` has run: both the page and the feed say so rather than
show a figure. To see the page with data on a development machine, put a
list in by hand; nothing is seeded, on purpose.

## Code lists

`/sifarnici` is the index, `/sifarnici/<slug>` is one list with a search
box, and `/sifarnici.json`, `.xml` and `.csv` are the same thing for a
program: `?lista=<slug>` for one list, nothing for the index, `?q=` to
filter, and the CSV switches from the exchange rate feed.

A list lives in the `code-lists` collection, and its rows are one text
field. The first line names the columns; the separator is sniffed from it,
so a paste out of Excel, a semicolon-separated file from an authority and
an ordinary CSV all work. A line starting with `#` is a note. The parsing
is `src/lib/codelists/parse.ts` and is pure, so it is tested on its own.

Adding a list is one document in the admin: a name, who publishes it, the
day it took effect, and the rows pasted in.

## Writing the names

`src/lib/names.ts` is the catalogue of product, service and component
names, and of the shapes that are wrong. `pnpm test` reads every string
literal under `scripts/seed/` and fails if one of them shortens or
declines a name.

The rule: a product name is written in full and never takes a Serbian
case ending. It is `Liro Business Apps`, never `Liro`, `Liru` or
`Liro Apps`; `Konfirs Insights`, never `Insightsa`. When a sentence needs
a case, a Serbian noun carries it: "u aplikaciji Liro Business Apps".
`Konfirs` on its own is the exception, because Serbian has taken the word
in: "sa Konfirsom" is right. `liro-folio` and `liro-bridge` are code,
lowercase and hyphenated.

If you add a product, add it to `PRODUCT_NAMES` and add the shapes you do
not want to `WRONG_SHAPES`. The test is what keeps the rule alive.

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

A sixth step is what makes it visible: **`OFFERED_LOCALES`**, beside
`LOCALES` in the same file. A locale can be served long before it has
anything to read, so the two lists are separate: `LOCALES` is what the
platform can serve, `OFFERED_LOCALES` is what a reader is shown. Today it
holds Serbian alone, because no document has English text; while that is so
the language switch is not drawn and no English `hreflang` is emitted. Add
the code there when the first page in that language is published, not when
the plumbing is in place.

Nothing else. The proxy, the prefix in the address, the language switcher,
`hreflang`, the canonical and the Payload admin all read the same lists. The
Cyrillic rendering is not affected, because it is a script of `sr` rather
than a locale of its own.

Taking a language out again is the same five steps in reverse, with one
remainder: the value stays in the database's locale enums, because Postgres
does not drop an enum value. It is unreachable once the code is gone.

That exercise also found a real fault: `pageHref` in the blog index had
`'sr' | 'en'` typed into it by hand rather than `Locale`. It is `Locale` now,
and it is the sort of thing only this exercise finds.

## What is built, and what is waiting

The code is complete: every route in the brief answers, the suite is green,
and `pnpm e2e` walks thirty-nine addresses on every host, in both scripts,
with no accessibility violation on any of them.

What the platform does today: the five hosts and their pages; the blog and
its feed; the five calculators; documents, the knowledge base, the glossary,
the trades, case studies; the filing calendar and its iCal feed; the intake
questionnaire with chunked uploads; the paušal-or-d.o.o. chooser; search,
with a database fallback for when the index is not there; sign-in,
registration, password reset and a second factor nobody can walk around;
the members' area with the data export and the consent switches;
subscriptions, orders and a pro forma with a payable IPS QR code on it; the
newsletter, sent one reader at a time; a reports page in the admin; sitemaps
and robots per host; and the deploy, backup and restore scripts.

What is waiting, and all of it is waiting on Veljko rather than on code:

- **The copy.** Forty-eight pages and most of the collections are seeded
  text marked `[PLACEHOLDER]`. It is written for the shape of the page and
  none of it is a promise. The reports page in the admin counts exactly how
  much is left.
- **The numbers.** Prices, the 2027 tax parameters, the calculator fixtures,
  the worked balance sheet. Nothing here invents one.
- **The billing details.** Account number, PIB, matični broj, address, VAT
  standing. Until they are in the admin an order is recorded but the pro
  forma carries no QR code and says so.
- **The brand.** The Liro accent, both logo files, the favicon, the brand
  font files for the share images.
- **The wording that promises something.** The "Tvoj klijent je tvoj"
  policy, the chooser's judgements, the response times in the e-mails.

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
  markup so nobody ships it by accident. It is also the one thing keeping
  Lighthouse's best-practices score off 100: a 404 in the console.
- **Search works without a search service.** Meilisearch is better at this
  and is what production runs, but a deployment without one still has a
  working search box.
- **Visits are counted in aggregate and nowhere else.** Umami, cookieless,
  not loaded on the members' area or the preview.

`docs/DECISIONS.md` has the rest, including the places where the
implementation departs from the build brief and why. `docs/RUNBOOK.md` is
for the server: deploying, backups, restoring, and what to do when something
is down. `docs/DATA-NEEDED.md` is the complete list of what is still
waiting — every figure, file and sentence only Veljko can supply, with
where each one goes.
