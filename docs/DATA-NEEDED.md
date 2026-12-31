# Pre otvaranja

One list of everything that waits on somebody, as it stands after round
thirteen. The code for all of it is finished. Nothing here is invented on the
site in the meantime: what is missing is either not shown or says so.

The opening is on 01.02.2027. `pnpm check:opening` prints what is missing at
any moment, read from the database and the server.

Each line says where the answer goes. **Admin** means it is typed there and
needs no code. What has been answered is out of this file.

## 1. Must be there before the first visitor

| What                                                                                                                                       | Whose              | Where it goes                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | -------------------------------------------------------------------- |
| Domain and DNS: `konfirs.com`, `www`, `liro`, `intelligence`, `insights`, `akademija`, and `konfirs.rs` if it is to redirect               | Veljko             | At the registrar                                                     |
| The server, 4 GB of memory at least, 8 GB if videos are prepared on it                                                                     | Veljko             | `docs/RUNBOOK.md`                                                    |
| Mail: the Resend key, the From and reply-to addresses, the office address, the verified domains, the ACME address                          | Veljko             | `.env` on the server                                                 |
| Postgres password, Payload secret, `SETTINGS_ENCRYPTION_KEY` (`openssl rand -hex 32`), `LIRO_FOLIO_API_KEY`, `AKADEMIJA_DOCUMENTS_API_KEY` | Made on the server | `.env` on the server                                                 |
| Liro Folio: the licence activation token and access to the package                                                                         | Veljko             | `.env` on the server. Without it no document and no invoice is drawn |
| Scan one pro forma QR code with a real banking application. The account, the amount and the reference must fill in by themselves           | Veljko             | A sentence back: it does, or a screenshot                            |
| The bank's name as it should be printed. "Erste Bank a.d. Novi Sad" stands now                                                             | Veljko             | Admin → Naplata i predračun                                          |
| The legal texts below, confirmed. Without the privacy policy, the terms of use and the company details no visitor should come              | Veljko, a lawyer   | Admin → Pravni tekstovi                                              |

## 2. Numbers

- **Prosečna zarada for October, RZS, due on 25.12.2026.** Admin → Kamata i
  otpremnina, one new row. Otpremnina is computed from the last
  published month, so until then it counts from September.
- **The reference rate after the meeting of the NBS Executive Board on
  12.01.2027.** The same screen. The first page of the admin says so from
  three days before until somebody ticks "Provereno". The bank had not
  published the other dates of 2027 where they could be found: add them.
- **Read the two calculators and confirm them**: Zatezna kamata and
  Otpremnina, one tick each on the same screen. Until then each prints that
  its figures are not confirmed.
- **The 2027 tax table.** `docs/2027-PORESKE-VREDNOSTI.md` has every figure
  with its source and says which do not exist yet. Admin → Vrednosti za
  kalkulatore, one row per year; "Vrednosti kroz vreme" shows them all side
  by side. The calculators carry the 2026 values and a warning.
- **Paušal**: the formula of the decree or an estimate that says it is one
  (section 3 of the same file), and which activity codes to offer.
- **One worked example per older calculator** (neto i bruto, paušal, prva
  godina, prag za PDV, isplati li se): an input and the answer you know is
  right. They become tests.
- **The nine criteria of the independence test** are in, word for word from
  Zakon o porezu na dohodak građana, član 85, with the number at which it
  fails. Admin → Kalkulatori → Test samostalnosti: compare them with the law
  and clear "Tekst još nije pročitan". Until then a visitor sees no criteria.
- **The deadlines.** Admin → Kalendar rokova has nineteen rows, each with its
  article. Eight are on the site. Eleven were added or corrected against the
  law on 31.12.2026. and wait for the tick "Rok još nije pročitan" to be
  cleared. **Two that stood there were wrong**: the yearly financial report is
  due on 31.03., not 30.06., and the law knows no "PPP-PD until the fifth".
- **The minimum wage**: 371 din an hour for 2026. and 405 for 2027. Confirm
  both. Admin → Vrednosti za kalkulatore.
- **The non-taxable amounts** (dnevnice, prevoz, pokloni deci, solidarna
  pomoć and six more), as published in SG RS 6/2026 for the time from
  01.02.2026. Each says "nepotvrđeno" until its tick is cleared. **New ones
  come out before 01.02.2027.**, the day of the opening: add ten rows with that
  day in "Važi od", and the old ones become the history.
- **Five real PIB numbers** for the test of the control digit.

## 3. Texts to read before they are published

All of these are written and none is on the site. The admin refuses to
publish them while a mark or a note stands.

- **Four documents**, by Veljko or Ljiljana: Ugovor o radu, Rešenje o
  korišćenju godišnjeg odmora, Putni nalog, Sporazum o prestanku radnog
  odnosa. Admin → Dokumenti; "Pregled" shows the page with its form. Empty
  the field "Napomena: tekst još nije potvrđen" and publish.
- **Nine pages with `[PROVERITI: …]` or empty sections**: `/likvidacija`,
  `/za-strance`, `/poslovanje-u-srbiji-za-strance`,
  `/osnivanje-doo-za-strane-osnivace`, `/poreski-punomocnik`,
  `/knjigovodstvo-i-zarade-za-firme-u-stranom-vlasnistvu`,
  `/transferne-cene`, `/dividende-i-porez-po-odbitku`,
  `/pravno/opsta-pravila-poslovanja`. Links to them appear by themselves on
  the day they are published.
- **Fifteen terms in the Rečnik.** Check the rates they state, and
  "asignacija", which stands as another name for kompenzacija and in law is
  not the same thing.
- **The English pages**, marked "Draft, for Veljko's review." They are live.
  The seven older calculators have no English of their own yet.

### Drafts written from the law (round 13)

Every one is a draft with "Tekst još nije pročitan", and its note says the
law, the article, the link and the day it was read.

- **Seventeen articles for Baza znanja**: otkaz, poreski dug, zarade, PDV,
  fiskalni računi u praksi, troškovi koji se priznaju, privremeni, sezonski
  i dopunski rad, SEF (odbijena faktura and ispravke), and sprečavanje pranja
  novca for accountants. A published article shows its title and summary to
  everybody. The text itself is for the subscription, which is not sold yet.
- **Nine documents**: opomena pred utuženje, potvrda o zaposlenju i zaradi,
  kompenzacija, cesija, zajam osnivača, odluka o isplati dobiti, ovlašćenje,
  analiza rizika and upitnik za novog klijenta. Each prints. The note under
  each says what to look at first.
- **The page `/neoporezivi-iznosi`.**
- **What each title in the team means**, and the difference between
  knjigovođa, računovođa and ovlašćeni računovođa. Admin → Strane → O nama.
  "Ovlašćeni računovođa" is a title of a professional body. The law on
  accounting does not define it, so the text says so.

**No official source was found for these, so the texts leave them out:**

- a tip (bakšiš) on a fiscal receipt;
- what to do on the day the fiscal device fails or is stolen;
- a certificate for somebody who still works (the Labour Act has one only
  for after the end, član 189a);
- compensation while the account of one side is blocked;
- guidelines of the supervisor for accountants on money laundering;
- for a foreign founder: the papers, the apostille, how long APR takes, what
  a bank asks.

**One law says two things.** The act on money laundering keeps the papers of
a client five years in član 95 and ten in član 117. The questionnaire says
five. A lawyer should say which.

### The legal texts and the documents of the firm

Seventeen texts for the site are in Admin → Dokumenta firme → Pravni
tekstovi, eleven for signing or keeping in Dokumenta firme, all drafts, read
against the laws in force on 31.12.2026. The law and the article stand under
each article, and only the administrator sees them. **A lawyer should read
them before they are confirmed.** To confirm: write what is asked where
`[PLACEHOLDER]` stands, clear "Tekst još nije pročitan", publish.

What each one opens. Until then it stays closed by itself:

| Confirmed                                                         | Opens                            |
| ----------------------------------------------------------------- | -------------------------------- |
| Reklamacije, Pravo na odustanak, Uslovi obuka za fizička lica     | Selling to private persons       |
| Obaveštenje za nadzirani ispit, and Procena uticaja               | An exam with a camera            |
| Uslovi pretplate na Bazu znanja                                   | That subscription                |
| Uslovi korišćenja Liro Business Apps, and Ugovor o obradi za Liro | Contracts for Liro Business Apps |

Facts only Veljko has:

- **Registar pružalaca računovodstvenih usluga**: the number and the date;
  the professional body and who supervises it (Podaci o firmi).
- **The server**: the company and the country; where the second backup is
  kept; who runs it (Politika privatnosti, Spisak obrađivača, Povreda
  podataka, Ugovor o obradi za Liro). If the server is outside Serbia, the
  notice for the watched exam changes too.
- **Resend is in the United States.** A lawyer chooses the ground for the
  transfer: Resend offers the clauses of the European Union, and the
  Serbian Commissioner has published clauses of their own.
- **Trainings**: the smallest group a live one is held for; who decides on a
  complaint about an exam when the trainer decided first; whether the word
  "Sertifikat" for informal training needs a note.
- **Liro Business Apps**: backups and planned work, how long the export
  stays open after the end, the measures of protection, the sub-processors.
- **Partners**: the fee, from what, when, and what happens when a client
  leaves. **Handover of an office**: the price and its terms.
- **Licence for programs**: the list of open-source parts of kPDV and Liro
  Bridge, out of the release that is published.
- **Ugovor o pružanju računovodstvenih usluga** and **Opšti uslovi
  poslovanja**: Veljko's own text, round 14.
- **Evidencija radnji obrade**: the rows about employees and about the data
  of clients.

Proposals of ours that become promises once confirmed. Each is marked PREDLOG
in the note under its article: answers to a firm in 8 days, an exam complaint
in 8 days, a name corrected in 8 days, 15 days for a change of the licence,
30 days for a change of Liro terms or of the partnership, 24 hours for telling
a client about a breach, 5 years of confidentiality, 6 months after the
handover of an office, 5 working days to take a photograph or a statement down,
certificates kept for good, access prolonged for as long as it did not work.

Not read, so not relied on: Zakon o zaštiti poslovne tajne (SG RS 53/2021),
the Commissioner's list of processing that needs an assessment, and the
ministry's list of bodies for out-of-court settlement, whose site did not
answer.

## 4. Texts and files that do not exist yet

Nothing of this shows on the site while it is empty.

- **The filled text table** (`Konfirs-tabela-za-popunjavanje.xlsx`). It
  comes back through Claude. `pnpm content:import` names every row it
  refuses because the text changed since the export it was made from.
- **People** (Admin → Autori): the exact name and year of the fire
  protection exam, and who issued the diplomas of Ljiljana and Smilja and
  when. Until then only the name of the diploma stands.
- **Networks** (Admin → Podešavanja → Mreže): LinkedIn, YouTube and
  Instagram, once there are any. Empty means nothing is shown.
- **Severance, two views of the base** (Admin → Kamata i otpremnina →
  Otpremnina): seven sources could not be opened at an official site. Each
  has a note; tick "Provereno na izvoru" once you have read it. The section
  appears when both views have one. **Gž1 2430/2014 cannot stand for "neto"**:
  Rev2 940/2015 overturned exactly that ruling.
- **The WhatsApp Business link**, `https://wa.me/...`. Admin →
  Podešavanja sajtova. Nothing says WhatsApp until it is in.
- **Terms and fees**: partners on `liro.konfirs.com/partner`, the handover
  of an office on `/predaja-kancelarije`, refunds for a training bought by a
  private person. The pages say the terms are given in writing on request.
- **The paragraph that frames `/pausal-ili-doo`**, and the wording of "Vaš
  klijent je Vaš" if it is to change.
- **Testimonials and case studies.** The five invented testimonials are
  deleted. One real statement with a written permission is enough for the
  section to appear. The page `/studije` on Intelligence is a draft until
  then: publish the study, then the page, and the menu links come back.
- **Sample reports, the Liro manuals, video transcripts.** The page `/primeri-izvestaja` on Insights is a
  draft and cannot be published while its place for the PDFs is empty.
- **The installers of kPDV and Liro Bridge.** Admin → Programi: upload the
  files, turn the state to "Dostupno", and the waiting list is written to.
- **The real files** of the two templates that are still stubs (ugovor o
  delu, kontrolna lista).
- **The act behind the one public entry in the Baza znanja**, PDV na usluge
  stranom licu: its number, its date and its text. The entry shows its title
  and summary; who pays the subscription finds no text in it yet.
- **The code lists** beyond ISO 4217. Admin → Šifarnici, pasted from Excel.

- **"Za uraditi"**: who gets which kind of row. Admin → Podsetnici. Until
  somebody is chosen, everything goes to office@konfirs.com. A mail that
  bounced is not seen before Resend has its webhook.

## 5. Prices

- **Liro Business Apps**: Regular, Pro, Enterprise and the add-ons. They
  read "Na upit".
- **The trial prices**: the two trainings, both together, a training at the
  company, and kPDV. They carry "probna" and read "Na upit" from the day the
  site opens. Admin → Cene: type the real one and take the mark off.
- **The yearly package of the Akademija for a company.** It is prepared and
  hidden: it wants a price and what is in it.
- **One sentence that still speaks of Konfirs' clients** on the Insights
  page: "Klijentima Konfirsa izveštaj je deo usluge". Is it still so?

## 6. Keys, contracts and other people's answers

- **The key of the real SEF**, entered in Admin → Veze i ključevi, with the
  choice "Pravi (produkcija)". Until then an invoice waits in the admin.
- **The card provider** and its keys. The flow is built against a mock and
  the option is hidden. Private persons pay by IPS QR meanwhile.
- **The ESIR.** Until then the fiscal receipt is attached by hand.
- **The user name, the password and the licence of the National Bank** for
  the exchange rates, entered in the same place, and the bank's answer whether its list may be republished. If not,
  the three feeds come out and the page stays.
- **The Liro demo**: `NEXT_PUBLIC_LIRO_DEMO_URL`. No demo button until then.
- **The Metabase example** for the reports of Liro Business Apps.
- **Umami**, if you want it, and where it runs.
- **`WEBAUTHN_RP_ID=konfirs.com` and `WEBAUTHN_ORIGINS`** with every host,
  or every passkey is refused.
- **A token that may read `veljaos/liro-folio`**, as a secret of the public
  repository. Without it the money journeys stand aside in CI and say so.
- **Google and Bing.** Search Console for the whole domain wants one TXT
  record in the DNS, and Bing Webmaster Tools a sign-in. Both are Veljko's.
  The steps are in `docs/RUNBOOK.md`, "Dan puštanja".
- **The firm's official profiles** (LinkedIn and the rest), as full addresses,
  for Admin → Google i drugi pretraživači → Profili. Empty sends nothing.

## 7. Akademija

- **The first real training.** The three that exist are samples and no visitor
  sees them. Until one is published the home page says "Prve obuke su u
  pripremi." and takes addresses. The training shows what it still lacks.
- **An expert for the example about PDV** („Da li smem da odbijem ovaj PDV?”).
  Its explanations are empty on purpose: nobody here may write them as true.
- **How long access to a paid training lasts**, in one sentence per training.
  Without it a paid training cannot be published.
- **Who tries a training before it is sold**: names and dates, on the training.
- **The consent text** for a watched test. A watched test cannot be
  published while it is empty. The recording is kept 45 days at most.
- **A lawyer's answer: is a recorded training a digital content or a
  service?** One with questions to the instructor, a test and a certificate
  may be a digital service (article 5, point 46, of the law on consumer
  protection, SG RS 35/2026), and then the right to withdraw ends differently.
  Every training has the field "Po zakonu je"; all of them start as "Usluga".
- **The texts of "Kupovina i odustanak"**, read by you and by a lawyer: the
  notice, the three sentences, the contract, and the terms for a company
  (free cancellation up to 5 working days before the start).
- **A phone number for the contract.** Articles 12 and 27 and the prescribed
  form ask the seller for one. The site has none anywhere, by your rule. Ask
  the lawyer whether imejl alone is enough; if not, the number goes only into
  the contract and the form, in the admin.
- **The instructors' accounts**, in Admin → Ljudi → Predavači, so that each
  sees the exams of their own trainings.
- **One Sertifikat signed by you in the eUprava cloud** and returned through
  the queue, and the serial number of your certificate. The sample proves
  the check; only your own signature proves the queue.
- **The number key and the badge key**, `AKADEMIJA_NUMBER_KEY` and
  `AKADEMIJA_BADGE_KEY` (`pnpm badge:key`), made once on the server.
- **The badge picture and the LinkedIn company id.** Both may stay empty.
- **Two tests with your hands**: Safe Exam Browser on Windows, for what it
  does with the camera, and a passkey on your own phone.

## 8. The search

- **The locked questions.** The search is finished; the 99 questions Veljko
  keeps can be run, once. They go into `fixtures/search-eval-holdout.json` on
  the machine that runs them and are not committed. Search in the header and
  Ctrl+K stay off until both searches together find 85 % of them.
- **The topics we do not cover.** 86 questions of the two sets from strangers
  ask about something this site has no page on. They are under `gaps` in
  `fixtures/search-eval-strangers.json` and `search-eval-strangers-2.json`,
  each with the topic in one line: which ones deserve a text is Veljko's to
  say. Admin → Šta ljudi traže shows what real visitors miss.

## The smallest set to open with

Section 1, the reading of the nine pages you want on the first day, and the
Liro prices. Everything else can arrive after the opening: a figure that is
not confirmed says so, and what is empty is not shown.
