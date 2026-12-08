# What is still needed, and from whom

The code is finished. Every route answers, the suite is green, and the
platform deploys. What is left is data: the figures, the names, the files
and the sentences that only you can supply, because inventing any of them
would be worse than leaving the gap visible.

This is the complete list, in the order that unblocks the most. Each item
says where it goes and what breaks until it arrives. Answer in whatever form
suits you — a message, a spreadsheet, a file dropped in the repository — and
anything that belongs in the admin can also be typed there directly once the
site is up.

The reports page in the admin (`/admin/izvestaji`) counts what is still
seeded, so you can watch this list shrink.

---

## 1. The company, as a company — BLOCKING

Without these, an order can be placed and recorded but the pro forma carries
no QR code and tells the buyer so. Nothing can be paid.

Goes in **Admin → Commerce → Billing and the pro forma**.

| Field           | What                                                               | Have it? |
| --------------- | ------------------------------------------------------------------ | -------- |
| Legal name      | As registered, e.g. `Konfirs d.o.o. Beograd`                       |          |
| Address         | Street and number, postcode, city                                  |          |
| PIB             | Nine digits                                                        |          |
| Matični broj    | Eight digits                                                       |          |
| VAT registered  | Yes or no. Decides whether a pro forma shows 20% VAT               |          |
| Bank            | Name of the bank                                                   |          |
| Bank account    | `840-955845-10` form; it is padded to eighteen digits for the QR   |          |
| Payment code    | Default `221`. Change only if your bank says otherwise             |          |
| Valid for       | How many days a pro forma stays payable                            |          |
| Payment purpose | One line, at most 35 characters, e.g. `Pretplata Konfirs Insights` |          |
| Signatory       | Who signs, as it is to be printed                                  |          |

The same company details, minus the bank, also go in **Admin → Settings →
Site settings → Contact** for each host: they are the footer and the
structured data. Today the address there says `Beograd, Srbija`, which is
not an address.

**One check only you can do:** once the account is in, open a pro forma on
a phone, scan the QR with a real banking app, and tell me whether the
payment screen fills in correctly. The code is built against the National
Bank's published specification and reproduces their own worked example
character for character, but no test can prove a bank reads it.

---

## 2. Prices — BLOCKING for anything that sells

Twenty-one prices are marked `[PLACEHOLDER]`. Until each has a number, the
page says `[PLACEHOLDER] cena` where the price should be.

**konfirs.com, monthly bookkeeping** (`/cenovnik`, `/knjigovodstvo`):

- Paušalac, per month
- Preduzetnik sa knjigama, per month
- d.o.o., per month
- Are these net or with VAT? The page currently says "bez PDV-a"

**konfirs.com, one-off**:

- Osnivanje, preduzetnik
- Osnivanje, d.o.o.
- Jedno pitanje
- Dijagnostika — "po obimu" today; if it is a range, give the range

**insights.konfirs.com**: trial report, monthly report
**intelligence.konfirs.com**: one question
**liro.konfirs.com**: the package names _and_ their prices — three slots, and
the names are placeholders too, so tell me what the packages are called
**akademija.konfirs.com**: the price of each course

Plans that are also sold through the members' area go in **Admin → Commerce
→ Plans**, where a plan with no price refuses to be ordered rather than
taking money for something undefined.

---

## 3. The 2027 tax table — BLOCKING for the calculators

Five calculators read these. They currently carry 2026 figures marked
unconfirmed, and every calculator prints a warning saying so. Give me the
2027 values and the warning goes away.

Goes in **Admin → Settings → Calculator parameters**, one row per year.

**Salary and contributions** (per month, in dinars, and percentages):

- Minimalna osnovica
- Najviša osnovica
- Neoporezivi iznos
- Stopa poreza na zaradu
- PIO: employee and employer
- Zdravstvo: employee and employer
- Nezaposlenost, employee

**VAT**: registration threshold, standard rate, reduced rate.

**Paušal**: revenue limit; the four municipality groups and their
coefficients; and the starting base per activity code. Seven activity codes
are seeded (62.01, 69.20, 47.91, 96.02, 43.21, 56.10, 85.59) — tell me
which ones you actually want offered and their bases.

**Company formation**: APR fee for a preduzetnik, APR fee for a d.o.o., an
estimate for seal and bank, minimum capital.

**Also needed:** the date each set starts applying from, and whether
anything changes mid-year.

### Worked examples to check the arithmetic against

For each calculator, one input and the answer you know to be right. These
become test fixtures, so a future change that breaks the arithmetic fails
loudly instead of quietly.

- **Neto↔bruto**: a gross salary and the net it produces, with the
  contributions broken out
- **Paušalni porez**: an activity, a municipality, and the monthly tax
- **Troškovi prve godine**: a scenario and the total
- **PDV prag**: a turnover pattern and the month registration is due
- **Isplati li se**: an income and the answer the comparison should give

---

## 4. Brand files

| What                       | Where it goes                       | What breaks without it                                                                                            |
| -------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Konfirs mark (SVG)         | `src/components/shell/wordmark.tsx` | The header shows a marked placeholder symbol                                                                      |
| Liro mark (SVG)            | the same                            | the same                                                                                                          |
| Favicon, per host          | `src/app/.../icon.svg`              | Every host answers 404 for `/favicon.ico`. It is the only thing keeping Lighthouse's best-practices score off 100 |
| Heading font files (woff2) | `src/lib/fonts.ts` and `/api/og`    | Share images are drawn in the layout engine's own font, not yours                                                 |

**The Liro accent.** Three candidates are built and can be seen side by side
on `/_blocks` in development. Pick one, or give me a hex value:

- `green` `#1f5a48`
- `oxblood` `#7b2d3b`
- `ink` `#23506b`

Liro currently uses a blue (`#1d4ed8`) as a stand-in. It is one line to
change.

---

## 5. Sentences that promise something

These are live on the site today, written by me for the shape of the page.
Each one commits Konfirs to something, so each needs your word before
launch.

- **"Odgovaramo pisano, na Vašu e-adresu, radnim danom u roku od 24 sata."**
  This is in every form, every confirmation page and every e-mail. Is 24
  hours the promise you want to make? It is one string to change.
- **"Pretplatu uključujemo kad uplata legne, radnim danom isti dan."**
- **"Tvoj klijent je tvoj"** — the policy page on Liro has two placeholder
  paragraphs where the policy itself should be. This is the page accountants
  will read hardest.
- **Partner terms and fee** on Liro `/partner`.
- **Portfolio handover terms and fee** on `/predaja-portfelja`.
- **Trial period**: how long, and what happens at the end.
- **Cancellation**: notice period for a subscription, and for bookkeeping.
- **Jedno pitanje**: the page says "u sedam dana od potvrde obima". Right?
- **`/pausal-ili-doo`**: the chooser separates what the law settles from what
  Konfirs thinks. The second kind is draft wording and the page says so.
  Read it and tell me what to keep.
- **Data retention periods** on the privacy page, per kind of data.

---

## 6. People

- Your exact **title** as it should be printed next to an answer (seeded as
  `[PLACEHOLDER] potvrditi tačnu titulu`).
- A **two or three sentence biography**, no marketing — what gives a reader
  grounds to trust the text.
- **Licence number**, if it is to be shown.
- **Anyone else on the team**: name, title, licence number. The "Tim" page
  has a placeholder paragraph waiting for them.

---

## 7. Proof

Everything here is currently invented and marked as such.

- **Testimonials** — five seeded, all fabricated. A real one needs the
  client's **written** consent to be named. Without consent: trade and size
  instead of a name.
- **Case studies** — two seeded. Each needs the real numbers and either a
  company name with consent or an anonymous description.
- **Client logos** — the logo strip is empty on purpose.
- **Counters** — three stats on `/baza-znanja` (`mišljenja i rešenja`,
  `tema`, `dokumenata za pretplatnike`) and one on intelligence
  (`odgovorenih pitanja`). Real numbers or they come off the page.

---

## 8. Documents and the knowledge base

- **Six document templates** are generated stubs that say so in their own
  text: `odluka-o-popisu`, `ugovor-o-delu`,
  `kontrolna-lista-za-poresku-kontrolu`, and the rest. Send the real files
  and they replace the stubs.
- **Knowledge base entries** cite ministry opinions by number and date, and
  the numbers are placeholders. Two entries are seeded; each needs the exact
  act, its number, its date, and the passage quoted.

---

## 9. The deadline calendar

The calendar and its iCal feed are built and empty of real dates.

- The list of deadlines per profile (paušalac, preduzetnik sa knjigama,
  d.o.o.): what is due, on what date, and for whom.
- **A decision:** should a deadline falling on a Saturday, Sunday or public
  holiday move to the next working day? It does not today. If yes, I need
  the holiday table for 2027.

---

## 10. The exchange rate feed, and the right to publish it

`/srednji-kurs` and the three feeds under it are built and work. They serve
what the job has fetched from the National Bank, so until the licence is in
`.env` they answer "no list yet", which is the honest answer and not a
fault.

Two things are open, and only one of them is data.

- **A decision, and not mine to make:** may we republish the bank's list?
  The service is licensed, and the licence is what we were given in order
  to read rates, which is not obviously the same as the right to hand them
  to anybody who asks. The page carries a `[PLACEHOLDER]` note saying we
  are checking. Ask the bank in writing, and send me the answer. If the
  answer is no, the page stays and the three feed addresses come out; it is
  one route folder and one line in `routes.ts`.
- Whether a list other than the official one (list 1, the middle rate) is
  worth fetching. The code already stores and serves lists 2 and 3, the
  bureau lists, and the job only asks for list 1. If you want the others,
  say so and the job asks for all three.

---

## 11. The code lists themselves

`/sifarnici` is built and holds one list, the ISO 4217 currency codes,
which is there as an example of the shape. The lists a bookkeeper actually
reaches for are yours to paste in:

- šifre plaćanja,
- šifre opština,
- šifarnik delatnosti,
- anything else you look up often enough to be tired of looking up.

Each one is one document: a name, who publishes it, the day it took effect,
and the rows pasted into the one text field. Paste straight out of Excel or
out of the authority's file; the first line has to be the column names and
the separator is worked out by itself. Nothing is invented here, because an
invented code is worse than a missing one.

---

## 12. Konfirs Intelligence: the CFO service and the method pages

Three things, all small, all on `intelligence.konfirs.com`:

**The terms of the CFO service.** `/finansijski-direktor` says what the
work is, month by month, and deliberately says nothing about what it costs
or how long it is signed for. The question is in the FAQ with a
`[PLACEHOLDER]` on it: what is the shortest engagement you will take, and
what notice does either side give. One sentence each. The price itself
stays off the page on purpose, because it depends on the size of the books
and we say so.

**Who signs the analysis.** `/metode` lists the method families by name:
linear and integer programming, queueing, Monte Carlo, decision trees,
Bayesian updating. A page that names those has to be able to say who in the
company stands behind them. One short paragraph: your education and the
work that qualifies you. It is marked `[PLACEHOLDER]` on the page until it
arrives. No photograph, as agreed.

**The 30 % in the home-page drawing.** `BROJ-N01`, the illustration in the
hero, shows three bars out of ten coloured in and reads "30 % of products
were losing money". Nobody sourced that figure; it was drawn as an
illustration. Either give it a source we can name in the caption, or say so
and the drawing gets replaced with `BROJ-N02`, the outcome distribution,
which makes a point without claiming a number.

---

## 13. English, if it is wanted at all

Everything English needs is built: the `/en/...` routing, the interface
catalogue, the Payload locale, and a sitemap that lists an English version
of a page the moment one exists. Not one page, post, glossary entry or
course has English text, so the language switch is not shown and no English
`hreflang` is emitted -- a switch that leads to 404 is worse than no switch.

Two questions, then: is English wanted, and for which pages? The home page,
Liro and a contact route would be a sensible first set. Adding `'en'` to
`OFFERED_LOCALES` is one line, on the day the first page is translated.

---

## 14. Five real PIB numbers

Any five publicly listed tax numbers of real companies. They go into a test
that proves the control-digit check is right. Three are in there now and the
test says they are unconfirmed; the check is a warning rather than a hard
rule until you confirm them.

---

## 15. Infrastructure — needed to deploy, never in the repository

These go in `.env` on the server, and nowhere else. Do not send them in a
message if you can avoid it; put them straight on the machine.

- **Domain and DNS**: A records for `konfirs.com`, `www`, `liro`,
  `intelligence`, `insights`, `akademija`, and `konfirs.rs` if the old
  domain is to redirect.
- **The server**: where it is, how it is reached.
- **Resend**: API key, the `From` address, the reply-to address, and the
  office address enquiries are copied to.
- **ACME e-mail** for the certificates.
- **Postgres password**, **Payload secret**, **Meilisearch master key** —
  generated on the machine, not chosen by hand.
- **Umami**: whether you want it, and if so where it will run.
- **National Bank of Serbia**: the user name, the password and the licence id
  for the exchange-rate service (`NBS_USERNAME`, `NBS_PASSWORD`,
  `NBS_LICENCE_ID`). Until they are there the fetch job writes "waiting" in the
  log and the currency calculator says no rate is available yet. Both states
  were tested against the live service.
- **liro-folio**: the licence activation token, and access to the repository or
  the package so the image can be built. The engine is a service of its own in
  the compose file and draws every generated document; without the licence it
  starts and refuses to render, and the page says the document cannot be made
  yet. `LIRO_FOLIO_API_KEY` is generated on the machine, not given by anyone.

**One thing only the running engine can settle.** Each generated document
carries the engine's own type key. One is mapped — `odluka-o-popisu` is
`act.decision` — from the engine's catalogue in the source. The rest are to be
mapped once the service runs and `pnpm folio:types` can be read: the keys are
not guessed.

---

## What I do when each of these arrives

Most of it is typed into the admin and needs no code at all. These do:

| Your data                            | The change                                                                                                               |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Liro accent                          | one line in `src/styles/tokens.css`                                                                                      |
| Logo and favicon files               | `wordmark.tsx`, plus one icon file per host                                                                              |
| Font files                           | `src/lib/fonts.ts` and `/api/og`                                                                                         |
| 2027 tax table                       | the bundled fallback in `src/lib/calculators/parameters.ts`, so the figures are right even before the admin is filled in |
| Calculator worked examples           | new test fixtures                                                                                                        |
| Five PIB numbers                     | the fixture in `src/lib/forms/__tests__/pib.test.ts`, and the control digit becomes a hard rule                          |
| Public holidays                      | `src/lib/deadlines/index.ts`                                                                                             |
| Response-time promise, if it changes | one string in the catalogue and one in the e-mail templates                                                              |
| Source for the 30 % drawing          | the caption of `BROJ-N01`, or the hero asset becomes `BROJ-N02`                                                          |

---

## If you want to launch with less

The smallest set that makes the site honest rather than complete:

1. The company details and the bank account (§1) — or nothing can be paid.
2. The bookkeeping prices (§2) — or the main host cannot say what it costs.
3. The 2027 tax table (§3) — or every calculator carries a warning.
4. Your title and biography (§6) — one line and one paragraph.
5. The response-time promise (§5) — one sentence, confirmed.

Everything else can stay marked as a placeholder and be filled in after
launch. A page that says a figure is not confirmed is fine. A page that
quotes a figure nobody confirmed is not.
