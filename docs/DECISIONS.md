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

`calculatorParameters.years.flatTax.activities` generates a table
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

## A `'use server'` file may export only functions

`src/lib/forms/actions.ts` exported `emptyFormState`, a plain object, beside
the server actions. Next 16 refuses that at module evaluation
(`A "use server" file can only export async functions, found object`), and it
took down every page that imported it, questionnaire and short forms alike.
`FormState` and `emptyFormState` now live in `src/lib/forms/state.ts`, which
both the actions and the client components import. `leadKindLabel`, an async
function that only read a constant, went with it: in a `'use server'` file
that was a network endpoint for a lookup.

## The questionnaire is one form, not five

`/upitnik` keeps every field in the document whichever step is on screen, and
hides the rest with the `hidden` attribute. One submission therefore carries
all five steps, and with scripting switched off the same markup reads as five
headings down a long page with one button at the bottom. Which of the two a
reader gets is decided by `useHydrated` in `src/lib/use-hydrated.ts`, a
`useSyncExternalStore` that answers `false` on the server and `true` in a
browser: an effect would show the long form for a frame before folding it up,
and the lint rule against setting state in an effect is right to forbid it.

Answers are kept in `localStorage`, written on every change and restored by a
ref callback on the form rather than by rendering them, because the server
has no business knowing what is in a visitor's browser, and because rendering
them would be a hydration mismatch. They are dropped when the confirmation
appears: a form that greets the next visit pre-filled with a request already
answered is a bug, not a convenience.

## Uploads go up a megabyte at a time

`/api/upload` takes `begin`, `append`, `finish` and `cancel`. The progress bar
moves on the bytes the server confirms it holds, not on a guess, which is what
a trial balance over a phone connection needs. There is no session: a visitor
attaches documents before they have an account. What stands in for one is that
the id is random and generated on the server, that nothing the browser sends is
ever used to build a path (the name it gives is kept as a label in
`originalName`), that the row is created with no owner until the form is
submitted, and that nothing under the private directory is served without an
access check.

Two refusals are worth naming. A chunk that would take the file past the size
declared at `begin` is refused, because a browser that contradicts itself is
not to be believed. And Payload validates a PDF's structure, not only its
name: a file whose xref table is missing comes back as 422 `rejected`, which
the form reports as a damaged document rather than as a failure of ours.

## The chooser counts reasons, and the law comes first

`/pausal-ili-doo` is five links, not a form: the answers are in the address, so
a recommendation can be sent to a partner or an accountant, the back button
works, and the page needs no scripting at all.

`src/lib/chooser` separates two kinds of rule. A partnership cannot be a sole
trader and revenue above the flat-rate limit cannot be taxed at the flat rate:
those are facts, and they are applied as exclusions before anything is
weighed, so counting can never recommend something that is not permitted. The
rest are Konfirs's opinion, marked `judgement: true`, and the page says so.
Reasons that pointed the other way are always shown. On a tie the simpler form
wins, because the cost of the wrong simple form is lower than the cost of the
wrong complicated one.

**The wording of every judgement is Veljko's to confirm.**

## Drafts were readable by anyone who knew the address

`pages._status` defaults to `draft`, and every public query passes
`overrideAccess: true`, which skips the collection's `publishedOrStaff` rule.
Unpublished work was therefore being served. `lib/payload/queries.ts` now owns
the rule itself: `publishedOnly` adds `_status = published` to every read of a
collection that keeps drafts, and adds nothing while an editor is previewing.
Whether a collection keeps drafts is read from the Payload config at runtime
rather than from a list here, so the two cannot drift.

Preview is `draftMode()`, set by `/api/preview` after it has checked that the
person asking is staff. Reading `isEnabled` is not dynamic access in Next 16
(only `enable()` and `disable()` are), so the pages keep their `revalidate`.

## The share image is drawn without the brand face

`/api/og` renders with the layout engine's own font. The brand faces are web
fonts loaded by `next/font`, which are not readable from a route handler, and
fetching a font file at render time would put a third party in the path of
every link preview. The colours are in `src/lib/og/palette.ts`, with a test
that fails if they drift from `tokens.css`. **The face changes in that one
file once Veljko supplies the brand font files.**

## E-mails are Serbian only in v1

`src/lib/email/templates.ts` and the summary labels in
`src/lib/forms/actions.ts` are written in Serbian and take no locale. An
English-speaking sender therefore gets a Serbian confirmation. The forms now
record the sender's locale with the lead, so the fix is a translation pass
over one file and a lookup by locale; it is not done yet because every
sentence in those templates makes a promise about response times, and the
wording is Veljko's to confirm before it is worth translating twice.

## One list of event kinds

`USER_EVENT_KINDS` in the collection and `EventKind` in `track.ts` were two
lists of the same thing, and a kind recorded by code could be refused by the
database. Both now import `EVENT_KINDS` from `src/lib/events/kinds.ts`.

## The newsletter token does two jobs

It confirms the double opt-in and then stays on the row to sign the one-click
unsubscribe link. The footer promises that leaving takes one click, and a link
in an e-mail cannot ask anybody to sign in first. It is compared in constant
time. A confirmed subscriber is a `users` row with `newsletter` set, as the
brief asks; an address with no account gets a dormant one whose password
nobody knows, reachable only through a password reset.

## An address code answers at is refused to an editor

Next matches a folder in the route tree before the catch-all that renders
`pages`, so a document saved at `/upitnik` is never seen by anybody: the
questionnaire answers instead. The seed had put five such documents in the
database, at `liro/blog`, `intelligence/blog`, `insights/blog`,
`insights/recnik` and `www/pausal-ili-doo`, and they were already invisible.
They are gone from the seed and from the database, and `reservedSlug` on the
`pages` collection now refuses the save with a message that says why.

It refuses only what code really renders, which is not the same as the list
of code routes. `/dokumenti` is an editor's page with an introduction on it
over a code-rendered detail route, and so are `/kalkulatori`, `/baza-znanja`
and `/studije`. The `RENDERED` table in `src/lib/routes.ts` says, per route,
whether the index, the children, or both belong to code. `/kursevi` was false
on both lines until the course routes were written, and is true on both now.

## What a form may ask for a file of

`src/lib/forms/asks.ts` holds the six things a form asks a sender to attach —
a trial balance, financial statements, filed returns, a contract, bank
statements, anything else — and which of those each form kind asks for. Three
places had their own copy of that list before: the upload endpoint validated
against one, the `privateUploads` collection offered another in its admin
list, and the questionnaire rendered a third. A file could therefore be
accepted by the endpoint and then stored under a value the collection did not
know. They all read the one list now, and a test refuses an ask that is
missing from the Serbian catalogue or from the collection's options.

## The questionnaire is a page, not a block

`formSection` used to render a short version of the intake questionnaire
inside an editor's page, which meant two forms asking the same questions in
two different ways and only one of them keeping what a sender typed. For the
kinds that are questionnaire-shaped it now renders a link to `/upitnik?kind=…`
instead. The short kinds — a contact, a callback for a calculator, the
newsletter — are still a form in place, because they are three fields and
nobody should change page for three fields.

## Select values are never transliterated

The Cyrillic layer walks a document and converts every string it finds. A
`select` field's value is a string, so `audience: 'owners'` came back as
`'оwners'`, and a course for owners displayed the badge for accountants —
or rather displayed nothing the code could match, and fell through. The list
of keys the converter leaves alone is `NEVER_CONVERTED_KEYS` in
`src/lib/i18n/script.ts`, and a test now reads every collection and block in
`src/payload` looking for a `select` field whose name is not on it. That test
is what found `period`, `icon`, `spacing` and the collision below; without it
the next select added would have broken the same way, in Cyrillic only, where
nobody tests.

The collision: the `documentList` block had a field called `source`, and so
does the localized `knowledgeBase.source`, which is prose and must be
converted. One name cannot be both. The block's field is `chooseBy` now. The
rename reaches the database, and `payload` asks drizzle, which asks an
interactive question about whether an enum was renamed or created; it has no
way to answer that question when nobody is at the terminal, so it hangs. The
rename was applied by hand first (`ALTER TYPE … RENAME TO …` for both the
published and the draft enum, then `ALTER TABLE … RENAME COLUMN`) and the
seed re-run after.

## An unknown node never writes English into the page

Payload's React renderer prints the words "unknown node" where it has no
converter for a node type. A reader of a Serbian page should never see that,
whatever an editor pastes, so `Prose` passes an `unknown` converter: it keeps
whatever text the node carries, drops the node, and writes a line in the
server log naming the type so the converter gets written.

## /kako-citati-bilans opens, it does not hover

The brief asks for an example balance sheet where hover or tap explains each
line. Hover alone cannot be reached from a phone or from a keyboard, so each
line is a `details` element: it opens on tap, on click, on Enter, and a
screen reader announces it as a disclosure. It needs no script, which is also
why the page works before anything has loaded.

The figures are in `src/lib/statements/example.ts` and they are invented; the
page says so twice. No subtotal is typed in — a subtotal names the lines it
covers and is summed from them, and the four readings under the table
(liquidity, days to collect, net margin, debt to assets) are computed from
the same lines, so the table and the reading cannot drift apart. A test
checks every subtotal, that the sheet balances, and that the tax line is the
rate the example year is written for. That rate, and the example as a whole,
are on the list Veljko confirms.

## An h1 nobody sized, and a page with no gutter

Seven pages written in code shared two faults that no test could see: a bare
`<h1>`, which the stylesheet gives a family and a weight but no size, so it
rendered at body size; and `className="section"` with `className="container"`
inside it, neither of which was a utility this project defines, so the page
had no vertical rhythm and sat flush against the left edge of the window.

Both are fixed at the source rather than page by page. `PageHeading` in
`src/components/content/page-heading.tsx` is the `h1` of a page written in
code, and a test refuses an `h1` anywhere in `src/app` or `src/components`
that carries no size. `.section` is a real utility in `globals.css` now, with
the rhythm the `Section` component calls `normal`, and every page uses
`container-site`, the one container the shell itself uses.

## The header keeps its nav on one line

A nav label long enough to wrap ("Kako čitati bilans") broke a header whose
height is fixed, and at 1280 the wordmark, five links, both switchers, search,
account, the host switcher and the call to action did not fit side by side.
The labels, the wordmark, the host switcher and the button no longer wrap, and
the full nav appears from 1400px up; below that the menu button carries it,
as it already did on a phone. 1400 is not a Tailwind breakpoint — it is the
width this header needs, measured.

## Payload's own login paths are closed

The second factor is compulsory, and Payload ships three ways to trade a
password for a full session without one: the admin login form,
`POST /api/users/login` and the `login` mutation. A member who found the REST
endpoint got a token for a password alone, which made the second factor a
property of our forms rather than of the account.

A `beforeLogin` hook on `users` now refuses every login our own flow did not
make. The flow marks itself with a context flag passed in process by the
server action; nothing a browser sends can set it. The admin panel needs no
login screen of its own, because it accepts the session our flow sets — it is
the same cookie — so staff sign in at `/nalog/prijava` and then open `/admin`.

The same hook runs inside `payload.resetPassword`, which mints a session token
on the way. Our reset passes the flag and drops that token: a reset does not
sign anybody in. `POST /api/users/reset-password`, where there is no second
factor to ask for, stays shut.

## A reset link dies when it is used

Payload expires a reset token by setting its expiry to the moment it was
spent, and leaves the string in the row. Looking a user up by the token alone
therefore found an account for a link that was already dead, asked for a
second factor, spent a try against the rate limit and only then refused. The
expiry is part of the lookup now, so a spent or stale link is refused before
anything else happens. Payload also empties the account's sessions when the
password changes, which signs out every other device — the behaviour a reset
should have.

## The pro forma is a page, not a generated PDF

A pro forma has somebody's name on it, and Serbian names have č, ć, š, ž and
đ in them. The two ways to make a PDF here both cost something: a headless
browser in production, or the hand-built writer the seed uses, which folds
those letters to ASCII because Helvetica has no others. Neither is worth it
when every browser prints a page to PDF with the letters intact and the
layout already written.

So `/nalog/pretplata/predracun/{number}` is the pro forma: a page the buyer
reaches from their own account, with print rules that drop the header, the
footer and the announcement bar. The `proformaPdf` field on the order is
still there for the day an attached file is wanted, and nothing here is in
its way.

## The IPS QR code, and what is checked

The code follows Annex 1 of the National Bank's decision on instant credit
transfers and the bank's own validation note: `TAG:content` joined by a pipe
that may never appear inside a field, an account as eighteen digits, an
amount as `RSD3702,65`, a purpose of at most 35 characters on one line, and a
reference under model 97 with its two control digits.

The decision's English translation says "decimal point" and its own printed
example says `I:RSD3702,65`. The comma is what the banks read, and the test
suite builds that example back character for character — including its
reference, whose control digits the model-97 calculation reproduces. That is
the one example in the file this project did not write itself.

What the tests cannot prove is that a particular banking application accepts
a particular code. Scanning one with a real phone is the last check, and it
needs a real account; `ipsProblems` says what is wrong with a string, never
that a bank will take it.

## Nothing is invoiced from an account nobody entered

The billing settings start empty, because a bank account, a PIB and a matični
broj are facts about a company and a pro forma with a guessed account on it
is an instruction to send money to a stranger. With no account on file an
order can still be placed and is still recorded, but the pro forma carries no
QR code and no payment block, and both the subscription page and the pro
forma say so in Serbian and point at `office@konfirs.com`. The server log
says what is missing, in English, for whoever has to fill it in.

## The locale is the second argument everywhere

`formatMoney(total, locale)` printed `2.900 sr`, because money took the
currency second and the locale third while every other function in that file
took the locale second. The signature now matches the rest: value, locale,
then currency. No call site passed a currency, so nothing else changed, and
a test pins all three forms.

## The newsletter job remembers where it got to

One message at a time, each addressed to one person. A hundred addresses in
one `bcc` is how a mailing lands in a spam folder and how one reader learns
another reader's address, and neither is worth the saved requests.

The newsletter carries a cursor: the highest account id it has reached. A run
that stops half way carries on from there instead of writing to everybody
twice, and a run with no API key configured stops at the first message
without moving the cursor, rather than marching through the list and marking
a mailing nobody received as sent. An address the provider refuses is
counted, logged and stepped over, because one bad address must not hold up
the other nine hundred.

The settings are environment variables rather than command-line flags:
`payload run` rewrites `process.argv`, dropping flags and turning a numeric
argument into a number, so `--dry-run` typed on the command line is silently
not there. That is the one mistake this script must not make.

## The sitemap is generated from the site, not written beside it

`/sitemap.xml` and `/robots.txt` are route handlers, one per host, built from
the same two sources the site is: the code routes a host serves and the
published rows that belong to it. A route taken out of `routes.ts`, or a
document unpublished, leaves the sitemap on the next request. A hand-written
list would be a second truth to keep in step, and it would lose.

Three things never appear in it: anything under `/nalog`, because it is a
page about one reader; anything still marked `[PLACEHOLDER]`, because
inviting a search engine to copy seeded text is worse than not being indexed
— which is why `liro` offers two addresses today and `insights` fifteen; and
anything an editor marked noindex.

A document is offered as English only when somebody has written English into
it. Payload falls back to Serbian for a field nobody translated, so every
page does answer at `/en/...`, but `hreflang` is a claim, and telling a
search engine that the Serbian text is the English version of itself is not
true. The code routes are the exception: their own words come from the
message catalogues, which are complete in both.

## Search works whether or not the search service is up

The index is Meilisearch, because it tolerates a typo and Serbian is not a
language anybody has tuned a stemmer for: `amortizcija` has to find
`Amortizacija`, and a `LIKE` query never will.

A service is something that can be absent, though — on a laptop before
anybody started it, on a first deploy, in the minute it is being upgraded.
So `lib/search/query` asks Meilisearch when there is one and falls back to a
`LIKE` search over the same ten collections when there is not, and the answer
says which engine served it. A search box that quietly returns nothing
because a container is down is the one outcome worth engineering against.

An environment variable that exists but is empty is not a value. A
`.env.example` copied into place leaves `MEILI_SEARCH_KEY=` behind, and `??`
hands that empty string on as if it were a key, so every search silently
fell back to the database while the index sat there full. Empty is absent.

## A batch Meilisearch refuses is not a batch it accepted

Meilisearch takes documents and answers with a task id, so the refusal
arrives later and nowhere near the call. `pnpm reindex` reported thirty
documents into an empty index for exactly that reason: the key
`glossary:10:sr` is invalid, because a primary key may hold only letters,
digits, hyphens and underscores. The key is now `glossary_10_sr`, built in
one place — `documentId` — so the hook that deletes a row cannot spell it
differently from the script that wrote it, and every wait now reads the
task's status and throws with Meilisearch's own message instead of returning
a count nobody earned.

## The index follows the editor, and removal is the hard half

Publishing a correction and not finding it is the failure an editor notices,
so every indexed collection syncs on save and on delete. The addition is the
easy half. A row that has become a draft, or acquired a placeholder note, or
whose host stopped serving its route has to _leave_ the index, otherwise
search becomes the one place where withdrawn copy still lives. So the sync
always writes what qualifies and deletes what no longer does, in every
language, rather than only writing.

The read carries the request. A collection hook runs inside the save's
transaction, and a read that does not carry `req` sees the row as it was
before the save — a new document never reaches the index and an edit lands
one save late. The price is that the index is written just before the commit,
so a save that rolls back afterwards leaves one stale row until the next
reindex. That is the cheaper of the two mistakes, and `pnpm reindex` fixes
it.

Both hooks swallow their own failures and log them. A stale index is a much
smaller problem than an editor who cannot save because a container is down.

## A locked document is still findable

A result for a subscriber-only document is listed with its title, its kind
and a word saying what it takes to open it, exactly as the document lists do.
The body is indexed and never printed. Finding out that something exists is
not the part anybody pays for, and a subscriber has to be able to find what
they are already paying for.

The search page itself is `noindex`: a crawler following its own query
strings is how a site ends up with ten thousand near-identical pages.

## Two layers of analytics, and neither one follows anybody

Umami counts visits in aggregate. It is self-hosted and cookieless, which is
why this site has no cookie banner to click away: there is nothing stored on
the reader's machine and no identifier that follows them anywhere. The script
loads only when both `NEXT_PUBLIC_UMAMI_*` variables are set, so a deployment
without an analytics server has no analytics script either, rather than a 404
in every page.

It does not load on `/nalog` or `/preview`. A member's address carries their
own pro forma number in it, and a preview address carries unpublished copy;
neither belongs in a page-view table, however aggregate the rest of it is.

The second layer is `lib/events`, which records what a signed-in person who
consented did. The two are kept apart on purpose, and the reports page says
so in as many words: a visit count and a row count put side by side in one
table invite somebody to read one as the other.

## Reports are rows this site wrote, counted in the admin

`/admin/izvestaji` is one page of figures for whoever runs the business:
enquiries by status, form and host; pro formas issued, paid and cancelled
with the money in each; subscriptions; consents; and how much of the content
is real.

Administrators only. An editor can already see the collections they are
allowed to see — a total across all of them is a different thing to know.

The content table counts published rows and splits them in two: ready means
no placeholder note on it. Today that reads nought ready against forty-eight
placeholder pages, which is the honest number and the most useful line on the
page: it is the list of what is still waiting on Veljko, counted.

The figures come from `lib/reports/summary`, which returns plain data, so the
arithmetic is tested without a database. Each figure is its own `count`
query: thirty cheap counts beat one clever query nobody can read. A count
Payload refuses — a field renamed out from under that file — is logged rather
than swallowed, because a report that quietly prints zero is worse than one
that prints zero and says why.

The `Reports` admin group that held the event log is now called `Log`. Two
different things in one sidebar called Reports is one too many.

## Every page passes axe, and three of them did not

The whole site was walked with axe-core 4.10 — WCAG 2.1 A and AA plus
Deque's best-practice rules — on thirty-nine addresses: every host, both
scripts, English, the forms, the signed-in members' area and a 404. It
reports no violations.

Four things had to change for that, and each was a real defect rather than a
rule being pedantic:

- The announcement bar sat outside every landmark, so a reader moving
  between landmarks stepped past the one piece of text on the page that is
  there because it is urgent. It is an `aside` with a label now.
- A 404 had no `main` landmark, because Next's own not-found page replaces
  the whole tree. The not-found page lives in the host's segment now, inside
  the site shell, so a mistyped address still gives a header, a footer and a
  way on.
- The address box on the deadline calendar scrolls sideways and could not be
  reached from the keyboard, so the end of a long address was readable only
  with a mouse.
- A card in a list was an `h3` under an `h1` when the list had no heading of
  its own. The level now follows the section: `CardTitle` takes it as a
  prop.
- A `dl` of figures had a paragraph between the pairs, which is not markup a
  definition list may hold. The note moved inside its `dd`.

## A Cyrillic reader could not register

`t.rich('consentLabel', { privacy })` matches its tag by name, and the
transliterator was converting the name: `<privacy>` became `<привацy>`, the
closing tag no longer matched the opening one, and the whole registration
page threw. In Cyrillic, which is the script a good half of the readers will
choose.

Tag names join URLs, e-mail addresses, HTML entities and ICU argument names
in the list of runs that are never letters of Serbian. The words between the
tags are reading matter and are still converted.

## A collection belongs in a list of addresses only if an address answers

The sitemap offered `/usluge/knjigovodstvo` and `/serijal/...`, and search
would have returned the same. Neither answers: a service is rendered as an
editor's page of the same slug, and a series groups posts without a page of
its own. The sitemap swallowed the error that would have said so.

Both lists are shorter now, both tests check the invariant — every prefix
must be a code route that renders its children — and the sitemap logs a
collection it had to skip instead of dropping it in silence.

`industries` is the one collection with no `site` field: the trades belong
to the main host and to no other. It was therefore filtered by a field it
has not got, which meant a 400 the sitemap swallowed and a search index it
never reached. A source may now name its host.

## Two routes the site served and did not have

`/bilten` and `/knjigovodstvo-za` answered 404 on every host while
`routes.ts` said they were served. Both are code pages now rather than an
editor's page per host: the newsletter sign-up because the confirmation
under it is already code and five hosts would otherwise need five pages kept
in step with the address in the e-mail, and the trades index because it is
built from the same rows as the pages under it.

The unsubscribe copy told the reader to sign up again "in the footer", where
there is no form. It points at the newsletter page, which there now is.

## The first deploy needs a migration, so there is one

`push` is on in development and off in production, which means production
builds its schema from committed migrations or not at all. There were none.
`src/migrations/20261207_181321_initial.ts` is the whole schema — two
hundred and eighty tables — generated against an empty database and then
run against one: migrate, seed, build, serve, all of it proved before it was
committed rather than after.

It is generated, so it is out of prettier's and eslint's reach. Reformatting
a file nobody reads would only make the next one a large diff.

## The runtime image carries dev dependencies, and a browser no longer

`node_modules` goes into the image whole rather than pruned, because the
image has to be able to run `pnpm migrate` and `pnpm reindex`, both of which
go through `payload run` and compile a TypeScript file at run time. A pruned
image would be smaller and could not deploy itself.

Chromium came out. It was installed to render the pro forma to PDF; the pro
forma is a page the reader prints. That is a third of a gigabyte and a
monthly security update for a feature that does not exist.

## The health check answers the question the orchestrator is asking

The compose file has always pointed its healthcheck at `/api/health`. There
was no such route, so every container would have been unhealthy for ever and
`depends_on: service_healthy` would never have let go.

It answers the real question — can this process reach the one thing it
cannot work without — rather than "is Node running", which the request
arriving already proves. The database failing is a 503 and takes the
container out of rotation. Search failing is reported and is not an outage,
because the site falls back to the database for it. It says nothing a
stranger could use: no versions, no hostnames, no counts.

## The end-to-end suite signs in once

`@playwright/test` and `@axe-core/playwright` were in `package.json` from the
first week and nothing used them: `pnpm e2e` would have failed. There is a
suite now, and it is the accessibility sweep plus the checks that are not
about markup — that each host answers as itself, that a host refuses a route
it does not serve, that the two crawler files agree with each other, that
search finds a published term, that the Cyrillic switch changes the
language attribute, and that nowhere on any page is there a telephone
number.

It signs in once, in a setup project, and the signed-in tests reuse the
session. Six tests signing in separately is six logins racing one rate limit
while sharing one authenticator code, which this platform refuses the second
time on purpose. Finding that out from our own test suite is the suite
working.

The requests made from Node address `127.0.0.1` and carry the host in a
header, because Node does not resolve `*.localhost` the way a browser does.
The application reads the host from that header anyway.

Without `E2E_PASSWORD` and `E2E_TOTP_SECRET` the signed-in tests skip
themselves and the other thirty-two run. CI has no business minting an
account with a second factor.

## What the numbers say

Lighthouse, desktop, against the production build: performance 100,
accessibility 100, SEO 100, best practices 96. The four points are a 404 in
the console for `/favicon.ico`, which is waiting on the artwork.

Largest contentful paint 0.8s, total blocking time 30ms, cumulative layout
shift 0. There is no client-side framework doing the rendering and no web
font loaded from somebody else's domain, which is most of why.

One thing the measurement showed that is worth knowing before launch: every
page is served `Cache-Control: no-store`, because the host is read from a
header and that makes every render dynamic. It is correct and it is not
free — every page view is a database read. The place to fix it is Caddy, in
front, and it cannot be done naively: the script choice is a cookie, so a
shared cache would happily serve a Cyrillic page to a Latin reader. It is
written down here rather than half-done.

## The exchange-rate parser reads by meaning, not by name

The National Bank's WSDL declares every operation's result as a plain
string, the sibling service carries no schema for it, and the service
refuses every call that does not carry a licence. The envelope and the
`SOAPAction` could be proved correct — the service answers them with
`UserAuthenticationError 70` rather than a protocol error — but the names of
the elements inside the answer could not be seen.

So the parser matches a row's children against the names the bank is known
to use, with case, spaces and underscores removed, prefers a three-letter
value for the currency over a numeric code whatever the element is called,
and keeps a list of the names it could not place. A row with no currency or
no middle rate is dropped rather than stored as a zero: a wrong rate is
worse than a missing one. `pnpm nbs:probe` prints the real answer once the
licence is in `.env`, and the alias table is then narrowed to it.

## Only one document type key is mapped

The brief says to map each downloadable document to a liro-folio type key
with `GET /v1/types`, and not to guess the keys. The engine needs a licence
and is not running here, so the one key that could be read from the
engine's own catalogue in its source was mapped — `odluka-o-popisu` is
`act.decision` — and the rest wait for the service. The admin has the field,
the catalogue script is written, and `pnpm folio:types` prints the keys the
moment the engine answers.

## A generated document is composed from blocks, not from a template file

The engine draws a document from a list of blocks whose vocabulary each
family defines. Rather than a template per document in the codebase, a
`documents` row carries the type key, the fields the visitor fills in, and
the body as a list of blocks whose text may name a field in double braces.
A new document is then an admin entry, not a deployment.

Two things the row has to say, because the families differ: whether the
document opens with a letterhead and a number (an act does, a contract does
not), and what kind each block is. A kind a family does not take is refused
by the engine rather than quietly dropped here, so a mistake shows itself.

A date is written out before it goes into a sentence. The engine writes
dates itself, beautifully and in the document's own script, but only where a
value stands alone — a meta row, a cell. Inside a sentence it would have to
be a string, so `31.12.2026.` is written here, which is grammatical whatever
the sentence does; the long declined form is left to the engine where it can
be used.

## Nothing a visitor types into a document is stored

The answers go into the envelope, the engine draws the file, and the
response ends. Only the fact that a document was made is recorded, as a
download is. A decision about who will be on an inventory commission is not
ours to keep.

## Node is pinned to the Lithium line, 26

`.nvmrc` says 26, the newest LTS line (26.15.0 at the time of writing;
Active LTS since 28 October 2026, end of life 30 April 2029). 24 is in
maintenance, and 22 leaves support on 30 April 2027.

`engines` still accepts anything from 22.18.0 up, so a machine that has not
moved yet is not refused. That is not a guess: CI runs `pnpm verify` twice,
on 26 and on 22.18, so both ends of the range are a tested fact rather than
a claim. The build and the test suite were run here on 26.15.0 before the
pin changed.

An earlier version of this entry said the repository stayed on 22 because no
other runtime was on the machine. The runtime was fetched, the suite and the
production build were watched on it, and the pin moved.

## TypeScript stays on 6.0.3, and graphql on the 16 line

Both are deliberate, and both are the newest version the rest of the
toolchain accepts.

TypeScript 7.0.2 is out and `tsc --noEmit` passes on this repository with
it. `typescript-eslint` 8.75.0, the newest release, refuses to load against
it: "typescript-eslint does not support TS 7.0". Lint runs with
`--max-warnings 0` and is the gate that catches the mistakes types do not,
so adopting TypeScript 7 today would mean switching linting off. 6.0.3 is
the newest 6.x; the move waits for typescript-eslint.

graphql 17.1.0 is out. Payload 3.95 asks for `graphql@^16.8.1` as a peer
dependency, and Payload's GraphQL layer is not optional here: it is how the
admin talks to itself. The pin is 16.15.0, the newest 16.x.

## The fallback font is re-described in Outfit's measurements

Until Outfit arrives the browser sets the page in Arial, whose letters are
wider and whose ascent is shorter. A long heading wrapped one way before the
swap and another way after it, so the page below moved: 0.043 of layout
shift on every page, which is small but is not nothing.

Two faces nobody sees now sit in the stack: `Outfit Fallback` and `Space
Grotesk Fallback`, each a `local('Arial')` with `size-adjust`,
`ascent-override` and `descent-override` set to the brand font's own
measurements. The numbers were measured in the browser rather than guessed.
The first paint is the right size, the swap changes the shape of the letters
and nothing else, and layout shift is zero on every page.

## A link is `--accent-text`, never `--accent`

The two are the same colour in the light themes and different in the dark
ones, which is the whole point of having both: `#2b59c3` on the Insights
black is a contrast ratio of 2.9, and a reader has to work to see it.
Sixty-five class names said `text-accent`; every one that colours text now
says `text-accent-text`. Nothing changed on konfirs.com or the academy,
because there the two values are equal.

## English is offered, page by page

`OFFERED_LOCALES` now holds Serbian and English. What it does not do is
promise that every page exists in English: the entry pages are written
(the konfirs.com home, Računovodstvo, Administracija, Za strance, the
Upitnik, the Liro home with its price list and its demo page, the Insights
home with the trial report, the Intelligence home with Metode, Jedno
pitanje and Finansijski direktor), and the rest of the site is Serbian.

So the language list is computed per page rather than per site.
`src/lib/i18n/available.ts` asks Payload for the document behind the
address with `locale: 'all'`, and a locale counts as written only when both
the slug and the title carry text in it. A code route counts in every
offered locale, because its text comes from `messages/<locale>.json`. A
language that has nothing for this page is not in the dropdown for this
page, which is the only way to offer English without ever linking to a 404.

Every English page is seeded with `reviewNote`, a sidebar field that says
"Draft, for Veljko's review." It is never rendered to a visitor; it exists
so the admin list shows at a glance which text has been read by a human and
which has not.

Links inside an English page point only to addresses that exist in English:
another English page, a code route under `/en/`, an anchor on the page, or
`mailto:`. That is a rule about writing the seed, and the smoke test checks
it by crawling `/en/` on every host.

## The language switch is one dropdown, in the header

The footer used to carry two controls: Latinica / Ćirilica beside Srpski /
English. Two controls for one question, and they would have had to grow a
third the day a third language arrived.

There is now one control, `LanguageMenu`, in the header on every host. It
lists what this page actually has: Srpski (latinica), Српски (ћирилица),
English. Serbian in two scripts is two entries rather than a separate
toggle, because to a reader they are two ways to read the page, exactly
like English. The control is a `<details>` element, so it opens without
JavaScript, and it is not drawn at all when the page has fewer than two
languages.

## pnpm stays on 10.28.0 for one more day

pnpm 12 applies a 24-hour `minimumReleaseAge` to the lockfile by default,
and it applies it to `--frozen-lockfile` as well. Two packages this
lockfile pins, `payload` 3.95.0 and `next-intl` 4.17.1, were published
within that window, so pnpm 12 refuses to install today: locally and in
CI, for the whole repository, until those versions are a day old.

The policy is right and the versions are right, so the thing to change is
neither. `packageManager` stays `pnpm@10.28.0`, and the bump to
`pnpm@12.28.0` is one line in `package.json` plus a `pnpm install` once the
newest dependency is older than a day. Every other dependency is already
on its newest stable version, apart from `graphql` and `typescript`, which
are held back for the reasons recorded above.

## A card links only where the page it names exists

Case studies belong to a host. Insights keeps one on its report-examples
page but has no studies section, so the card's title there is read rather
than followed. A card that links to a 404 is worse than a card that does
not link, and the component asks `serves(site, 'studije')` rather than
trusting that someone remembered.

## The migration was regenerated rather than patched

CI builds the schema from the committed migrations, not from Payload's
development push, and the one migration in the repository was written
before the redesign replaced the block set and before the document engine
added its fields. So `pnpm seed` failed on a clean machine with `relation
"documents_engine_fields" does not exist`, while every local checkout was
fine: the push had quietly made the tables here.

`payload migrate:create` could not write the difference without being asked,
one prompt at a time, whether each renamed enum was a rename or a new type.
There is no database in production yet and nothing to preserve, so the
initial migration was thrown away and written again from the schema as it
now stands. From the first deployment onwards a migration is added, never
replaced.

Proved the way CI does it: a new database, `pnpm migrate`, `pnpm seed`.

## The development server now answers to its own address as well

Typing `127.0.0.1:3100` into the browser gave a page that looked finished
and did nothing: no chip could be chosen, no registry looked up. The server
was right and the page was right; the development server simply refuses to
hand its own resources, the refresh socket and the client chunks among
them, to an origin it was not told about, and the five hosts are
`*.konfirs.localhost`, not `localhost`. Opening the site by host name
always worked.

`allowedDevOrigins` in `next.config.mjs` now lists `localhost`, `127.0.0.1`
and the five hosts, built from `NEXT_PUBLIC_ROOT_DOMAIN`, so both addresses
work. It is read in development only; the production server serves nothing
of the sort. The host names are still the ones to use, because they are
what tells the five sites apart.

## A product name is written in full and never declined

The copy had drifted. The app was "Liro" in a heading, "Liru" in a
sentence, "Liro Apps" in one card and "Liro Business Apps" in the next;
"Konfirs Insights" appeared as "Insightsa" and "Insightsu". Serbian
grammar is what pulls a name apart: the language wants a case ending, and
an English name has nowhere to put one.

The rule now is the simplest one that survives that pressure:

- A product name is written in full, every time: `Liro Business Apps`,
  `Konfirs Insights`, `Konfirs Intelligence`, `Konfirs Akademija`.
- A product name never takes a case ending. The sentence is rebuilt so a
  Serbian noun carries the case instead: "u aplikaciji Liro Business
  Apps", "u Liro Business Apps", never "u Liru".
- `Konfirs` on its own is a company name that Serbian has taken in, so it
  declines normally: "sa Konfirsom", "kod Konfirsa".
- `liro-folio` and `liro-bridge` are repository and component names, not
  products. They stay lowercase and hyphenated, in code and in prose about
  code.

`src/lib/names.ts` holds the catalogue and the shapes that are wrong, and
`src/lib/__tests__/names.test.ts` reads every string literal in
`scripts/seed/**` and fails on any of them. The test is the reason the
rule will hold; a convention nobody checks goes back to drifting within a
month.

One exception is deliberate. `/knjigovodstvo-za` and the copy inside it
keep the word _knjigovodstvo_ even though the service is named
_Računovodstvo_ everywhere else. People search for a bookkeeper, not for
an accountant, and the page exists to be found. The service name in
navigation, in the footer and on the service page itself is
_Računovodstvo_.

Where the name did not fit, the layout gave way and not the name. The
timeline card on `/racunovodstvo` had a short pill reading "Vi, u Liru";
written in full it wrapped onto two lines and filled the card. The pill
now reads "Vi" and the sentence under it names the app.

## The exchange rate is a page and three feeds, not a calculator tab

Veljko asked for a page of middle rates that any program can pull from, and
named Dynamics and SAP. The rates were already being fetched and stored for
the currency calculator, so the work was not fetching them; it was deciding
what shape to hand them out in.

`/srednji-kurs` is the page. `/srednji-kurs.json`, `.xml` and `.csv` are the
same list for a machine. They sit outside the `(sites)` tree, next to the
calendar feed and the RSS feed, because the proxy passes a path with an
extension through without rewriting the host into it.

The decisions inside that:

- **Three formats rather than one.** JSON for anything written this decade,
  XML because older importers want a file with a schema they can map, CSV
  because an accountant with a spreadsheet beats an integration project.
- **Every parameter has a Serbian and an English spelling.** `datum` and
  `date` both work, `valuta` and `currency` both work. The reader is a
  Serbian accountant's developer; neither spelling should be a guess.
- **The address with nothing after it answers today's full list.** The
  simplest possible call has to work, because the first thing anybody does
  is paste the address into a browser.
- **A day with no list answers the list in force on it.** Ask for a Sunday
  and you get Friday's, with both dates in the answer. That is what an
  accountant does by hand, and an importer that had to work out which
  Friday would get it wrong at New Year.
- **`etag`, `last-modified` and `304`.** A nightly job that polls us costs
  nothing when nothing changed. A list in the past is cached for a day, a
  list for today for a quarter of an hour, because the bank can still
  correct it.
- **CORS is open and the feed is `noindex`.** It is data, and a spreadsheet
  add-in on somebody else's intranet is as legitimate a caller as a server.
  It should not compete in search with the page that explains it.
- **The CSV bends.** Separator, decimal mark, header row and BOM are all
  arguments, because the thing on the other side is an importer written in
  2009 and it will not bend. Choosing a comma as the decimal mark switches
  the separator to a semicolon by itself, which is the combination Excel on
  a Serbian Windows expects.
- **A wrong rate is worse than no rate.** With no licence in `.env` nothing
  is stored and both the page and the feed say so. Nothing is seeded, and
  no figure is invented to make a demonstration look complete.

What is not decided is whether we may republish the bank's list at all.
That is a question for the bank, it is in `DATA-NEEDED.md`, and the page
carries a `[PLACEHOLDER]` note until it is answered.

## Names stay Latin when the page turns Cyrillic

Switching a page to Cyrillic converts every Latin letter, and that is right
for Serbian and wrong for a name. "PowerShell" came back as "ПоwерСхелл",
and after the naming pass "Liro Business Apps" would have come back as
"Liro Бусинесс Аппс", because the old list of protected words held `Liro`
and nothing longer.

The list of what stays Latin now lives in `src/lib/names.ts`, beside the
names themselves, and `transliterate.ts` reads it from there. It is sorted
longest first, and that is load-bearing: the transliterator hides each run
in turn, so a short name listed first would claim the opening of a longer
one and leave its tail to be converted. A test asserts both the sorting and
that every name survives a conversion unchanged.

Currency codes are deliberately not on the list. A Cyrillic page writes the
dinar as РСД, which is how Serbian writes it, and that was already the
tested behaviour; copy that would read badly names the currency in words
instead.

## A code list is pasted, not typed

Veljko asked for a šifarnici section and said he would add the content
himself. That one sentence decided the shape of the collection.

The lists that matter to a bookkeeper are long: payment codes, municipality
codes, the activity classification. They already exist, as a file from the
authority that publishes them or as a sheet in Excel. Nobody is going to
retype six hundred rows into an array field in the admin, and nobody should
have to. So a code list holds its rows in one text field: paste, save, done.

The first line names the columns, and the separator is worked out from it
rather than asked for, so a copy out of Excel (tabs), a file from a Serbian
authority (semicolons) and an ordinary CSV all work without anybody
choosing anything. A line starting with `#` is a note to whoever maintains
the list, not a row. Short rows are padded and long ones cut, so the page
never has to ask whether a cell exists.

What that costs: no validation of a single cell, and no relationship from a
code to anything else. Neither is worth an unusable admin screen. If a list
ever has to be joined to something, it can become a real collection then,
and the text field is the easiest thing in the world to import from.

The rest follows the exchange-rate feed, because an accountant who has
pulled one thing from us should not have to learn a second way to pull the
next: `/sifarnici.json`, `.xml` and `.csv`, `?lista=<slug>` for one list,
nothing for the index of all of them, `?q=` to filter, and the same CSV
switches. The search on the page is a plain GET form running on the server,
so it works without JavaScript, the result has an address that can be sent
to somebody, and six hundred rows are not shipped to a browser to be
filtered there.

The rows are never transliterated. A code is a code, and the wording beside
it belongs to the authority that published it.

One list is seeded, the ISO 4217 currency codes: real, stable, and next to
the exchange rate we already publish. The Serbian lists are not invented
here. An invented code is worse than a missing one.

## Konfirs Intelligence says what it computes

Intelligence used to sell "one written answer to one business question" and
left the method implied. That was the wrong half to leave out. The question
a buyer actually has is not whether we will write the answer down, it is
whether there is anything behind it that a spreadsheet does not already
have. So the host now says what it is: Business Decision Intelligence,
meaning operations research, statistics and probability, simulation, and
decision analysis, run on the client's own numbers.

The repositioning is almost entirely copy, but it is copy with a rule: no
method is named on the site unless it is named precisely and paired with
the question it answers. `/metode` lists linear and integer programming,
scheduling, routing, inventory, queueing, regression, elasticity, time
series, hypothesis tests, Bayesian updating, survival, control charts,
Monte Carlo, discrete-event simulation, bootstrap, decision trees, value of
information, multi-criteria, sensitivity and robustness -- each with one
sentence saying when it is the right tool. A visitor who knows the field
can check us; a visitor who does not gets a plain sentence either way.

The home page carries a comparison called "Tabela naspram modela" because
the real competitor is not another consultancy, it is a spreadsheet that
already feels sufficient. The honest line is in the note under it: if a
table answers your question, we will say so and not build a model.

`/metode` ends with "Kako biramo metod", which says the simplest method
that answers the question is the best one. Complexity belongs in the
problem, not in the tool. A page that lists twenty methods has to say that
out loud or it reads as a menu to be impressed by.

The FAQ answers "is this artificial intelligence" with no, and says why:
these are methods with a hundred years of literature behind them, they can
be checked by hand, and a model that cannot be checked has no business
deciding where money goes.

## Konfirs is the finance director, for firms that cannot hire one

`/finansijski-direktor` is a standing service rather than a one-off
question: plan and budget, thirteen-week cash flow, prices and margins,
investment appraisal, the numbers the bank asks for, and control and risk.
A firm of ten to fifty people has every one of those decisions and almost
never a person whose job they are.

It is sold against the two things such a firm actually does instead -- hire
somebody, or call an adviser now and then -- in a three-column comparison
that admits what each is good at. Price is not on the page. It depends on
the size of the books, we say so, and the first step (reading your numbers
and writing what we would change first) is free, which is a smaller promise
than a free consultation and a more useful one.

The monthly rhythm is a timeline of four cards, and each card says who does
that part: Konfirs three times, "Vi" once, on the card where the decision
is made. That is the whole positioning in one word. We bring the basis for
the decision; the owner decides.

The service gets its own lead kind, `cfo`, rather than reusing `contact`,
so the inbox can tell a standing-service enquiry from a question, and it
takes file uploads because the first useful thing to send is a trial
balance. It is a short form, not a questionnaire: a questionnaire kind
links to `/upitnik`, which lives on `konfirs.com` and which Intelligence
does not serve, and a cross-host link in the middle of a form is a worse
answer than three fields and a text box.

## A comparison table names its row column

The comparison block prints an empty cell above the row labels, which is
what a table of this shape looks like on paper. axe is right that it is an
empty header, and a screen reader reading it aloud gets nothing where the
other columns have names. The cell now carries a visually hidden word --
"Stavka", "Item" -- and the table takes its caption from the section
heading. Nothing changes on screen.

## The open APR register carries matični broj, not PIB

The questionnaire's first step now asks for one number, "PIB ili matični
broj", and tells them apart by length: nine digits is a PIB, eight is a
matični broj.

What the dataset actually holds was read from the register itself rather
than assumed. The open APR dataset we import is keyed by matični broj. It
carries the name, the address, the legal form and the status of a company,
and it does not carry the PIB at all. There is no open register of
entrepreneurs (preduzetnici) in it either.

So: a matični broj is looked up and fills the name and the address. A PIB is
accepted, kept with the enquiry and sent on, but it cannot be looked up, and
the field falls back to a typed company name with no error tone -- nothing
failed, the register simply does not answer that question. For a
preduzetnik the typed name is not a fallback but the ordinary case.

If the Poreska uprava ever publishes a PIB-to-matični-broj list we can
reach, step 1 becomes a lookup for both numbers and nothing else changes.

## A seeded row is shape for the admin, never a claim to a visitor

Three rules, each enforced in one place rather than per page:

`publicBlock` in `src/lib/blocks/placeholders.ts` runs over every block
before it renders. Outside the preview, a field whose text carries
`[PLACEHOLDER]` is dropped, a row that carries one is dropped, and a block
whose every row was dropped renders nothing at all. In the admin preview the
block is handed over untouched, so Veljko sees exactly what is still open.

A testimonial is shown only when `consentGiven` is ticked, in the preview as
well: consent is a legal fact about a real person, not copy to be drafted.
The block comes back by itself the day a row is ticked.

A case study is shown only when its `placeholderNote` is empty, which is
what the seed fills with `[PLACEHOLDER]`. The list block hides itself when
nothing is left, the detail page answers 404 outside the preview, and the
sitemap already skipped such rows.

Where a page would otherwise lose a section it needs, the public text says
that the terms are given in writing on request, and the exact figures stay
beside it as a placeholder paragraph only the preview shows. That is the
case on `/predaja-portfelja`, Liro's `/partner`, and the retention periods
in the privacy policy.

## Every yearly figure lives in the admin, and the code keeps a safety net

A deadline that falls on a Saturday, a Sunday or a public holiday moves to
the next working day. The weekend half of that rule never changes. The
holidays do: Orthodox Easter moves, and a holiday that falls on a Sunday is
sometimes carried over by decision and sometimes not.

A figure that changes every year is data, not code, so the holidays are a
collection in the admin, "Neradni dani": one row per day, a date and a name.
2027 is seeded from Veljko's own list, and 2028 is eleven rows typed in by
whoever has the Službeni glasnik open, with no deployment and no developer.

`BUNDLED_HOLIDAYS` in `src/lib/deadlines/index.ts` is the same list in code,
and it is a safety net rather than a source: it is used only when the
database cannot be reached, so a calendar never silently stops checking
holidays. Everything that computes a date takes the table as an argument,
which is also what makes it testable without a database.

The calculator parameters work the same way and already did: one row per
year in the `calculatorParameters` global, each with the day it starts
applying from, and `src/lib/calculators/parameters.ts` as the net behind
them. Two things were added with the holidays. Every field now carries the
act its figure comes from, so whoever types next year's table in knows what
to look up: Zakon o doprinosima for the bases and rates, Zakon o porezu na
dohodak građana for the tax-free amount, the Uredba for the paušal groups
and the starting bases, the APR's own tariff for the formation fees. And
`parametersOn(day, rows)` reads the row that was in force on a day rather
than the row for a year, so a figure that changes on 1 July is a second row
for that year and a calculation for June still uses what applied in June.
An unconfirmed row keeps the warning either way.

`nextWorkingDay` steps forward one day at a time rather than jumping to
Monday, because a holiday sits next to a weekend often enough: 30 April 2027
is Veliki petak, and the first working day after it is 5 May. The loop is
bounded at fourteen days so a mistake in a future table cannot hang a page.

Two details that are easy to get wrong, and are tested:

2 January 2027 is a Saturday and the law does not carry it over, so Monday
4 January is an ordinary working day. The table holds the days nobody files
on, not the holidays, which is what makes that work without a special case.

A year the table does not know falls back to the weekend rule alone, and
`holidaysKnown` is what the calendar page and the iCal feed read to say
which of the two happened. A reader is never told a date is holiday-checked
when it is not: for 2026, which nobody has entered, the page says so in a
sentence and tells the reader to check near a holiday.

## One picture is drawn edge to edge, and brings its own background

BROJ-N01, the hero of intelligence.konfirs.com, is a photograph of a
simulation: many faint paths from one point and one of them computed and
drawn in green. Its background is `#141413`, which is the Intelligence
page's own colour, so anything drawn around it, a border, a shadow or a
caption, would only show where the file ends.

So the manifest marks it `bleed`, and that one flag decides two things:
nothing is drawn around it, and it carries alt text instead of being hidden
from a screen reader, because it is the picture rather than decoration
around one. It stands in the hero's right column, where every other host
has its visual, at up to 640 px and centred against the text; on a phone it
falls below the text at the width of the column. It is served from a `picture` element, WebP first
with a JPEG behind it, at its own bytes: Next's image pipeline would
re-encode a file that is already made for this.

The old "30 %" drawing it replaces was never in the repository, because
nobody had confirmed the number on it.

## The site says nothing about a demo until there is one

There is no trial account. The one thing a visitor can do before they buy
is open the public demo, and that demo arrives after Liro Core, so its
address is `NEXT_PUBLIC_LIRO_DEMO_URL` and is empty today.

Every demo call to action on the platform is written as a link to `/demo`,
in the admin and in the seed, and `src/lib/liro.ts` is the only place that
decides what the link really is. Three things follow from one variable:

- a button that points at `/demo` becomes the demo itself, in a new tab and
  counted as `liro_demo_opened`, once the address exists, and the written
  enquiry until then;
- `/demo` itself redirects to the enquiry while there is no demo, so the
  address keeps working and never describes something nobody can open, and
  the sitemap leaves it out for as long as it redirects;
- a line of copy that is only true once the demo exists carries `[DEMO]`,
  and a visitor reads it from the day the demo opens. The mark works like
  `[PLACEHOLDER]`: a rule, not a note. A marked heading takes its section
  with it, because a section whose heading needs the demo has nothing left
  to say without it.

The enquiry is a page of its own, `/upit` and `/en/enquiry`, rather than a
form on `/demo`: the ask has to exist whether or not there is a demo, and
the form that was on `/demo` disappeared with the page.

## The two products inside Liro Business Apps are Liro Folio and Liro Bridge

In everything a visitor reads, the document engine is **Liro Folio** and the
signing program is **Liro Bridge**: capitalised, two words, no hyphen. The
lower-case hyphenated spelling is the repository, the Docker service, the
package and the environment variable, and belongs nowhere else. The naming
check in `src/lib/names.ts` fails the build on a lower-case form in copy,
with any Serbian ending on it, because that is how "iz liro-folia" reached
a page the first time. The check now reads the asset manifest too: alt text
is copy, and a screen reader reads it out like any other sentence.

Liro Bridge has a logo, its own turquoise `#038387`, taken from its own
repository and never recoloured to the Liro accent. It is drawn at 44 px in
front of the name wherever a section is named after the product.

Liro Folio has no logo. Its name is written as text, and nothing is drawn
in its place: a stand-in icon invented here would become its logo by
accident.

## The language control shows a code in the header

The header is one row from 1280 px up on every host, and the Intelligence
header has five links, a language control, a sign-in and a pill. With the
language spelled out it ran onto a second line at 1440 px.

So the control shows a globe and the two-letter code from `lg` up (SR, СР,
EN) and the language's own name below that, where the menu has room.

The accessible name is built from the control's own words rather than from
an `aria-label`. An `aria-label` has to be written twice, once for each
width, and the second time somebody edits one of them the name and the
visible word part company: "Jezik: Srpski (SR)" beside a button reading
"SR" is a name nobody can speak to, and axe is right to refuse it, which is
exactly what it did. Now the word "Jezik" sits inside the control, unseen,
and beside the short code the language's own name does too. Whatever the
width, what a screen reader announces contains what the eye reads, and it
cannot drift, because there is nothing to keep in step.

## A date on this site is a day in Serbia, never the server's day

A deadline, a holiday, the day a figure is valid from: these are days in
Serbia, and a `Date` is an instant. Payload stores a date field as a
timestamp, so a holiday typed as 1 January in Belgrade arrives as
`2026-12-31T23:00:00.000Z`, and the first thing the code did with it was
take the first ten characters. Every holiday read a day early, and the
deadline calendar moved deadlines off days that are not holidays and onto
days that are. The same mistake sat in `validFrom`, in the code lists, and
in every `new Date().toISOString().slice(0, 10)` that meant "today": on a
server in Belgrade, between midnight and 01:00, today was still yesterday,
so the exchange-rate page showed the previous day's rate.

So there is one helper, `src/lib/time/day.ts`, and one rule: a calendar day
is read in `Europe/Belgrade` with `Intl`, never from the machine's `TZ` and
never from the database's. Everything that derives a day goes through it.

A field that holds a day rather than a moment is built with
`dayOnlyField`, which snaps the value to that day's UTC midnight on the way
in. After that one row is one day, written the same way from any machine.

Finding such a row needs a window rather than an exact instant, because
rows written before this, or by another machine, sit where that machine put
them. `dayWindow` is the twelve hours either side of UTC midnight, which is
exactly the span of midnights for one day across every offset on earth and
no more, so the query for 1 January can never find 2 January. Looking for
one exact instant is why seeding a second time failed: the row was not
found, and the insert then hit the unique index.

The suite runs under `TZ=UTC` and under `TZ=Europe/Belgrade` in CI, on both
Node lines, and the end-to-end job runs in Belgrade, which is where the
server will be. The one case the helper cannot settle is an editor east of
Serbia typing late at night; Konfirs's editors are in Serbia, and the admin
shows the stored day straight back.

## Konfirs Akademija is built here, on what the platform already runs

LearnHouse is the quality bar, not a dependency, and the reasons are not
matters of taste: it takes payments through Stripe, which does not accept a
Serbian company; its single sign-on is in a separately licensed part; and it
brings a second backend in Python. Moodle brings more of all three.

So the Akademija is Payload collections, the same Postgres, the same design
system and the same account as the rest of the site. A learner signs in with
their Konfirs account and its second factor, never with a Liro account. The
practical test of the whole thing is that Veljko builds a training in the
admin the way he writes a post: no code, no deploy.

## A lesson is a page of blocks, and most of it is not video

A training is modules and lessons, and a lesson's body is a block editor.
The blocks are text, a note in three tones, an image or a small gallery, an
animation, a file to download, an ungraded check, flashcards, an embed from
an allow-list, a live session, and video. Video is one of ten on purpose:
most of what Konfirs teaches is written, drawn and worked through, and a
platform that assumes a lesson is a recording makes everything else a
second-class citizen.

Two blocks carry rules of their own. An animation is a Lottie, a Rive file
or a short looping MP4, and it respects `prefers-reduced-motion`: a lesson
that moves when a reader has asked for stillness is a lesson they cannot
read. A live session shows its join link only to an enrolled learner and
only from thirty minutes before it starts, because a link in a page is a
link anybody can forward.

## Video is a provider, and a lesson that cannot be watched cannot be published

Video sits behind a `VideoProvider` interface. It began with Bunny Stream; in
round 11 our own disk became the default, and Bunny stays behind its keys.
What is true of both: a playback URL is signed, expires, and is issued to an
enrolled learner, never to a page; and the publish guard refuses a lesson
whose recording could not play.

## What finishes a training is a rule, counted on the server

Each training says what finishing means: every lesson done, a mark on the
final test, attendance at the live sessions, or a combination. A lesson
counts as done when its video has been watched to 90 per cent, with seeking
past content not counting, or, for a lesson without video, when the learner
marks it done. Progress is recounted on the server from the rows, never
from what a page claims, and the recount runs when a lesson is marked, when
an attempt is graded, when attendance is ticked and when a review is
decided.

## A firm pays by pro forma, a person pays the same way until a card works

Stripe is not an option for a Serbian company, and the bank Veljko is
talking to has not finished. So the order of work was: make the transfer
path real, and build the card path against a mock.

A firm enters its PIB, the company details come from the APR data the site
already carries, it chooses seats, and it gets a pro forma with the payment
reference and an NBS IPS QR code. Veljko marks it paid in the admin and the
seats appear; the buyer invites people by e-mail and sees each person's
progress. A private person pays exactly the same way while no card provider
is configured, and the card option is hidden rather than shown as "coming
soon", by the same rule as the Liro demo.

The card flow exists in full against the mock: checkout, the 3-D Secure
return, the callback, idempotent confirmation and a refund from the admin.
The callback is signed, a second delivery of the same callback changes
nothing, and an amount short of what was asked is refused rather than
quietly accepted. Plugging in the real provider is one adapter and its keys.

The fiscal receipt for a private person is manual in v1: the order says a
receipt is needed and Veljko attaches it, which is then e-mailed. Access is
granted on payment, not on the receipt, so nobody waits for paperwork to
start learning.

## The pro forma is also a file now, because Typst is here

The pro forma has been a page from the start, and the reasoning held: a page
prints to PDF from every browser and costs the server nothing, where a
generated PDF used to mean a headless browser in production or a mangled
"š". Typst changes that. It is already running for the Akademija documents,
it carries the fonts inside the file, and it writes Serbian as it was typed.

So `/api/predracun/<number>` renders the same pro forma as a PDF/A-2b, with
the IPS code beside the figures, and the page offers it for download when
the engine is configured. Page and file are built from one `Proforma`, so
they cannot say different things, and if the engine is not configured the
link is simply not there.

## Two completion documents, one renderer, and a signature that stays with Veljko

A Potvrda and a Sertifikat are not the same thing: one is a plain formal
record whose weight comes from the qualified signature on it, the other is a
designed certificate that may carry marks and a visible signature. Both are
rendered by Typst as a template plus data, neither by Liro Folio: these have
to be exact and print-perfect, and a template is a file a designer can edit
without touching the application.

Every document has a number of its own, a QR to its verification page and
the SHA-256 of the issued file on the record. The verification page says the
holder, the training, the date, the kind and whether it is valid or revoked,
and nothing else about the person; an employer may upload the PDF to see
whether it is the exact file that was issued.

The qualified signature is made on Veljko's computer with his card, never on
the server, and there is no unattended signing. So the queue is the design:
unsigned documents wait in "Za potpis", leave as a ZIP, come back as a ZIP,
and the server checks each one before it releases it, that the signature
covers the whole document, that the signer is the certificate configured in
the admin and that the content hash matches the unsigned original. The job
format sits behind an interface so the `liro-bridge://` channel can replace
the ZIP step later without anything else changing.

A learner is told their document is on its way rather than handed a file
that is not signed yet: the end-to-end test proves exactly this, that
nothing is released before the signature.

## Nothing in the proctoring fails anybody; a person decides

Level 1 watches in the browser, and everything it does is "note it and tell
a person". It refuses a phone, requires the whole screen rather than a
window or a tab, keeps the attempt in fullscreen, and analyses camera
frames with MediaPipe in the browser for no face, more than one face and a
head turned away. There is no face recognition and no comparison with an
identity document: presence and attention, so no biometric identification is
processed. Low-rate clips and the event timeline are uploaded while the
attempt runs, encrypted on arrival and stamped with the day they may be
deleted.

An attempt with flags goes to "Na pregledu" and waits. Veljko reads the
timeline, in words, with the clip wound to each moment, and accepts or
annuls with a reason that is kept. The software never decides, and an
attempt that nobody has flagged is graded and done.

A watched test cannot be published while the consent text or the retention
period is empty, and the gate refuses to start one even if a test was
published before the text was cleared. The daily job deletes the recordings
whose time is up and keeps the decision and the flags, because a review made
on evidence has to stay explainable after the evidence is gone.

Level 2 is Safe Exam Browser, which is the only thing that can close other
programs. The `.seb` configuration is generated per test, and the Config Key
and Browser Exam Key are verified on every request of the attempt, so a
normal or modified browser is refused rather than trusted. SEB has no Linux
build, and the test page says so rather than letting somebody find out at the
exam.

## A reloaded watched attempt goes back through the gate

Reloading the page during a watched attempt used to hand the questions
straight back, because the attempt was running and the page rendered the
runner. The camera and the screen share do not survive a reload, so what
came back was an unwatched exam: start properly, press F5, carry on alone.

Now a running attempt at level 1 or 2 renders the gate again. The checks are
made afresh, the same attempt is resumed with the same questions and the
same deadline, and the reload itself is recorded as a flag for the person
who reads the review. It is not a verdict and it does not fail anybody; it
is a fact about the sitting, which is what every other flag is too.

## An attempt nobody comes back to is closed by the hour

The clock only stops a learner from sending more answers; it does not end an
attempt. A browser that closes at the wrong moment used to leave an attempt
at "started" for ever: never graded, never reviewed, and never counted
against the attempts the learner is allowed, which meant a learner could
have as many tries as they liked by walking away from each one.

An hourly job now closes every attempt whose time ran out and grades what
the server already held, exactly as a late submission is graded. A flagged
attempt still goes to review. `pnpm exam:sweep` does the same by hand, for
the morning after the server was down.

## A proctor flag is a route, not a server action

Flags arrive every few seconds while somebody is in the middle of a
question. A server action revalidates the page under them, which is the one
thing a test must not do, and it cannot be sent with `keepalive` when the
window is closing. So the watcher posts to `/api/akademija/ispit/dogadjaj`,
and the rule it calls lives in one place: an attempt takes a flag only while
it is running and only from the person sitting it, it is appended and never
replaces anything, it never changes the attempt's status, and after two
hundred events it is quietly ignored so a looping page cannot fill the
database.

## CI signs in with the account the seed has just made

The signed-in journeys are the ones worth guarding: a free enrolment to a
document, a firm's pro forma to paid to seats to a document, and a flagged
test to a review. They used to skip in CI for want of an account, and an
account with a second factor is not something to keep in a repository
secret.

It does not have to be. CI builds the database it tests against, the seed
prints the first-login password and the authenticator secret of the account
it just made, and the workflow reads them out of that output and masks the
secret in the log. The suite then signs in exactly as a person does, code
and all. The document engine runs beside it, from this repository's own
service, because a journey that ends in a PDF cannot be walked without one.

## The documents are drawn by the generators Veljko approved

A Sertifikat and a Potvrda are a design, and a design that is ported drifts.
So the Python generators from the design package are what draw them, in a
worker of their own with Chrome and the fonts beside them, and the
application asks for a document over HTTP. The only thing the move changed
was the demo data, which came out of the module globals and into the data
object each function takes: rendered by the same browser, this code
reproduces the reference's own output pixel for pixel.

Chrome is pinned, in `documents/CHROME_VERSION`. Its text layout moves by a
fraction of a millimetre between versions, which is enough to fail a pixel
comparison and not enough for a person to see, so the browser is part of the
design rather than part of the environment.

## A document's number is an HMAC, an invoice's number is a counter

They are opposite problems. An invoice has to be sequential and gapless
because the law says so, and a hole in the sequence is a question from an
inspector. A certificate has to be the other way round: a number that can be
counted can be enumerated, and a number that can be guessed can be claimed.
So an invoice's number is allocated by writing its row, and a certificate's
is the first 75 bits of an HMAC of the document's own data, in Crockford's
base 32 with a check character, with the key on the server only.

## One document, three files, three fingerprints

A document has one number in every language it exists in, because it is one
document. Each language version is its own PDF with its own SHA-256 over the
canonical JSON of what it prints, because each is its own file and an
employer comparing a fingerprint is comparing a file.

## eUprava rewrites the file, so the page is what is compared

The signed PDF that comes back is not the unsigned one with a signature
appended: the cloud signing service rewrites the original revision as it
signs. A byte prefix check therefore refuses every real signature. What
survives is the page, so the text of the pages is compared, and the
signature itself is judged by pyHanko against the Serbian qualified roots.

## The seed creates and never overwrites

A seed that updates is a seed that cannot be run after launch: the second
run resets a changed password, rewrites the pages an editor edited, and mints
a new second factor. It now creates what is missing and keeps everything
else, there is no default password anywhere, and in production it refuses to
run without being told to.

## A passkey counts as both factors

A passkey sign-in is asked for with `userVerification: 'required'`, which
means the device checked the person before it signed: a fingerprint, a face
or a screen lock, on hardware the person is holding. That is two factors in
one tap, so no code is asked after it. The password with the authenticator
code stays exactly as it was, as the other way in and as the way back when a
phone is lost.

The relying party is `konfirs.com`, the registrable domain, so one passkey
works on every host. Nothing about the fingerprint or the face reaches the
server: the device signs a challenge, and the signature is all that is sent.

## The move to the next question is not the send

With one question per screen, the "next" button and the "send" button are
the same element in the tree, and React only changes the element's type. The
browser reads that new type when it decides what to do with the click it is
still handling, so the first "Dalje" sent the whole attempt in and a learner
lost their test at question one. Two keys and a `preventDefault` keep them
apart. It is worth writing down because it looks like nothing in review and
costs somebody their exam.

## A document that cannot find its fonts still renders

The documents asked for their self-hosted fonts with a relative path that
pointed one folder away from where they are installed. Chrome did what a
browser is supposed to do: it fell back to whatever the machine had and drew
the page. Nothing failed, no log said anything, and the golden comparison
called it correct because the goldens had been drawn the same wrong way.

The fix is small and the lesson is not: the links are now absolute file URLs
worked out from where the fonts really are, and the helper raises rather than
guessing when they are not installed. A missing font must be an error,
because a silent fallback is a document printed in the wrong typeface.

What found it was the specification's own acceptance item about the Serbian
letter shapes. The Serbian б is not the Russian б, and the check that drew
both and compared them was the first thing to notice that neither was coming
from Noto Sans at all.

## How text is drawn is pinned, not left to the machine

Two machines with the same Chrome and the same fonts still drew the same
page differently, by about one per cent of its pixels. The operating system
decides hinting and subpixel antialiasing, and Debian and Ubuntu decide
differently. Four launch flags take that decision away from the machine, and
both documents now ask for `text-rendering: geometricPrecision`, which is
what print wants anyway. Only the screenshot changes: the PDF is vector and
carries no hinting.

## The admin is in Serbian, and in Serbian only

Payload ships translations for forty languages and Serbian is not one of
them, so ours is written in `src/payload/i18n/serbian.ts`, under `rs-latin`,
the code Payload reserves for Serbian latinica, with the `rs-Latin` date-fns
locale behind it so that dates and distances are Serbian as well. Anything
not translated there falls back to English, which lets the file grow a line
at a time instead of having to be complete.

English is not offered beside it. With both among the supported languages,
Payload reads the browser's `Accept-Language`, and a browser that asks for
English is given English: the admin came up half in one language and half in
the other, depending on the machine. One language, chosen by us, is the only
state that is the same for everybody.

## Field names live in a dictionary, not in six hundred places

Payload makes a label out of a field's name when none is given, and the
name is English because the code is English. Writing `label:` on every
field would spread one decision over thirty files and make each new field
a chance to forget.

So the Serbian words are in `src/payload/i18n/field-labels.ts`, keyed by the
field's name, and put on when the configuration is built. A label written
in a collection always wins, and a name that means two things in two places
is settled per collection: `order` is a purchase on a payment and a
position in a list of lessons.

A test reads the collection files and fails when a field name is missing
from the dictionary. That is the point of it: a new field is in Serbian
before it is in the admin.

## A yearly figure is a row in the admin, never a shape in the code

The flat-tax part of the calculator parameters was built as four groups of
municipalities with a coefficient each. That is how the decree worked until 2020. The one in force since then computes the starting base from the
municipality's own average wage, its number of employees and its population,
and then multiplies by coefficients for the zone, for how long the business
has been registered and for the age of the entrepreneur. Four roman numerals
carved into the code could not hold that, and will not hold whatever comes
next either.

So the groups are gone and what replaced them is a table: a key, a name and
a value, as many rows as the decree has. The calculator offers exactly what
is in the table, multiplies what the visitor ticks, and keeps the product at
or above one half, which is the floor the decree sets. With no rows it shows
no choice at all and reckons with the starting base alone.

The same rule now covers anything else: "Ostale vrednosti" takes a key, a
name and a number, so a yearly figure that has no field yet is a row in the
admin rather than a deploy.

## What applies today, and what applied before, on one screen

A figure that changes with the year is edited year by year, which is the
right way to type it in and the wrong way to read it: a row in Settings
shows one period at a time, so "when did the lowest contribution base move,
and to what" takes four screens and a good memory.

`/admin/vrednosti`, "Vrednosti kroz vreme", is the reading screen. Every
figure is a line, every period is a column, oldest on the left, and the
column that applies today is marked. A figure that moved from the period
before it is drawn in bold, so a year's changes are three numbers rather
than forty. Each line names the act it comes from. Each column says whether
somebody typed it in or whether it is the fallback bundled in the code, and
whether it has been confirmed; an unconfirmed period is still the one the
calculators use, and they still say so to the visitor.

The same screen answers the question for everything else that has a day:
the bank accounts (the one in use today, and the ones an old invoice still
carries), the public holidays by year, and the code lists with the day each
starts applying from. What changed, when and by whom stays where it was, in
Dnevnik, Izmene podešavanja, and that log now covers the holidays and the
code lists too.

Nothing on that screen reads the database by itself: `src/lib/calculators/
history.ts` is given the rows and answers about them, which is why the
periods, "what is in force on this day" and "what changed from the period
before" are tested without one.

## The lowest contribution base is called what it is

The field was `minimumGross`, labelled "Minimalna osnovica". It is neither
a gross wage nor the minimum wage: it is the lowest base contributions are
reckoned on, article 37 of the Law on Contributions, and it stands next to
the highest base from article 42. A name that says something else is a trap
for whoever edits it next, so it is `minimumBase`, "Najniža osnovica
doprinosa", and the pair reads as the act writes it.

## The Akademija has a home page again, and the catalogue has one address

While there was nothing to list, the Akademija home was a written page that
said the material was being written. When the platform was built, the home
became the catalogue itself from the moment a training was published: one
list answering at `/` and at `/kursevi`, with the home still wearing the old
page's title and description. That is how the host came to say "uskoro" in
the browser tab over a catalogue with two trainings in it.

So the catalogue lives at `/kursevi` and nowhere else, and the host has a
written home like the other four: what a lesson is made of (text,
illustrations, animations and checks, with video where it helps and never as
the whole of it), how a training runs from enrolment to document, what the
two documents are and how anyone verifies one, what changes when a firm
pays, and the questions people actually ask. No price list: a price is set
per training, and a training with no price cannot be ordered.

## A page nobody has translated does not answer in that language

Payload falls back field by field, so `/en/<page>` renders Serbian words
under an English address whenever the English was never written. The
language switch already refused to offer that address, because it lists only
the languages a page has its own slug and title in. The page now agrees with
the switch: asked for in a language it is not written in, it takes the
reader to the language it is. Nothing 404s, and one page keeps one address
per language.

## A deadline is a rule with a beginning and an end

The deadline calendar was a list of rules with no dates on them: the day of
the month, how often, and for whom. Edit one because the law moved it, and
last year's calendar is redrawn with this year's rule.

So each rule now carries "važi od" and "važi do". Both may be empty, which
is what every row written before this means: it has always applied and still
does. A rule that changes is not edited: the old one is closed on its last
day and a new one starts the day after. The calendar for a year draws the
rules that applied in it, deciding by the day the deadline falls on and not
by the day the weekend moved it to, so a rule that ended on 31 December does
not reappear in January.

They are listed, with everything else that has a day, on "Vrednosti kroz
vreme".

## Round 7b

**Any run of thirteen digits or more is masked, not exactly thirteen.**
eUprava's qualified certificate writes the holder's name and then sixteen
digits, the first thirteen of which are their JMBG, in the common name, and
the same sixteen behind `CA:RS-` in the serial. A pattern that insisted on
exactly thirteen matched neither. The verification page prints the given
name and the surname as the certificate gives them, never the common name.

**One date form: `19.12.2026.`** Serbian keeps the full stop after the
year, because the year is an ordinal and the stop is part of the word;
English drops it and nothing else. There is one formatter. The long form
(`7. decembar 2026.`) is gone, and so is the spaced one: two forms is how
a third appears on a page nobody has looked at. Month names survive only
as the deadline calendar's column headings, where they are a heading
rather than a date.

**The data migrations run from a Payload migration.** They used to run only
when somebody typed `pnpm migrate:data`, which is not part of a deploy, so
a copy decision never reached a database that already existed. A migration
file runs them all; each is safe to run twice. A data migration added after
it needs a migration file of its own.

**„Portfelj” is not a word accountants use about their own clients.** The
page is Predaja knjigovodstvene kancelarije, at `/predaja-kancelarije`,
with a permanent redirect from the old address.

**Two card patterns for posts, one for the libraries.** A listing card for
the blog index; a bento for the marketing pages, because three equal cards
under a heading read as a list a visitor scrolls past. The libraries share
one card with variants: calculators, documents and šifarnici use it. The
Rečnik's A to Z index does not — two hundred cards is a wall, and a
dictionary is read by its first letter. The compact Rečnik, a handful of
terms on a marketing page, does.

**No "Ispraznite polja" on a calculator.** Every field carries its own ×,
which is where somebody changing one number looks. A button that empties
all of them answers a case that does not happen.

**A page of rules and a guide do not go live half written.** The site's rule
is that an unwritten line stays in the document and is dropped before a
visitor sees it, which is right for a service page: the written sections
carry it. Two kinds of page cannot work that way. A page headed Opšta
pravila poslovanja with no rules in it misleads whoever opens it, and a
guide whose sections are all empty is a promise with nothing behind it. So
`pages` gained one checkbox, "Ne objavljuj dok nije napisana": the seed
ticks it on `/pravno/opsta-pravila-poslovanja` and `/za-strance`, leaves
both as drafts, and the admin refuses to publish either while a
`[PLACEHOLDER]` is still in the sections. Every other page keeps the old
behaviour, because the box is opt-in.

**Vodič za strance is a page, not a redirect.** The services for foreign
owners stay on `/poslovanje-u-srbiji-za-strance`; `/za-strance` is the
guide. The guide links to the hub. The hub will link back once the guide is
written: while the guide is a draft that link would be a 404, and the rule
is that nothing on the site links to one. The institutions and their
official addresses are real content and are written now; the eight sections
are Veljko's and are marked.

**Every Rečnik term has the same six parts.** Definicija, two to four plain
sentences in a field of its own; Kako se još kaže, which feeds the search
keywords and holds misspellings and form codes; Gde se pojavljuje, with a
link to the Kalendar rokova when a deadline goes with it; Povezano, as
terms, calculators and posts; Važi od, as a day; and the legal basis, named
generally where no article is given. The sentence count is checked on save,
ignoring a full stop that follows a digit, so a date written 31.12. in the
middle of a sentence does not read as the end of one. A new term is created
as a draft, whoever creates it.

**POPDV is gone.** The form is abolished from 01.01.2027, so there is no
term for it, it is out of the synonym seed and out of the one sentence of
site content that asked for it, a migration takes it out of databases that
have it, and `pnpm check:phrases` fails the build if it comes back.

**Form codes get an admin list, not typo tolerance.** `lib/search/serbian.ts`
still refuses to correct a code, because one wrong character in a code is a
different form and not a near miss. Obrasci i nazivi is where the tolerance
is written down instead: the code, every way people type it, and the page
that answers it. Matching ignores upper case, spaces and hyphens, so PPPD,
PP-PD and "ppp pd" are one thing. A code with no page yet carries no
address, and the search falls back to the words.

**"Pretraga i veze" is a panel on every content type, and it suggests
rather than fills.** Ključne reči are the other names for what a text is
about, indexed just under the title. Pitanja na koja odgovara are the
questions it answers, indexed above everything, because a question is the
whole of what a reader typed. Povezano is where an editor says which pages
belong together; what is chosen wins outright, and where nothing is chosen
the page offers the three nearest by meaning, its own host first. The panel
offers words and neighbours on request; nothing is written by saving. A
field that fills itself is a field nobody reads.

**The eval does not index its own questions.** Round 7c asked for the two
fields to be seeded from the question set. The keywords are, from the
synonym list. The questions are not, and deliberately: copying
`fixtures/search-eval.json` into the pages it expects would make every
question findable because the page would literally contain it, and the
number would stop measuring anything. What an editor writes in that field
does become an eval question, reported as its own group, "iz sadržaja", so
it can never be read as part of the fixture's score.

**The pages that are code are in the index too.** The deadline calendar,
the middle rate, the questionnaire, the paušal chooser, the balance-sheet
reader, the verification page, the catalogue, the newsletter, the šifarnici
and the Rečnik index were all missing: `buildDocuments` reads collections,
and these are routes with their words in the message catalogues. They are
built from those same catalogues, so a title changed there changes here.
Each deadline is its own row as well, because "kada se predaje PPP-PD" is a
question about one deadline and not about the calendar. A test now fails
the build if a route is neither indexed nor named in a list of what is left
out, with the reason.

**The stemmer cuts more than once, and two endings came off the list.** The
worst of round 7c's misses were not missing synonyms: a reader typing
"sistem" did not match a title saying "sistemu", because one cut left the
base form at "sist" and the inflected one at "sistem". Cutting until
nothing more comes off makes the two meet, and over-stemming both the same
way costs far less than leaving them apart. "Ma" and "mi" are no longer
endings: they read as case endings and are the end of firma, forma, norma,
tema, suma and platforma, each of which was coming back as three letters of
nothing. A derivational ending now has to leave four letters, which is what
turned "ulaska" into "ula"; a plain case ending still leaves three, so
"rokovi" can come back to "rok".

**A home page goes to the back of the results unless the reader asked for
one.** Five hosts have one, and a home page carries the words of every
service on it, so it matches a question about any of them and answers none.
It is not removed, because somebody searching "konfirs" wants konfirs.com;
it loses the top of the list, which belongs to the page that answers the
question.

**A message is not a search, and is cut down to one.** "Pozdrav, imam jedno
pitanje, jel moze neko da mi kaze koliko kosta knjigovodstvo za doo, hvala
unapred" now reaches the index as "kosta knjigovodstvo doo". The wrapping
words are in half the documents on the site, so left in they decide the
ranking and the two words that matter do not. The matching strategy stays
`frequency` rather than `last`: dropping the most common word first is what
a long question needs, and dropping the last one assumes the reader put the
subject at the front, which in Serbian they often do not.

**The Liro Folio image is built from a fresh clone, by a script in this
repository.** Veljko wants no change in liro-folio, so the one-line
`.dockerignore` fix there is not made. `scripts/build-liro-folio.sh` clones
the ref named by `LIRO_FOLIO_REF` into a temporary directory, builds
`konfirs/liro-folio:<ref>` there and deletes it; a clone that has never been
built carries no `tsconfig.tsbuildinfo`, so the build inside the image does
not skip `packages/pack` and does not fail in `packages/assets`. Compose
runs the image and no longer builds, and a missing image fails with a line
saying to run the script. `LIRO_FOLIO_PATH` and the "checkout beside this
repository" instructions are gone. The clone uses the server's own git
credentials, and no token is written into a URL, a file or the output.

**A link is drawn only when there is a page at the other end.** Round 8's
crawl found four addresses answering 404, and not one of them was a typo:
the footer pointed at Opšta pravila poslovanja and at the guide for
foreigners, both deliberately unpublished; a term pointed at one that is
still a draft; and a button on O nama pointed at a page only Intelligence
has. A reader who clicks one does not learn that the page is coming, they
learn that the site is broken. So every internal address is checked against
what the host actually answers at, in the shell, in the blocks, in rich
text and in Povezano, and a dead one is not rendered.

What happens then depends on what the link is. **A word in a sentence keeps
its words and loses its link**, which is what round 8 asked for: the
sentence still reads, and the link comes back by itself on the day the page
is published. **A button is not drawn at all**, because a button that looks
like a button and does nothing is a trap, and the hero still has its other
action. **A navigation item is not drawn**, for the same reason: a tab is
not a word in a sentence. The crawl in `e2e/links.spec.ts` now walks all
five hosts from their home pages and fails on any internal 404.

**In English, the Serbian address answers too.** A page with an English
version carries its own slug there, and both `/en/about` and `/en/o-nama`
are read, because Payload falls back to the Serbian slug for a row nobody
translated. The first version of the check read only the English slugs,
which made it stricter than the application and took the address off six
footer links on `/en` for no reason. Both are counted now.

**The address bar says nothing until the reader says something.** Round 8
found `/osnivanje-firme` turning into `?form=doo&month=1&fee=12.000&…` as
it finished loading, and the Liro pricing page into
`?paket=regular&korisnika=2`. Nobody had chosen any of that: they are the
defaults, written into the bar as if they were a decision, and a reader who
copies the address shares a page that looks configured and is not. Nothing
is written now until a field is changed, and a value that goes back to its
default leaves the address again, so changing a field and changing it back
gives the clean address rather than one that records the journey. A page
that arrives with values in its address counts as touched: those are
somebody's choice, made earlier.

**Four steps on the search, each measured on its own.** Round 8 asked for
them in order, and the order matters because two of them pull against each
other.

_Long pages indexed per block, and whole as well._ Cut only into blocks,
hit@3 fell from 61.2 % to 59.5 %: a page whose answer is spread over two
blocks stopped matching either. Kept as both, it rises to 61.7 %, because
the page can still match everything while one block can match sharply. The
index returns one hit per page either way.

_Conversational stop words._ Treba, potrebno, hteo, molim, pozdrav, hvala,
jel and the rest, in the query and in the index, so the two agree. Worth
almost nothing on its own (61.7 % to 61.5 %) and kept, because the queries
it is for are the long ones a person writes, and those are rare in the set
and common in life.

_A precise pass, and a wide net behind it._ The precise pass searches only
what names a thing, with every word required: the title, the keywords, the
questions, the section headings and their stems. The wide net is the same
query with `matchingStrategy: "last"`, used when the precise pass found
fewer than three. Together they are the round's one big move: 61.5 % to
65.8 %, and the share of questions that found nothing at all fell from
2.0 % to 0.1 %.

_Home pages to the back._ Round 7c wrote this rule and it never fired: a
home page is seeded with the slug `pocetna`, so the index holds it at
`/pocetna` and the rule was looking for `/`. Five home pages were still
answering questions about everything. Fixed, it is worth another half a
point: 65.8 % to 66.3 %.

**`attribute` stays after `typo` in the ranking rules.** Putting it first
was tried: hit@1 rises half a point and hit@3 falls a full one. hit@3 is
what is promised, because a search page shows several results and a reader
reads them.

**A synonym is written twice, because its two sides are matched against
different things.** Round 9 found the defect that made three queries return
nothing at all: "web shop", "webshop" and "online prodavnica", with the
synonym to "trgovina na internetu" correctly set in the admin.

Meilisearch compares a synonym's **key** against the query, which by then
has had its scaffolding taken out, so a key holding "na" can never match.
And it matches a synonym's **value** against the documents as a phrase, so
a value must hold every word the document holds. The two sides are not the
same shape, and writing either one the other way makes the pair dead.

Round 9 asked for both sides to be stripped. Stripping the value is the
half that cannot work, and the measurement says so outright: a phrase
search for `"trgovina internetu"` finds nothing and `"trgovina na
internetu"` finds the page. A phrase cannot cross a word the index has
thrown away. So the key is normalised the way a query is, the value is
written as it stands, and a value of nothing but stop words is dropped,
because no document phrase can match it.

**The short prepositions are not stop words any more.** Na, za, o, u, i,
od, do, iz, sa, po and the rest are what holds a name together: "Trgovina
na internetu", "Odluka o popisu", "Ugovor o delu". With them thrown away
the index could not hold those names as phrases. Nothing is lost by
keeping them, because every query this application sends has already had
them removed by `lexicalQuery`: in the index they were doing no work and
breaking names.

**A word that names a page is never a stop word.** Round 8 swept up four
with the wrapping of a message: "Jedno pitanje" is a service on
Intelligence and "Vaš klijent je Vaš" a page on Liro, and with those words
gone neither page could be found by its own name. They are back, and the
price is two extra words in a long message, which the ranking carries.

**An address that redirects is not a page to find.**
`/knjigovodstvo-za/it-i-programiranje` answers 301 to
`/racunovodstvo-za-it` and was still indexed and still winning, for
"frilenser" among others. The row stays so an old link still works; what it
must not do is compete with the page it hands the reader to. The same for
the Liro demo while there is no demo. Two tests hold it: no source writes a
retired address, and nothing the sitemap offers answers anything but 200.

## Round 10

**The search metadata is read from a file, once.** Keywords and questions
for every page live in the seed and are written only into a
field that is empty, so what an editor has typed is never replaced. A
proposed question that is nearly the same as one of the measured ones is
dropped before it is written: a page must not carry the exam's answers. That
cost 27 of 189 questions and the number is honest because of it.

**Eight filler words stay out of a query, and each was tried alone.** Taking
any one of them back never raises hit@3. Three of them (`mozete`, `vas`,
`pitanje`) are worth something; the rest change nothing and stay because
they are the same kind of word.

**The hold-out is Veljko's and nobody tunes against it.**
`fixtures/search-eval-holdout.json` is empty until he writes it. Ctrl+K and
the header search come on when hit@3 is 90 % on the working set and 85 % on
the hold-out, both, for the hybrid search.

**A page with `[PROVERITI` in it cannot be published**, in the same way as
one with `[PLACEHOLDER`. Nine pages wait on that. While they wait, a link to
them is a word and not a link, which is the rule from round 8.

**Every text and every price has a history.** Twenty-five versions, readable
by editors only: Payload lets anybody signed in read versions unless it is
told otherwise, and learners are signed in. A migration writes today's state
as the first version, because a version records what a change left behind and
not what it replaced: without it the first change could not be undone.

**A table name is 63 characters and Postgres does not say when it cuts one.**
The versions of the calculator parameters put a joined table past it. The
field `activityCoefficients` is now `activities`; its table was already
called something shorter, so nothing moved.

**A hook that reads a document reads it outside the request.** Given both a
`locale` and the request, Payload's local API changes the request's own
language. The new publish guard did that, and every save in the admin would
have written Serbian text as English. It passes the transaction and nothing
else, and a test holds it.

**The spreadsheet changes text, never structure.** `pnpm content:export`
writes every readable text on one row with an empty yellow cell beside it;
`pnpm content:import` takes only what stands in that cell. It refuses a row
whose text on the site is no longer the one in the sheet, and shows both,
because somebody edited it in between. It refuses `[PROVERITI` on a page
that is live. Addresses, keys, billing details and notes for editors are not
in the file: a mistake there breaks something a text cannot.

**BROJ-I01 is drawn in code and its figures are checked against each
other.** It is the first thing on the Insights home page. The test
recomputes the margin from the revenue and the result and compares it with
the sentence that states it, and holds the last bar to the first figure. The
company and the month are those of EKRAN-L10.

**The clip can be stopped.** EKRAN-L05 runs for as long as the page is open,
so it has a button; a reader who asked for less motion gets the first frame.
WebKit plays the transparent WebM on black, so it is given the MP4, cut to
the phone's outline.

**The Liro Folio sheets lie on a light card.** The picture was drawn for a
light section and the Liro pages are dark.

**A row of cards with no pictures leaves no room for them.** "Kako izgleda
mesec" drew four empty grey fields above four titles.

## Round 11

**A picture with words in it has three files, and one rule names them.** The
manifest says which versions exist (`versions: ['cir', 'en']`) and the file
name follows from it, so nobody lists forty addresses. A missing version
falls back to the Latin file. Words inside an inlined drawing are text, so
they are converted or looked up on the server and need no file at all; four
lines that ran over in Cyrillic are fitted in `src/lib/assets/svg.ts`.

**An editor's picture has its versions beside it in the library**, not on
every block that uses it. The two fields are on the picture, so a picture
used on five pages is versioned once, and `applyScript` swaps it in.

**A frame with a code in it is for the preview only.** The public site draws
nothing where a picture has not arrived. FOTO-04 is gone from the manifest.

**Our marks survive the switch to Cyrillic.** `[DEMO]` was converted with the
page, so nobody recognised it, and the sentence it was hiding stood on the
Cyrillic home page of Liro Business Apps. Anything that starts with a square
bracket and capitals now stays as it is written, and the crawl looks for the
marks in both scripts.

**A foreign name keeps its spelling in every case.** `u Metabaseu` is
`у Metabase-у` in Cyrillic, with the hyphen the orthography asks for.

**The word is "imejl", everywhere Serbian is read**: pages, e-mails,
documents, the admin. English writes "email". `wording.test.ts` holds that
rule and the others of 22. and 23.12.2026: 48 hours for the trial report, three
minutes for the questionnaire, "PDV-a" in the genitive, „ and ”, and nothing
on a page about who types what. The approved invoice samples were changed in
two words for it ("imejlom", "sa PDV-om"), and in nothing else.

**A corrected sentence reaches an existing database by what it says.** The
list in `scripts/migrate/round-eleven-copy.json` is the difference between
the old seed and the new one: Veljko's seventy-five rows and nine more that
the same rules ask for. A row is found by document, field, language and old
text. Whatever was rewritten in the admin stays, and is printed.

**A membership number is kept on the person, under Ljudi → Autori, and
nowhere else.** The card on "O nama" and the signature under an article read
it from there. The copies on the team block and in the Akademija settings are
gone. Two answers in an FAQ name the number inside a sentence; that is text,
and it is edited as text.

**The price block of a service is gone**, field and tables. Konfirs has no
price list for bookkeeping and no page drew it.

**WhatsApp is the one exception to the rule about telephones**, because it is
a written channel. One field in the admin holds a `https://wa.me/...` link and
it is empty until Veljko fills it; until then nothing on any host says the
word. The change log records that the link changed and not what it is, the
content spreadsheet leaves it out, and no page prints it. The questionnaire
stays the main action: the link is a quieter button beside "Pošaljite" on the
contact form and on the Liro Business Apps enquiry, and a line in the footer,
after a form has been sent and in the confirmation.

### Video from our own disk

- **The link names its viewer.** The brief asks for a signed link that
  expires, and for 403 to somebody without an enrolment. A signature alone
  would let a learner forward the link for four hours, so the check also asks
  who is signed in. The price is that a television which fetches the address
  by itself (AirPlay, Chromecast) gets 403. A preview lesson is for everybody.
- **Caddy asks, then sends.** `forward_auth` puts the question to
  `/api/akademija/snimci/dozvola` and the bytes go from the volume. The route
  that serves the same address from Node exists for a developer's machine and
  for the end-to-end run, where there is no Caddy; behind Caddy it is never
  reached.
- **A lesson points at a row, not at a file.** `Snimci lekcija` holds one row
  per recording, and `lessonVideo.video` replaces the pasted `videoId`. That
  is what makes the move to Bunny a setting and a re-upload, with no lesson
  touched.
- **Serbian captions are uploaded once.** The Cyrillic file is made from the
  Latin one, times and markup untouched.
- **MOV is accepted beside MP4**, because that is what a camera and an iPhone
  record; what comes out is MP4 either way.

### Data migrations run last

`src/migrations` mixes changes of shape and changes of text, and a change of
text reads content through Payload, which asks for every column the code
knows today. Adding a column to the site settings therefore broke every
fresh database, because a data migration from round seven ran before it. Now
a data migration only registers its work (`atTheEnd`), and the last file does
all of it. `migrations-order.test.ts` keeps it that way.

### Programs with a state (section 7)

- `programs.state` is "U pripremi" or "Dostupno"; a new program starts as the first. kPDV and Liro
  Bridge are being made. Liro Folio stays "Dostupno", because its page asks for a licence and
  offers no download.
- The Liro home reads the state by the module's label, so a module named after a program carries
  the badge and a link to the form for as long as the program is being made, and loses both on
  its own. The two sentences that called Liro Bridge finished are gone.
- The waiting list has its own collection and not `leads`: an address given for one message is
  not an enquiry. It counts after the link in the first message is opened, it is deleted as the
  message goes out, and an address nobody confirms is deleted after thirty days. A message that
  did not leave is tried again by a daily job.
- No code-signing certificate: the page has the SHA-256, the line that prints it for the
  platform of the file, and one sentence about the Windows warning.
- Payload refuses an `.exe` by default, so no installer could have been uploaded before this
  round. `programFiles` now allows it; only an editor can upload there.

### Search by words is ours (section 8)

- **Meilisearch is gone.** On the same database and questions, hit@3 by words went from 81.8 to
  95.5 % on the working set and from 39.7 to 87.9 % on the strangers' questions. Suggestions and
  "da li ste mislili" work without it, so nothing was left for the container to do.
- **One table, a copy in every process.** `search.pages` holds a row per page and language, written
  in the transaction of the save. A process asks for the sum of the stamps before it answers and
  reads the rows that changed, so there is no message to send between processes and none to lose.
- **The Rečnik was in the index as bare names.** `SOURCES` read `body`, which is empty on most
  terms, and never the definition. Every text field a page shows is read now, for posts,
  industries and case studies too, and "Kako se još kaže" counts as keywords, as the admin said.
- **The fusion was weighed again.** With equal votes the vectors took good first places down:
  hit@1 77.7 % together against 83.5 % for the words alone. K is 10 and not 60, and in Serbian a
  vote of the words counts twice. Chosen on the working set. The question detector that moved the
  weights is gone, because it made no difference.
- **A year narrows less.** The old filter wanted pages that name the year asked for. Now a page
  that names another year is out and a page that names none stays.
- **"Nemamo tekst baš o tome."** below a coverage of 0.30. It hides 19 of 1,569 good answers and
  catches 5 of the 11 known gaps, 4 of the strangers' nine. A topic that shares its main word with
  something we do write about ("porez na kriptovalute") is not caught at any threshold worth its
  price.
- **Drafts.** The hooks used to skip bulk writes, so a page the seed or a migration withdrew stayed
  findable until the next reindex, and the semantic half kept it after an ordinary unpublish as
  well. Both are closed and `pnpm search:drafts` walks them in CI.
- **Locked text is found and not shown.** A result for a subscriber's article prints its summary.

### O nama (section 9)

- An entry of the history shows when its year and title are written; the sentences may follow.
- Every entry draws its own piece of the line. One line for the whole section had finished before
  the reader saw the second picture.
- The pictures are asked for a little smaller on a phone (2.5 dots to a point): 504 KB for the
  whole page instead of 629.
- The team in Cyrillic had no portraits and no membership numbers, since round ten: people were
  looked up by a name that had already been turned into Cyrillic.

### Zatezna kamata and otpremnina (section 10)

- **Their own global, "Kamata i otpremnina", and not the yearly row.** The bank moves its rate on
  the day it decides to and the statistics office publishes a salary every month, so each is a
  table that only grows. "Vrednosti kroz vreme" shows both. The margins, the third and the two
  average salaries are fields as well, with the article beside each.
- **One confirmation per calculator**, and a table that fell back to the code is never confirmed.
- **The NBS services do not carry the reference rate.** Checked on 23.12.2026.: their list of
  services has exchange rates, registers, code lists, pension-fund units and effective overnight
  rates, and the WSDLs have no such operation. So a person types it, and the first screen of the
  admin says so from three days before a meeting until somebody ticks "Provereno". The next one,
  12.01.2027., is in; the bank had not published the rest of the year where we could find it.
- **Whole-number arithmetic**, rounded per period, so the table adds up to its own total. A new
  period starts on 1 January only where one of the two years is a leap year.
- **The due date boundary is one day for both kinds** (11.12.2020.), the later of the two.
- **The result goes by e-mail with the periods in it**, as rows under the total.
- **Both have English of their own.** The seven older calculators still show Serbian words around
  an English form: they were never translated, and that is not in this round.
- Found on the way, for every calculator: a page opened with values in its address was drawn with
  the defaults on the server, and an amount with decimals left its card at desktop width.

### Four employer's documents (section 11)

- **Drafts, and closed.** Documents did not keep drafts before; they do now. A draft has no page,
  no file, no line in the sitemap and no place in the index, for everybody but the staff. The three
  that were already public were marked published by the migration. The staff read a draft in its
  own place, through "Pregled" in the admin.
- **The template can do more, for every document**: a choice from a list, an amount, a question or
  a paragraph that depends on an answer, a piece of a sentence left out when its answer is empty,
  tables, two signatures side by side, a new page, and a warning about a likely mistake. All of it
  is edited in the admin.
- **The preview and the PDF are one function**, so what the visitor sees while typing is what the
  paper says. The preview is not a picture of the page: the pages are set by Liro Folio.
- **A warning never blocks.** The law has exceptions the form cannot see, a proportional part of
  the leave for one.
- **Three copies of the contract, not two**: član 30 asks for at least three, one for the employee.
- **The three things the law lets an act settle** (hours, elements of pay, deadlines) are chosen
  one by one, because an employer may have an act for one of them and not for the others.
- **No amount is filled in**: not the allowance, not the pay. The travel order's second page is for
  a pen, after the journey; only the advance is carried over.
- **The notice under član 177 stands on its own page, after the agreement**, so it can be handed
  over and signed first. The agreement names its date.
- **Written by reading the laws, not by a lawyer.** Each carries `[PLACEHOLDER] pročitati pre
objave` and somebody who knows the law has to read it before it is published.
- Found on the way: no calculator had ever been in the sitemap; two cards on Konsalting led to
  calculators that do not exist; the questions about the company stayed in Latin on a Cyrillic
  page; dates in generated documents were `5.1.2027.` and are `05.01.2027.` now.

### The spreadsheet after this round (section 12)

- **A refused row says whose change it was.** The rows this round changed are listed first, with the
  round, the old text and the new one, and counted on their own. On the round-ten export with every
  row filled in, 116 rows of 4,037 are refused for it: 104 changed texts and 12 fields that are gone.
- **A section that only moved is followed**, when it is the one of its kind on the page. The text is
  still compared before anything is written. Before, one new section above it refused all its rows.
- **`DATA-NEEDED.md` is one list again**, "Pre otvaranja". What ten rounds of notes had answered
  or overtaken is out of it.

### Nothing empty in front of a visitor (section 12)

- **Two pages went back to drafts**: `/studije` on Intelligence, which listed no study, and
  `/primeri-izvestaja` on Insights, which had no report. The menus, footers, sitemap and search
  follow the page's state by themselves, so no link leads to either. The migration leaves a page
  alone once it has something to show.
- **Unwritten paragraphs are dropped where text is drawn, not where it is fetched.** An article
  and the Baza znanja printed `[PLACEHOLDER]` to readers, because each caller had to remember the
  filter and two did not. `Prose` applies it now, takes a heading that lost everything under it
  along, and the table of contents reads the same text.
- **An entry of the Baza znanja without a confirmed act shows neither source nor date.** The date
  was the act's own. The entry stays public, because the search questions count on it.
- **The footer is a menu.** An entry whose page is not published is left out of it, and comes back
  when the page is published. Until now the word stayed, greyed out. In a sentence the word still
  stays and only the link goes.
- **Invented firms and `SHA-256` keep their Latin spelling in Cyrillic**, as they do on the screens.
- **The three programs have English summaries**, written where nobody had written one.

## Round 12

### Sitemap and the note (1)

- **Published means published.** The sitemap, the site's own search when it falls back on the
  database, and the case study pages no longer read `placeholderNote`. What was found reading it:
  `sitemap.ts` (left out 50 pages), `search/query.ts` (the fallback skipped them), the case study
  page and the case study block (404 and hidden), `reports/summary.ts` (counts only, stays). The
  canonical, robots, hreflang, feeds and related links never read it.
- **The invented case studies are drafts**, instead of published and hidden by the note. A case study
  with a `[PLACEHOLDER]` note cannot be published, the rule documents already had.
- **Testimonials are the exception and keep the old rule.** They have no drafts and no page of their
  own, and there the note means "invented", not "unread".
- **"Pročitano" is written past Payload.** It must not publish a draft that waits over a live page,
  make a version, or move the date the sitemap gives.
- **Programs and series that hold a post are in the sitemap**; neither was. An address that redirects
  is not, even when its document is still published.
- **`NEXT_PUBLIC_SITE_SCHEME` is gone.** A `.env` copied from the example made a production site call
  itself http. The real hosts are https and development hosts are http.

### The search page (2)

- **The numbers.** By words, hit@1 / hit@3: working set 82.0 / 94.7 before and 81.9 / 94.6 after,
  strangers 68.3 / 88.7 before and 65.1 / 88.7 after. The three points on the strangers' set are one
  question in its six forms, "kolko je pausal": "kolko" used to match an unrelated word that
  happened to lift the right page. By words and meaning together hit@3 did not move, and the list
  went from 35 pages to 5 on the working set and from 40 to 11 on the strangers'.
- **The tail.** A page is shown from 25 % of the best score by words, and from 35 % of the votes when
  meaning is added. Both are the highest value that loses no good answer on the working set. Ten are
  shown, and "Prikažite još" is a link, so it works without JavaScript.
- **Bilten, the legal texts and the contact page** are shown only when one line of theirs says at
  least 35 % of the query. At 40 % a mistyped "uslovi korišćenja" was already lost.
- **A typo in a word under six letters** counts only with the same first letter and the same number
  of letters, and it is judged on the word as typed: on the stem, "porze" would no longer be "porez".
- **An unknown word weighs as much as a word that is on one page.** The year is the exception: it
  is a filter, and a page that names no year can be the answer.
- **"Možda pomaže"** stands between 0.30 and 0.45 of the question covered. Under 0.45 are "godišnji
  odmor", "putno osiguranje" and "storniranje e fakture rok", and 7 % of the good answers of the
  working set, which are still shown, under a softer heading.
- **The table on a development database** is made and filled by `pnpm seed`. Where it is missing the
  server says so once, as an error.

### Cyrillic (3)

- **One cause.** The sections of a page read their own lists, and those reads went past the
  conversion. They now go through `forReader` in one place, with the programs and the lessons.
  498 texts were Latin, on every host; `e2e/script.spec.ts` opens every page and finds none.
- **One rule for the company, on O nama and in the footer.** The name is a name and stays as it is
  registered, "Konfirs d.o.o. Beograd"; the address, "MB" and "PIB" follow the script.
- **Currency codes stay Latin.** A calculator printed RSD beside a heading that said РСД. A code is
  typed into a bank's form, so it is one thing in both scripts.
- **Regular, Pro and Enterprise** are names, only when written with a capital. "Pro forma" is not.
- **The preview of a document stays Latin** on a Cyrillic page, because the document is printed in
  Latin and the preview shows what comes out. The questions beside it are in Cyrillic.

### Dates (4)

- **`DD.MM.YYYY.` in Serbian and in English**, the last dot included, on the pages, in imejls, in the
  PDFs, in the admin and in what we send to the document engine. A day without its year stays in
  words. Addresses, feeds, JSON and the database stay ISO.
- **The head of a document** used the engine's long form, "23. decembra 2026. godine". The engine has
  a short one, `23.12.2026.`, and every type that has a date in its head takes it.
- **A date is the day in Serbia.** The formatter read the clock of the server, so a server in UTC
  printed the previous day between midnight and one or two in the morning.
- **One field for a date**, `src/components/ui/date-input.tsx`, without a new dependency. The
  browser's own field follows the settings of the computer and showed 12/31/2026 to some. It is a
  text field that reads `1.2.2027`, `01.02.2027.` and `01022027`, with a calendar beside it that
  starts on Monday and works by keyboard. Without JavaScript the text itself is sent and read.
- **What changed in the content** is written by one generated list, `round-twelve-copy.json`: every
  text the seed says differently now than at the end of round eleven. A sentence somebody rewrote
  stays theirs and is printed.

### Documents (5)

- **One rule for an answer**, `problemOf`, read by the form and by the server. The server answers
  with the names of the fields and the reason for each; the form marks them, says what is expected
  and puts the reader on the first. While typing it says only what no further key can put right.
- **A year is its own kind of question**: last year, this one and the next. In the admin it is
  "Godina (prošla, ova ili sledeća)".
- **Working days** are a new kind of check, from Monday to Friday without the holidays of the admin.
  It warns when more days are written than there are, not when fewer: a company that works on
  Saturdays counts differently. The two other warnings the round asks for, the return and the 24
  months, were already there and now have a test.
- **"Povezano"** brings its own band of the page, so it stands in the container on all six kinds of
  page that end with it: documents, calculators, Baza znanja, programs, industries and studies.
- **The staff are not counted and do not count.** Their documents are not written down, or the whole
  office would have spent its free one.

### Small things (6)

- **Buttons wrap on a phone.** Every page that moved sideways at 390 px did so
  because of one long button label. `e2e/overflow.spec.ts` opens every page in
  the three versions of the site and names what stands past the edge.

### English (7)

- **One rule for what is in English**, `src/lib/i18n/serbian-only.ts`, and one
  list of addresses, `src/lib/i18n/addresses.ts`. The language menu, the links,
  the footer, the sitemap, hreflang, the lists and the search read those two.
  A page is offered in English everywhere or nowhere.
- **Serbian only:** the blog, Baza znanja, the documents, the code lists, a
  training itself, `/pausal-ili-doo`, `/za-preduzetnike`, the legal pages and
  "Vaš klijent je Vaš". The last two bind us, so their English is a decision
  of Veljko's and not a translation of ours. An address under `/en` of any of
  these hands over to the Serbian page for good.
- **The English comes out of one table**, `scripts/seed/english/table.json`:
  a Serbian sentence and the English for it. A page's English sections are
  laid out from the Serbian ones, so both have the same sections in the same
  order. `pnpm content:english` prints every sentence the table lacks, and
  `--write` puts the English in. What somebody typed in the admin is left.
- **Fingerprints.** Each document keeps, for every English text, the
  fingerprint of the Serbian one it was made from (`englishFrom`). When the
  Serbian changes, the admin's first screen, the document and the export say
  "Engleski je zastareo". The key is the text and not its place, so moving a
  section makes nothing out of date. A tick, "Engleski odgovara srpskom",
  settles it when the change did not touch the meaning.
- **A draft is not translated** until every sentence of it is in the table.
  Likvidacija is the one that is not: it is a draft, and legal text.
- **The language menu always has English.** Where a page has none, the link
  goes to the nearest page that does, with `?from=sr`, and that page says so
  in one sentence.
- **Legal links in English** go to the Serbian text and say "(in Serbian)":
  nobody should agree to a translation that nobody answers for.
- **Search in English** holds only what is written in English.

### Found by Google (8)

- **One rule for the versions of a page**, `versionsOf` in
  `src/lib/seo/metadata.ts`, read by the head and by the sitemap. Latin,
  Cyrillic and English each have an entry of their own in the sitemap, each
  is its own canonical, and each lists the same set.
- **Titles and descriptions** are in `scripts/seed/search-words.json`, by
  page, in both languages, and are written into `seo.title` and
  `seo.description`, so they are in the table Veljko works in. A line somebody
  wrote is left. A page that code draws has its own in Podešavanja sajta. The
  year is written `{godina}` and comes from the figures, from the dates of a
  text, or from its own note ("Važi za 2027."). Drafts have none yet: they get
  them when they are published, and the advice beside a post asks for them.
- **`/mesto/…` stays a redirect to the sign-in** for any address: whether a
  seat exists is not told to somebody who is not signed in.
- **The day of a change** is the day the words changed, not the day a row was
  saved. Search fields, order and settings do not move it. The sitemap,
  "Ažurirano" and `dateModified` read that one field.
- **A changed address** leaves a permanent redirect in Preusmerenja, and an
  older one is turned to point straight at the new address.
- **"Objavite kasnije"** is Payload's own scheduling, in Belgrade time. The
  queue is looked at once a minute. Its clock now starts with the first page
  a server gives, which the health check opens: before this it started when
  somebody opened the admin, so after a restart no rate was fetched and no
  invoice sent until then.
- **"Povezano"** stands under every text: the service first, then what the
  editor chose, or the nearest by meaning, or the same kind and topic. Under
  services and tools it is a list kept by hand, `src/lib/links/beside.ts`.
  `scripts/links-report.mjs` counts the links to every page. What it still
  lists is the newsletter form, two legal pages, and the English home pages,
  which the header leads to.
- **Structured data** has no telephone, no price range, and no empty list of
  profiles. The three people and the firm have one `@id` each everywhere.
- **`X-Robots-Tag`** is on everything the site gives, uploads included, and
  not on the data routes under `/api`, which are not pages.
- **The feed** is `/feed.xml` on each host. `/blog/rss.xml` leads there.

### Centred pages (9)

- One class, `.centred` in `globals.css`, put on by one property, `centred`,
  of `Section`, `HeroBand`, `Library`, `KbList`, `ProgramList` and
  `FormSection`. It centres and balances the headings, keeps the lead to 56
  characters and puts the buttons, the chips and the letters in the middle.
  No page carries a style of its own.
- Which pages made of blocks are centred is a list of six addresses in
  `src/lib/centred.ts`, not a switch in the admin: it is a decision about the
  design, and a switch would be one more thing to set on a new page. A page
  that code draws says so where it is drawn.
- A picture beside the text wins: `HeroBand` is never centred when it has one.
- Leads are balanced and not only kept from ending in one word. In a column
  read down the middle, a long line over a short one looks like a mistake.
- The forms of `/bilten`, `/kontakt` and `/provera` stand in one card, 704 px
  wide (`FORM_CARD`). The page of one checked document has the same shape.
- The closing panel is centred on every page, the home pages included, as the
  brief asks for all closing calls to action.
- A long note and an alert inside a centred head keep their text at the side.
- Found on the way: in Cyrillic every moment from the database had its `T` and
  `Z` turned into Cyrillic letters, so a seminar with a start date said it was
  at one's own pace. A moment is now known by its shape, whatever its field is
  called, and seven select fields joined the list of machine words.

### Found in the last check

- A link typed in full to one of our hosts is drawn with the host as it is
  today. A database filled while the site was http still held `http://`, and
  every such link was a redirect. A host that only looks like ours
  (`liro.example.com`) is no longer taken for ours.
- The active item in the menu went out as soon as the address had a query: a
  script, a filter, a campaign. The query is now left out of the comparison.
- `/knjigovodstvo-za` and its trades were in the sitemap and in no link. The
  hub now stands beside Računovodstvo.
- `dateModified` of a post is never before `datePublished`.
- The English search has a short list of pairs of its own (`cost` and `price`,
  `bookkeeping` and `accounting`), because the list in the admin is Serbian.
  Three answers of the English set were extended: it was written when there
  were fifteen English pages, and the page that answers best did not exist.

## Round 13

### The table, the date of a text, the opening (C)

- **A row of the table is found by what it says, not by its number**
  (`src/lib/content-sheet/locate.ts`): the site, the collection and the
  address; the name where the address has moved; for namesakes, the one that
  still says what the table says it said. Anything else is refused with the
  reason. The number counts only in the database the table came from, which
  the table now names on its first sheet. Tables from before this do not, and
  go by the address. Tried with the whole export of round twelve, every row
  filled, on two databases with different numbers: 6115 rows to write and the
  same 11 refused on both.
- **"Dopunjeno" was written when a post was made**, because Payload hands an
  empty earlier document to a new row. The date now moves only when the
  Serbian text of an existing document changes. Keywords, tags, series, place
  in a list, address and a translation do not move it.
- **`pnpm check:opening`** says what is missing before the opening, in two
  parts, and ends with 1 while the first is not empty. It reads the server,
  the settings and the content; nobody keeps it.

### One catalogue of products and prices (E11)

- **Nine collections, one menu group.** `products`, `plans`, `modules`,
  `bundles`, `limits`, `addOns`, the services and their groups, and `prices`.
  A new kind of limit is a row, not a column. The Liro page, its
  configurator, the Baza znanja, the generator, kPDV, the Akademija and
  `/cenovnik` all read the same rows.
- **A price is a row of its own**, so that one thing can have several: a
  regular and a client price, from three places, from six, for a group at the
  company, next year's from its first day, last year's until its last. The
  screen "Cene" writes all of them as a spreadsheet does, and every row has
  its history in the admin.
- **Zero is not a price.** An empty field and a zero read "Na upit" and
  cannot be bought. Something free says "uključeno" or "besplatno do N".
- **A price twice as high for a client, or below zero, is a question** on the
  screen. In the spreadsheet nobody can be asked, so the row is refused and
  says to type it on the screen.
- **A trial price** is on the page with "probna" while the site is closed to
  Google, and behaves as empty from the day it opens. It is never given to a
  search engine, not even now.
- **What was bought does not change.** The order keeps the name, the price,
  the period and the number of people of its day (`line`), and the invoice,
  the account and the messages read those. Orders from before were filled in
  from what was charged.
- **The payer is one of the people** of a subscription. The rest are invited
  by address, and each signs in with an account of their own.
- **"Klijent Konfirsa" is a mark on the account.** The price for clients at
  the checkout follows the mark, not what somebody says of themselves. When
  it is taken off, the access lasts thirty more days and a message says so.
- **The three plans of the seed that nobody bought are deleted**; one that
  somebody did buy stays, hidden, for its orders. Services Veljko typed
  himself stay with their prices.
- **Two trainings are published as announced**, Poreski postupak and Bilans,
  so that their prices have a page to stand on. A bundle is on sale only when
  every training in it is.
- **The PDF of the price list is in Serbian Latin only**, and is drawn again
  when a row or the page around it changes, or a day passes, because a price
  may start on a day.
- **Which page links to which service** is written on the service, so that a
  new service needs no change of a page.
- **kPDV is "komercijalan"**, because "besplatan" stood beside its price.

### Keys and links from the admin (E12)

- **A key is not a field of a settings page.** It is in a collection that no
  request reaches, an administrator's included, and one file reads it
  (`src/lib/connections/store.ts`). AES-256-GCM with `SETTINGS_ENCRYPTION_KEY`
  from `.env`; the name of the field is part of the encryption, so a sealed
  value moved to another row does not open.
- **The test and the real SEF have a key each**, so that going back and forth
  is a choice and not a retyping. The real one is chosen only after a
  question that says what it means.
- **`.env` is used whole or not at all.** With the test SEF chosen and no key
  for it, a real key in `.env` is not used: that would send a real invoice
  while the screen says "probni". A key that cannot be read any more stops the
  sending and says so, for the same reason.
- **A new address deletes the key that was for the old one.** Otherwise
  whoever may change the address could have the key sent to themselves, and
  "written, never read back" would not be true.
- **The code is asked for again and holds ten minutes**, for one person in one
  session. It counts towards the same limit as the code at sign-in.
- **What a service answers is not shown**, only what it means. An answer may
  repeat the request, and the request has the key in it.
- **Cards and the ESIR have fields and no reader.** Neither is chosen, so
  nothing is guessed: a card stays hidden, a fiscal receipt is attached by
  hand. The reader comes with the bank and with the ESIR.
- **`pnpm check:opening` stops the opening while the test SEF is chosen.**

### People, company, rules, severance, history (E1 to E5, E9, E10)

- **What a person is written about is on the person** (Admin → Autori), once.
  O nama, the box under a text and `/autori/<name>` read it from there. A text
  typed on O nama still wins, for a case nobody has thought of.
- **`/autori/<name>` is a page**, because "who wrote this" is a question both
  readers and Google ask, and the diplomas have nowhere else to stand.
- **"Ovlašćeni računovođa" is Veljko's title alone.** A test reads the seed,
  the messages and the fixtures in both scripts and in English.
- **"Your company has its own licensed accountant" became "its own
  accountant"**: one person holds that title and cannot be every client's.
- **The last message of an inquiry** is the later of the day it came and the
  day written in "Poslednja poruka". Three months from it the inquiry and its
  files go. One marked as won is work and stays; so do the newsletter, which
  has its own way out, and the waiting list of a training until it is told.
- **A file nobody points at** goes after the same time: it is what is left
  when a form was started and never sent. A fiscal receipt is never one.
- **Networks are one list for all five sites.** The LinkedIn address that the
  first seed made up is not carried over.
- **Severance: one side on its own is not shown.** One of nine sources could be
  opened at its own site, and the section says "two opposite views", so it waits
  for one checked source on each side. The choice of gross or net stays as it
  was, gross first.
- **No program is "otvoren kod" any more**, and the migration stops and names
  the program if one is, because which licence it has is not ours to guess.
- **`/open-source` leads to `/programi`**, permanently.

### Forms filled in step by step (E6)

- One engine, `src/lib/forms/guided.ts`, and one collection, "Vođeni obrasci".
  Steps, questions, choices, what is compulsory and when a question is asked
  are rows in the admin. A page shows the form through the same "Obrazac"
  section it always had; a kind without an active definition keeps the short
  form. The client questionnaire was not touched.
- Two new kinds of inquiry: "Predaja kancelarije" and "Predlog saradnje".
  The first used to arrive as an ordinary message from /kontakt.
- A question and a choice get a mark written once from their first words. The
  answers of an inquiry are stored as the words the visitor saw, so a changed
  question never changes what an old inquiry says.
- The office reads Serbian whichever language the form was filled in.
- Without a script it is one long page. A refused answer brings everything
  typed back with it.
- What is typed stays in the visitor's own browser until it is sent. Consent
  and files are never kept there.
- The inquiry in the admin shows questions and answers instead of JSON, also
  for the questionnaire and for what arrived before.
- A database seeded in round five had a separate English version of the price
  list, which the price migration of E11 left without a product. The CI job
  found it; both languages are written now.

### Buying and changing one's mind (E7)

- **The law read is the new one**, SG RS 35/2026, with the form from SG RS
  82/2026. Every sentence and every period is in the admin, "Kupovina i
  odustanak". An order keeps what its buyer read and ticked, word for word,
  with the time, so a change in the admin never reaches back.
- **Who is a private person is asked, and a company has to give its PIB.**
  Without that, a company that forgot its PIB would have been given a right it
  does not have, and a contract it did not need.
- **Nothing opens before the contract has been handed to the mail service.**
  It is drawn once by Liro Folio, kept, and tried again every five minutes. The
  reason it has not gone stands on the order.
- **Without the ticked box the order goes through** and opens on the
  fifteenth day, by itself, with a message.
- **What was performed is counted from the data**: live lessons that have
  ended, recorded lessons that were finished, days of a subscription. A package
  is counted part by part, each by its own price.
- **A statement that matches no order is still received and confirmed.** The
  form does not say that it did not match, because that would tell a stranger
  whose order it is. It waits in the admin to be connected by hand.
- **The site closes the purchase and works out the sum; a person returns the
  money** and writes the day down. A different sum needs a reason.
- **A last day on a weekend is not moved.** The law does not say it is, so the
  page shows the plain fourteenth day and the office can still accept a later
  statement.
- **The form is printed without the line for a phone number**, by the standing
  rule of this site. The rulebook has that line; see DATA-NEEDED.
- **A recording of an exam goes the moment somebody decides**, either way, and
  after 45 days whatever happens. An exam with nothing flagged is on the same
  page, because its recording also waits for "Nema zloupotrebe".
- **Recordings are seen by an administrator and by the instructor of that
  training**, who is connected to an account in "Predavači". An editor sees
  none. Every opening is a row nobody can change.
- **A cancelled enrolment closes the lessons and the exam.** It did not before:
  the row was found whatever its state.

### "Za uraditi" (E8)

- **The list is read from the data every time it is opened.** Nothing makes a
  row and nothing has to delete one: an inquiry marked "Odgovoreno" is not on
  the list because it is no longer a new inquiry. Only what a person did with a
  row is stored: another day, another person, "Završeno".
- **"Završeno" is offered only where nothing in the data would close the row**:
  a failed job, a mail that did not go, his own duty. A certificate closes by
  being signed.
- **What Veljko can set**: per kind, whether it is on the list, whether it
  goes by mail, to whom and in how many days; and the address, the hour and the
  number of rows. The term for signing and the one for returning money are read
  from where the buyer reads them, so the two can never disagree.
- **At once** goes a payment problem, a mail that did not leave and anything
  that became late, in one message for everything found in the same five
  minutes. Each is said once. Postponed and late again is said once more.
- **The mail has a first name at most.** The names of companies and the text of
  an error are only in the admin.
- **The site does its own work for an hour first.** An order paid ten minutes
  ago has no invoice yet because the site is about to make one.
- **New fields**: "Pregledati ponovo do" and "Propis je promenjen" on pages,
  blog, knowledge base, documents, glossary and calculators; "Minimalna cena
  rada" among the yearly figures.
- **The reminder about the National Bank's rate moved into the list.** Two
  notices about one thing are one too many.
- **A mail the service took and the other side later refused is not seen.**
  That needs Resend to call the site back, which is set up with the domain.
- `pnpm check:todo` makes one of everything in a real database, sees the row
  come, finishes it, sees it go, and counts the mail. CI runs it.

### Akademija by the methodology (A)

The method itself is `docs/AKADEMIJA-METHODOLOGY.md`. What was decided while
building it:

- **An attempt holds its own questions.** The whole question, its answers, the
  order the choices were shown in and the pass mark are written on the attempt
  when it starts, and nothing reads the test again. Attempts from before got
  the questions of the version of the test that was live when they started;
  where that cannot be known they say "Ne može da se utvrdi" and keep their
  score as it was given. The migration prints how many of each.
- **Old fields stay.** The sentences of `courses.outcomes` and the questions
  written inside a test were copied into objectives and into the bank and not
  deleted. A test that shared its training with another keeps its own list.
- **One engine asks everything.** Before the training, after a part, in
  practice, on the exam, on the trial run of a watched exam and weeks later:
  one draw, one grading, one field on the screen. Only the exam is counted.
- **Practice inside a lesson is not written down.** Neither an employer nor we
  have a use for a list of what somebody got wrong while learning. The report
  therefore measures progress from the first check to the exam.
- **The page never has the right answer.** It comes from the server together
  with the reply to an answer, for every kind of question.
- **A learner keeps the edition they started.** A lesson changed later is read
  as it was on that day. When saving, the editor says what a change is: for
  new learners, a small correction for everybody, or a correction because the
  law changed, which everybody gets and is told about by mail. What everybody
  gets is the first version that carries the correction, not later ones.
- **The gate is a hook, so nothing goes around it**: the form, the API, a
  scheduled publication and the table import. A missing expert check stops
  everybody, Veljko too. Everything else can be published by an administrator
  who writes why, and the reason stays on the training.
- **Trainings of ours are samples and are closed to visitors.** They are not
  in the catalogue, the search, the sitemap or the checkout, and somebody who
  knows the address gets a 404. `KONFIRS_SHOW_SAMPLES=true` opens them on a
  test machine; `pnpm check:opening` stops the opening if it is set. The
  example from section 14 is a draft that waits for an expert.
- **A company sees two things**: whether somebody finished and the overall
  result. A failed exam is shown as "not finished", because the method lists
  nothing else. It is said on the invitation, before accepting, and next to
  the number of seats.
- **Questions on days 2, 7 and 30.** The link opens once and starts an hour in
  that browser, with nothing on the page but three questions. "Ne šaljite mi
  više" works from any message, at any time, because it has its own signature
  and not the link's. Later than five days after its day, one is skipped.
- **Reports count people and show medians.** Under twenty people a figure says
  "mali uzorak" and is shown all the same: the first twenty are exactly for
  whom a new training is put right.
- **The date of the law on a certificate** is the day the training was last
  checked, as that stood in the learner's own edition, and only on a training
  marked "zavisi od propisa".
- **No date the database does not have.** The home page says when the first
  trainings start only if every published one starts later on a known day.
- **A full group stops selling.** The page offered it until the seat was
  refused, after the payment. Places paid for and not yet taken count.
- **The waiting list is told when a training opens**, not when it is announced.
- **Two older faults put right on the way**: "Nastavite" always opened the
  first lesson, and an animation in a lesson never loaded.

Not built, on purpose: the AI tutor (the brief), and these tools for groups,
which nothing yet needs: a list of who has fallen behind in a group, a
discussion inside a group, homework handed in as a file, and a summary for a
company over several orders. A live seminar and a training for one company are
settings of what is there: a group with a date, and seats bought together.

### Signing out really signs out

Found while listing the cookies for the privacy page. The session cookie is
written for `COOKIE_DOMAIN`, so that one sign-in covers five sites, and it was
cleared without a domain. A browser takes that as a different cookie: the page
said signed out and the person was still signed in, everywhere. The test looked
for the word "Prijava" on the page, which stands there anyway. Now the cookie
goes with the domain it was written with, the session is ended in the database
as well, and the test looks at the cookie and tries a kept copy of it.

Two neighbours went with it. A sign-in with a passkey wrote its token under a
name nothing reads (`konfirs-token`); it only looked right because the sign-out
before it had not worked. And the cookie that counts free documents had the same
name as the one that says a device is trusted, so it is now `konfirs_dokumenti`.
All shared cookies are written and cleared in `src/lib/auth/session-cookie.ts`.

### Search on a second set of strangers' questions (B)

- **Three answers instead of two.** A page that covers a third of a question
  used to look like an answer. Between 0,30 and 0,45 the results now stand
  under "Možda pomaže", and two rules keep a page there: the rarest word of
  the question the site knows is missing from it, or the words it has are the
  retelling and not the topic. On 74 questions about topics we do not cover,
  what looked like an answer fell from 24 to 3.
- **What it costs.** 45 of 233 right answers of the working set and 20 of 27
  of the second set now say "Možda pomaže" too. They stand where they stood.
  Saying "maybe" over a right page is a smaller mistake than saying "this is
  it" over a wrong one, so the rule stays as the brief wrote it.
- **The first set is a little worse by words alone** (87,1 to 85,5 %) and the
  same with both halves. No question was tuned for, in either direction.
- **`offTopic` is a third kind of question**, one that is not for us at all.
  It is counted apart: a good result there is "Nemamo tekst".

### Legal texts and the documents of the firm (F)

- **A version is a row, not an edit.** `legalTexts` holds one row per version
  of each of the seventeen documents. The newest whose day has come applies;
  one that applies can be neither changed nor deleted, because somebody
  accepted it. The way to change it is "Dupliraj", a later day, and publish.
- **The page is written from the version** (`src/lib/legal/publish.ts`), so
  the sitemap, the search and the links know it as any other page. A job looks
  every hour for a version whose day has come. Until a text is confirmed the
  older page at that address stays as it was.
- **Figures are names**: `{{snimak_dana}}`, `{{odustanak_dana}}`. They are
  filled from the settings the code reads and frozen into the version when it
  is confirmed. When a setting later says something else, "Za uraditi" says
  which text no longer matches.
- **What is closed is closed by the code** (`src/lib/legal/gates.ts`), on the
  page, in the form action and in the route behind it: a sale to a private
  person, a watched exam, the subscription to Baza znanja, a Liro contract.
- **Who accepted what.** An order, an enrolment, an account, an inquiry, a
  consent and an exam attempt keep the name, the day and the number of each
  text that applied.
- **No boxes the law does not ask for.** The inquiry forms, the registration,
  the newsletter and the calculators had a required consent box. An answer to
  a question somebody asked rests on the steps before a contract, not on
  consent, so one sentence and a link stand there instead. Two boxes remain:
  starting a digital service at once, and the camera.
- **The recording carries sound, and no screen said so.** Now the exam page,
  the gate and the consent do.
- **An exam without a camera** is one tick on the enrolment, "Polaže bez
  snimanja". Consent to a camera is free only if there is another way.
- **What the policy says is deleted is deleted.** Questions typed into the
  search, the record of what a reader opened, the counting of documents and
  closed complaints had no end; `src/lib/legal/retention.ts` gives them one,
  from the settings the policy prints.
- **Complaints** have the periods of article 63 of the consumer law (SG RS
  35/2026): eight days to answer, fifteen to solve, with the clock stopped
  while the buyer thinks, three days at the most. The rows come up in "Za
  uraditi" before each. A complaint is kept two years and cannot be deleted
  earlier.
- **Printing** goes through the contract type of Liro Folio, on demand, and
  nothing is kept. Its articles have one heading and a number the engine's
  step puts under it.
- **The clauses of the exam consent are written once**, in the legal text. The
  older field in Podešavanja Akademije still wins when somebody fills it.
- **A note to ourselves no longer reaches the browser.** One stood in the
  message catalogue that is sent with every page, though no page showed it.

### Drafts from official sources (D)

- **Read, not remembered.** Each text was written with the act open on the
  site of the Službeni glasnik or the ministry, and carries the act, the
  article, the link and the day in its note. Where no official text was found
  the place is left out and listed in DATA-NEEDED.
- **Amounts are rows, not words.** `/neoporezivi-iznosi` has no figure in its
  text. The table reads the rows of the group "neoporezivo" in Vrednosti za
  kalkulatore; the row whose "Važi od" has come is the one in force, and the
  others fold under it as history. Another page may show another group.
- **A deadline and an amount each have their own tick.** An unread deadline is
  not in the calendar at all, because somebody would plan by it. An unread
  amount is shown with "nepotvrđeno", as in the calculators.
- **The criteria of the independence test wait for one tick**, on the
  calculator, and not for nine.
- **Two wrong deadlines are corrected only where nobody touched them.** The
  migration compares the row with the one we seeded; one that Veljko changed
  stays as it is.
- **A letter has a subject and not a title**, and one dash stands before each
  line of a list. Both were missing in the step that writes for Liro Folio
  (`src/lib/documents/envelope.ts`).
- **The risk analysis is printed as a policy.** Among the types of Liro Folio
  only that one takes sections, tables and dashes together.
- **"Šta kažu klijenti" may be saved while it is empty.** The field was
  required, so a page with the section could not be saved once the five
  invented statements were gone.
- **These texts are in Serbian only**, as everything in Baza znanja and
  Dokumenti.

### Found in the last check of the round

- **Amounts in a lesson come from the yearly table.** The method asks for it
  and part A had left it out. An author writes `{{iznos:kljuc}}` in a lesson,
  a question or a case, and the reader gets the amount that applies on the day
  of reading (`src/lib/calculators/amounts.ts`). The keys stand on the screen
  "Vrednosti kroz vreme". The gate refuses one the table does not have and one
  nobody confirmed, and warns when a rule has an amount typed by hand. It does
  not refuse that one: an example with made-up amounts is not a rule.
- **An exam keeps the amount of its day**, because it keeps its questions.
- **A recording that says such amounts** already had a tick, but its note was
  folded into the list of rules, and only where the lesson has one. It now
  stands under the title: "Iznosi se menjaju iz godine u godinu."
- **A plan whose terms are not confirmed has no "Poručite" anywhere.** The
  price list still had one, and it led to a form with another product chosen.
  `productView` now asks the gate, so the button is an enquiry until the terms
  are published. A link to a plan that is not sold says so and chooses nothing.
- **The passkey test presses the button at most once.** It failed twice in the
  full run and never alone: a click that waited while the page moved on never
  came back. Signing in itself was measured and was right 20 times of 20.
- **A recording longer than ten minutes needs chapters** to be published. It
  only warned before.
