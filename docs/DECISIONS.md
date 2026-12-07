# Decisions

Every place where the implementation departs from the build brief, or where a
choice could reasonably have gone the other way, with the reason. Read this
before concluding that something was built wrong.

## Routing: one tree, host rewritten into the path

The brief's §3 sketches `src/app/(sites)/www/…` and `src/app/(sites)/liro/…`.
That cannot work: two `page.tsx` files in different route groups both
resolving to `/` is a build error in Next, and every host needs `/`,
`/blog`, `/cenovnik`.

Instead the proxy rewrites the request to `/{site}/{locale}{path}` and there
is one tree at `src/app/(sites)/[site]/[locale]/…`. The host is still decided
in one place and read through `requestContext()`, so nothing downstream knows
the difference. Adding a host is one entry in `src/lib/site.ts`, as §16 asks.

## `src/proxy.ts`, not `src/middleware.ts`

Next 16 deprecates the `middleware` file convention in favour of `proxy`. The
file does exactly what §3 describes; only the name and the exported function
changed. Building with `middleware.ts` prints a deprecation warning.

## PIB checksum is a warning, not a rejection

§4 asks for PIB validation. The length is enforced, and the ISO 7064
MOD 11,10 control digit is computed and stored on the lead as
`pibChecksumOk`, but a failing checksum does not refuse the form.

Reason: a visitor who mistypes one digit of their own tax number should still
reach us, and a rejected form loses the lead. The warning is on the admin
record, where somebody can act on it. **Open ask:** five real PIBs, so the
checksum has a fixture that proves the implementation rather than my memory.

## `prelazak` added to the lead kinds

§4 lists the form kinds; §7.1 then describes `/prelazak` as "the intake
questionnaire with `kind=prelazak`". The kind is therefore in
`src/lib/forms/kinds.ts` as its own entry with the questionnaire shape, so a
switching lead is told apart from an ordinary one in the reports.

## Calculator parameters ship unconfirmed

Both seeded years, 2026 and 2027, carry `confirmed: false`. Every calculator
page shows a warning while the year it used is unconfirmed, and the figures
come from `src/lib/calculators/parameters.ts` as a fallback behind the
`calculatorParameters` global.

Reason: §15 makes the 2027 table something Veljko supplies. Numbers that look
settled but are not are worse than a visible warning. **Open ask:** the 2027
parameter table, and a read-through of `fixtures/calculators.json`.

## Resend over `fetch`, no SDK

§2 allows Resend. One `POST` to `https://api.resend.com/emails` is the whole
API we use, so `src/lib/email/transport.ts` does it with `fetch` and
`src/lib/email/adapter.ts` wraps it as a Payload `EmailAdapter`. That is one
dependency fewer, per §0.

Without `RESEND_API_KEY` the transport logs the message instead of sending it,
so a development machine can never mail a real inbox.

## GraphQL disabled

Payload's GraphQL endpoint is turned off in `src/payload.config.ts`. Nothing
on the platform uses it; the public site reads through the local API. An open
query endpoint is attack surface for no benefit.

## A page slug may contain a slash

`/konsalting/dijagnostika` and `/pravno/privatnost` are single `pages`
documents whose slug is `konsalting/dijagnostika`. The slugifier therefore
keeps `/` and collapses the rest. The catch-all route joins its segments with
`/` before looking the document up.

## Code routes win over `pages` documents

A `pages` document and a real route can both claim an address; Next resolves
the real route first. The seed does create documents at `/blog` and
`/kalkulatori` so those addresses are not empty today, and the code routes
written in Block B take their place. Where that happens the document stays as
the editable intro of the route, or is deleted.

## Dev uses `push`, production uses migrations

`push: process.env.NODE_ENV !== 'production'` in the Postgres adapter. In
development Payload syncs the schema directly, which is why `pnpm seed` on a
database whose schema has drifted can stop at an interactive prompt from
drizzle ("is this table created or renamed?"). The answer there is to recreate
the development database, not to answer the prompt:

```bash
dropdb konfirs && createdb -O konfirs konfirs
psql -d konfirs -c 'CREATE EXTENSION vector; CREATE EXTENSION pg_trgm; CREATE EXTENSION unaccent;'
pnpm seed
```

Production never pushes: `pnpm migrate` runs the migrations in
`src/migrations`, which are generated with `pnpm migrate:create`.

## `dbName` on one array field

`calculatorParameters.years.flatTax.activityCoefficients` generates a table
name longer than Postgres's 63-character identifier limit, so it carries
`dbName: 'calc_activity'`. Without it Payload warns and the name is silently
truncated, which breaks the next migration.

## Testimonials are seeded without consent

Every seeded testimonial has `consentGiven: false`, which means the site does
not show it. The rows exist so the proof block has shape in development.
**Open ask:** real testimonials with written consent, or the sections come out.

## Accent colour is not yet chosen

`src/styles/tokens.css` carries three candidates for the Konfirs accent
(`green`, `oxblood`, `ink`) behind `[data-accent]`, and Liro's own blue.
**Open ask:** which one, the Liro accent value, and both logo files. The
wordmark is a placeholder two-ring mark, marked as such in the component.

## Script, not locale, for Cyrillic

Serbian is one locale in two scripts. `?pismo=cir` sets a cookie and the
server transliterates at two boundaries: the next-intl catalogue, and every
string coming out of Payload (`src/lib/i18n/script.ts`). Nothing is stored
twice, and the canonical URL is always the Latin one.

This is complete only because §5.5a forbids copy hard-coded in a section
component. A string typed into a component would not be transliterated, and
that is the rule the `/_blocks` page exists to police.

## No telephone number anywhere

There is no phone field in any form, no `tel:` link, no `telephone` property
in any JSON-LD builder, and the footer carries one sentence saying why. This
is §0 and it is not a style choice; a comment in
`src/lib/seo/json-ld.ts` and in `src/payload/collections/leads.ts` says so, so
that nobody adds one back in good faith.

## Reserved array names: `numbers`, `texts`, `rels`

An array field on `caseStudies` was called `numbers`. Every read of the
collection then failed with `Cannot read properties of undefined (reading
'referencedTable')`, from inside Payload's own query builder rather than from
our code.

The cause: Payload's Postgres adapter keeps three sidecar tables per
collection — `<table>_numbers`, `<table>_texts` and `<table>_rels` — for
`hasMany` numbers, `hasMany` text, and relationships. An array field called
`numbers` wants the table `case_studies_numbers`, which is the sidecar's name,
so the adapter asked drizzle for a relation that does not exist. The field is
now `metrics`.

No collection may have an array, block or group called `numbers`, `texts` or
`rels`. `grep` says none does.

## `payload run` needs top-level `await`

`pnpm seed` printed nothing and exited 0. `payload run` evaluates the module
and then exits; a promise started with a bare `void main()` is simply
abandoned. `scripts/seed/index.ts` therefore awaits at the top level, which
keeps module evaluation open until the work is finished.

Related, and worth knowing when a script seems to produce nothing: Node's
stdout is block-buffered when it is a pipe, so a script killed by a signal
loses whatever it had written. Redirect to a file when diagnosing.

## ICU message syntax is protected from transliteration

`{minutes} min čitanja` became `{минутес} мин читања`, and next-intl then
threw `FORMATTING_ERROR` because no variable called `минутес` was passed. The
transliterator now protects ICU argument names, keywords and format types
(`src/lib/i18n/transliterate.ts`).

The order of those patterns is the point, and two plausible orders are both
wrong. Protect `{name` first and the plural keywords stop matching, because
the `{` their lookahead needs has already been replaced. Protect `, plural`
first and `{count` stops matching, because its comma has gone. Patterns that
look forward come first. Four tests hold the behaviour down, including
`{dokument}`, which stays Latin — ICU reads a bare word in braces as an
argument name, so a translator cannot use braces for emphasis.

## A page in one locale falls back to another

The `pages` slug is localized, so `/en/<something>` finds nothing until a
page has an English slug. Rather than 404, `pageBySlug` looks the slug up in
the default locale and, if it finds the document, re-reads it in the
requested locale. An untranslated page therefore renders with Serbian text
under its Serbian path instead of disappearing.

## Legal pages live only on www

`/pravno/privatnost`, `/pravno/uslovi` and `/pravno/kolacici` are one document
each, on www. The other four hosts' footers link to the absolute www URL
(`legalHref` in `src/components/shell/footer.tsx`). One text to keep correct,
not five.

## Every page has exactly one `h1`

A page built only from text blocks had an empty `h1`. `render-page.tsx` now
renders `PageTitle` when the page has no `hero` block, and the seed does not
repeat the title as a heading inside the first block.

## `%5F` in the blocks gallery path

The gallery is `src/app/(sites)/[site]/[locale]/%5Fblocks/`. Next treats a
folder beginning with `_` as private and does not route it; `%5F` is the
escape that produces a literal underscore in the URL. The page serves
`/_blocks` and calls `notFound()` when `NODE_ENV` is `production`.

## ESLint flat config without `FlatCompat`

`pnpm lint` died with `Converting circular structure to JSON` from
`@eslint/eslintrc` under ESLint 10. `eslint.config.mjs` now spreads
`eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`,
which are already flat configs, and `FlatCompat` is gone.
