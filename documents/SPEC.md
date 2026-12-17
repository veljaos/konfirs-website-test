# Konfirs Akademija: documents, numbering, signing and Open Badges

Specification for the coding agent that builds the document side of
**Konfirs Akademija** (`akademija.konfirs.com`, public launch **1 January 2027**).

Everything in this file was designed and approved by Veljko Stanojević (director of
Konfirs d.o.o. Beograd). The approved look of every document is fixed by the golden
samples in `private/samples/` and `public/samples/`. The reference generators in `reference/` produce those samples.
Your job is to make the backend produce the same documents from real data, wire up
numbering, signing, verification, invoicing and Open Badges, and prove it with tests.

## 0. How to work

- Carry out every step you can without asking. Decide for yourself and report what you
  decided and why, at the end of a block of work, not after every step.
- Stop and ask Veljko only when: his eyes are the instrument (what a window or dialog
  showed), his hands are needed (eUprava signing, a GitHub or DNS setting, a key
  ceremony), something cannot be undone and could go either way, or the decision is his
  (product, money, scope, what is promised to users). Section 13 lists the open
  questions that are already known to be his.
- Code, identifiers, commit messages and docs are in English. Everything the documents
  and emails say is in the language of the document, word for word as given here or in
  `reference/texts.py`.
- In Serbian texts addressed to a reader, the formal forms are capitalized: Vi, Vam, Vaš.
- Never use em dashes or en dashes in reader-facing text (documents, emails, pages).
  Use commas, periods or a middle dot (·).

## 1. Who gets what

| Document                                                                                                                                                                                                                                                                    | Who                                     | Format                                         | Produced by                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------- | ----------------------------------------- |
| Predračun (proforma)                                                                                                                                                                                                                                                        | legal entities and preduzetnici (B2B)   | PDF, sr-Latn                                   | liro-folio `invoice.proforma`             |
| Avansna faktura (advance invoice)                                                                                                                                                                                                                                           | B2B buyers **not** registered in SEF    | PDF, sr-Latn                                   | liro-folio `invoice.advance`              |
| Konačna faktura (final invoice)                                                                                                                                                                                                                                             | B2B buyers **not** registered in SEF    | PDF, sr-Latn                                   | liro-folio `invoice.final`                |
| Advance and final invoice                                                                                                                                                                                                                                                   | B2B buyers registered in SEF            | UBL e-invoice                                  | SEF API (no PDF from us)                  |
| Fiscal receipt                                                                                                                                                                                                                                                              | natural persons                         | fiscal system                                  | **out of scope here**, handled separately |
| Payment success                                                                                                                                                                                                                                                             | everyone                                | **email only**, no document                    | backend mailer                            |
| Sertifikat (certificate)                                                                                                                                                                                                                                                    | every attendee who completed a training | PDF, A4 landscape, signed, plus Open Badge 3.0 | reference/cert_konfirs.py                 |
| **Note, round 6**: every document the Akademija issues waits in "Za potpis". There is no longer a way to release one unsigned, and the Open Badge becomes downloadable when the signed Sertifikat is released. The badge travels inside the Sertifikat as an embedded file. |                                         |                                                |
| Potvrda o završenoj obuci (confirmation of completed training)                                                                                                                                                                                                              | on request, from "Moje obuke"           | PDF, sr-Latn, signed                           | liro-folio `statement.certificate`        |

There is no printed edition of anything. There is no "potvrda o realizovanom plaćanju"
document; payment is confirmed by email only (section 10).

## 2. Flows

### 2.1 B2B buyer (legal entity or preduzetnik)

1. Buyer registers attendees and enters company data: name, address, PIB, MB, email.
   Validate PIB (9 digits, ISO 7064 MOD 11-10 check digit) and MB (8 digits, MOD 11
   check digit) before saving.
2. Backend checks whether the PIB is registered in SEF (sistem elektronskih faktura,
   public API of efaktura.mfin.gov.rs). Store the answer with the date it was checked.
   Check again when the advance is received; the answer at that moment decides the branch.
3. Backend issues the **predračun** (`KA-P-YYYY-NNNNNN`) and emails it.
4. Payment arrives by bank transfer with model 97 and the reference from the predračun
   (section 6.3). The backend matches the incoming payment to the predračun (bank statement
   import; you choose the mechanism and report it).
5. On a full match:
   - not in SEF: issue the **avansna faktura** (`KA-A-YYYY-NNNNNN`), dated the day the
     payment was received, and attach it to the payment success email;
   - in SEF: create the advance invoice in SEF through the API; the email says it will
     arrive through SEF.
   - Send the payment success email (section 10) in both cases.
   - A partial or excess payment is not matched automatically. It goes to an admin queue.
6. After the training the admin marks who attended.
7. On the training day (the date of supply):
   - not in SEF: issue the **konačna faktura** (`KA-F-YYYY-NNNNNN`), which deducts the
     advance (amount to pay 0,00 RSD when fully prepaid), and email it;
   - in SEF: create the final invoice in SEF referencing the advance invoice.
8. For each attendee who completed: generate the certificate and the confirmation, put
   them in the signing queue (section 7), and after signing email them to the attendee
   and publish them on the verification page.

### 2.2 Natural person

1. Registers and pays online (card or IPS). The fiscal receipt is issued by the separate
   fiscal integration; this spec only needs a hook where that integration plugs in.
2. Payment success email (section 10).
3. After the training: certificate and confirmation as in 2.1 step 8.

## 3. Languages

The certificate and the confirmation exist in three versions: `sr-Latn` (approved
original), `sr-Cyrl` and `en`. Invoices are `sr-Latn` only.

- One certificate (or confirmation) has **one number** for all its language versions.
  Each language version is its own PDF with its own SHA-256 fingerprint. The attendee
  picks the language at enrollment (default `sr-Latn`) and can download the others from
  the verification page.
- The company name is **always** `Konfirs d.o.o. Beograd`, in Latin, in every
  language, because that is the registered name.
- The brand name in running text is `Konfirs Akademija` in Latin, in every Serbian
  version. Only the lockup under the wordmark changes per language: `AKADEMIJA`,
  `АКАДЕМИЈА`, `ACADEMY`. The wordmark `KONFIRS` is a logo and never changes.
- Document numbers, hashes and URLs stay Latin in every version.
- Every text string per language is in `reference/texts.py`. Take them from there.
- Set the HTML `lang` attribute to `sr-Latn`, `sr-Cyrl` or `en`. With `sr-Cyrl` the fonts
  switch to the Serbian forms of б, г, д, п, т (OpenType `locl`). Without it Cyrillic
  renders with Russian forms, which is wrong.

### 3.1 Data that changes with the language

- **Attendee name.** Store it as entered (Latin). For `sr-Cyrl` transliterate it by the
  Serbian rules (lj → љ, nj → њ, dž → џ, đ → ђ and so on), and keep an optional manual
  override `nameCyrl` for names that do not transliterate cleanly (foreign names). The
  `en` version prints the Latin name unchanged.
- **Grammatical gender.** Serbian verbs agree with the attendee: `uspešno je završila
obuku` and `uspešno je završio obuku` (Cyrillic: `завршила`, `завршио`). Store
  `grammaticalGender: "f" | "m"` per attendee and ask for it at enrollment. English has
  no agreement.
- **Course title.** Store `title.sr` and `title.en` per course. `sr-Cyrl` is
  transliterated from `title.sr`, with an optional override.
- **Dates.** sr-Latn: `10. decembra 2026. godine` (genitive month) in sentences and
  `Beograd, 10. decembar 2026.` (nominative) in the issued line; tables use `10.12.2026.`.
  sr-Cyrl: the same, transliterated. en: `10 December 2026`.
- **Duration.** Serbian plural of čas: 1, 21, 31… `čas`; 2–4, 22–24… `časa`; 0, 5–20,
  25–30… `časova` (the exception for 11–14 makes them `časova`). en: `1 hour`, `3 hours`.

## 4. The documents

### 4.1 Rendering pipeline (certificate and confirmation)

The reference generators build HTML with an inline SVG ground and render it with headless
Chrome (Playwright, `page.pdf`) to a vector PDF. Keep the output vector: the microtext and
guilloche must not be rasterized.

**Recommendation:** run the reference generators as a rendering worker (Python 3 +
Playwright + Chrome) behind a small job interface, instead of porting them to another
language. A port drifts from the approved design. If you port anyway, the port must match
the golden PNGs (section 12).

The reference code resolves its paths relative to the package (with `KONFIRS_SIGNATURE_SVG`,
`CHROME_PATH` and `LIRO_FOLIO_DIR` from the environment) but still keeps demo data in module
globals. Turn that into: one function per document that
takes a data object, and a CLI for tests. Do not change geometry, colors, fonts or text.

Fonts are self-hosted (Fontsource packages, all SIL OFL). Never load fonts from a CDN at
render time. Wait for `document.fonts.ready` before printing.

| Document     | Language    | Text font                                               | Mono font          |
| ------------ | ----------- | ------------------------------------------------------- | ------------------ |
| Certificate  | sr-Latn, en | Space Grotesk 300 to 600                                | Space Mono 400     |
| Certificate  | sr-Cyrl     | Commissioner 300 to 600 (Space Grotesk has no Cyrillic) | JetBrains Mono 400 |
| Confirmation | all         | Noto Sans 400 to 700                                    | Noto Sans Mono 400 |

### 4.2 Certificate (Sertifikat), design "Spektar", violet

A4 landscape, 297 × 210 mm. Golden samples: `private/samples/certificate/`.

- Colors: ink violet `#4b2a9e` (guilloche, course title, lockup, microtext), text
  `#0e1116`, grey labels `#6b7280`, hand signature `#1f2f7a` at opacity 0.93.
- Brand: the Konfirs **wordmark only** (`assets/konfirs-natpis-crna.svg`), with the
  language's AKADEMIJA word under it, spread to exactly the wordmark's width. Rule from
  the brand: the wordmark and the Konfirs symbol never appear together.
- Content top to bottom on the left: title (`Sertifikat`), subtitle (`o završenoj
obuci`), lead label, attendee name, completion line, course title (violet), detail
  line, data panel (issued place and date, SHA-256 fingerprint in two lines of 32 hex
  characters), signature line with the hand signature crossing the line and the name,
  then the name and role `direktor`.
- On the right: the hash-seeded guilloche ribbon, the rosette with the year, the number
  box, and the QR tile **without a caption**.
- Security elements, all computed from the document's own data (the SHA-256 seeds
  every pattern, so no two certificates share a ground):
  guilloche ribbon and rosette, microtext lines and rings (number, name, course, hash),
  latent elements, the full fingerprint, the QR to the verification page.
- Hand signature: `assets/potpis.svg`, a vector trace of Veljko's signature. Centered on
  the 50 mm signature line, main stroke about 3 mm above the line, rotated 5°, shifted
  6 mm left (see `signature()` in `reference/cert_konfirs.py`). It is decoration over the
  invisible qualified e-signature, not the legal signature.

### 4.3 Confirmation of completed training (Potvrda o završenoj obuci) — WITHDRAWN

**Withdrawn in round 6, by Veljko's decision. Nothing in this section is built any more.**

Why: a training gives one document, and that is the Sertifikat. The designed Potvrda was
a second document saying the same thing in a different frame, issued to everybody whether
they needed it or not, and nobody asked for either half of that.

What replaced it: a Potvrda is now the plain business document a bank or an employer asks
for. It is made on request, from "Moje obuke", and it is drawn by **Liro Folio** as
`statement.certificate`, "a certificate of a fact the issuer knows". It is `sr-Latn` only,
it carries the same kind of HMAC number as the Sertifikat (docType `P`) and a QR to
`/provera/<number>` unless Veljko turns those off in the admin, and it goes through the
same signing queue and the same validation. The builder is
`src/lib/academy/documents/potvrda.ts`; its golden is Liro Folio's.

The drawing code (`confirmation.py`), its wording and its four goldens were removed.

The design that was here, kept for the record:

A4 portrait, 210 × 297 mm. Golden samples: `private/samples/confirmation/`. It must look like an
official document, not like a second certificate.

- Guilloche frame inset 9.5 mm (12 lines, frequencies seeded by the document hash), a
  hairline rectangle at 12.6 mm, square corner blocks (5.2 mm, filled 2.8 mm center).
- Centered lockup (wordmark + AKADEMIJA), centered firm header (name, address, PIB, MB).
- Number and date block on the left.
- Title `POTVRDA`, 19 pt, weight 500, letter spacing 0.62 em (0.4 em when the title is
  longer than 8 characters, as in English `CONFIRMATION`); subtitle `O ZAVRŠENOJ OBUCI`
  8.4 pt, **black**, letter spacing 0.32 em.
- Justified paragraph, a two-column table (Podatak, Opis), then the topics list. More
  than 5 topics switch the list to two columns (`private/samples/confirmation/sr-Latn-10-topics`).
- Bottom: place and date with an 18 mm QR and the note on the left, the signature block
  on the right (signature over role and name), footer and hash line at the bottom.
- The bottom block flows after the content. Test that 1 to 10 topics never overlap the
  footer.
- The note under the QR says only that the document is signed with a qualified
  electronic signature and a qualified time stamp. No URL, no "check here" text.

### 4.4 What changes per document and what does not

Per document: attendee, gender, course, dates, duration, place, lecturer, topics, number,
hash, QR. Fixed: everything else. The firm header, role (`direktor`), signer name and
signature asset are constants; keep them in configuration, not in templates.

## 5. Document fingerprint

Each certificate and confirmation prints a SHA-256 fingerprint and seeds its patterns from
it. The reference computes it from a `|`-joined string. For production, compute it over
the **canonical JSON** (RFC 8785, JCS) of the document's printed data:

```json
{
  "type": "certificate",
  "lang": "sr-Latn",
  "number": "KA-C86A-K842-06FX-4VTR",
  "name": "Jelena Marković",
  "course": "Čitanje bilansa za vlasnike",
  "completedOn": "2026-12-10",
  "durationHours": 3,
  "place": "Beograd",
  "issuedOn": "2026-12-10"
}
```

Store the canonical JSON and the hash with the document. The verification page shows the
hash, so anyone can compare it with the paper copy.

## 6. Numbers

### 6.1 Certificate and confirmation numbers (not guessable)

Reference: `reference/idgen.py`.

```
ID = "KA-" + groups of 4 of ( Crockford Base32 of the first 75 bits of
     HMAC-SHA256(key, "|".join(fields)) + one Luhn mod 32 check character )
e.g. KA-C86A-K842-06FX-4VTR
```

- Fields: `[docType, enrollmentId, attendeeName, courseId, completedOn]`, with docType
  `S` for the certificate and `P` for the confirmation. The reference uses the name
  instead of an enrollment id; production must include the enrollment UUID so two people
  with the same name on the same course and day get different numbers.
- The key is a 32-byte secret that lives **only on the server** (secret store or env),
  never in the repo, never in logs. The demo key `demo-key-not-for-production` is for
  tests only.
- Store every issued number. Verification is a database lookup. The HMAC makes numbers
  impossible to guess or enumerate. `is_well_formed()` rejects typos before the database
  is asked.
- On collision (practically impossible) refuse to issue and alert. Never silently append.

### 6.2 Invoice numbers (sequential)

Invoices need sequential numbers by law, so they do not use the HMAC scheme.

| Series          | Format             | Example            |
| --------------- | ------------------ | ------------------ |
| Predračun       | `KA-P-YYYY-NNNNNN` | `KA-P-2026-000001` |
| Avansna faktura | `KA-A-YYYY-NNNNNN` | `KA-A-2026-000001` |
| Konačna faktura | `KA-F-YYYY-NNNNNN` | `KA-F-2026-000001` |

Gapless per series per calendar year, allocated inside the same database transaction that
creates the document. An issued number is never reused or deleted. Cancellation happens
by a new document, not by editing.

### 6.3 Payment reference (model 97)

Every predračun carries model 97 and a reference built from its number:
`YYYY` + `NNNNNN` → for example `2026000001`. The control digits come in front:
`98 − (int(digits + "00") mod 97)`. For `2026000001` the reference is `16 2026000001`, and
the IPS QR field is `RO:97162026000001`. `mod97()` in `reference/finance.py` does it. The
bank statement importer matches payments on this reference first, and on amount and payer
PIB second.

## 7. Signing

Decisions already made:

- Veljko signs every certificate and confirmation **manually** with his qualified
  electronic signature in the **eUprava cloud** (the "EID RS Sign" remote qualified
  certificate). It is free. No Liro Bridge here, no paid Pošta CA time stamps, no e-seal.
- The e-signature is **invisible**. The visible element is the vector hand signature
  that is already in the design.
- eUprava produces **PAdES B-LTA**: a CAdES detached signature with a signature time
  stamp, a DSS with OCSP and CRL, and a document time stamp (RS-GOV TSA-2). See the
  signed sample `private/samples/signed/eUprava-signed-sample.pdf`, which is an older design but
  signed by the real process.

### 7.1 Signing queue

1. Generated documents go to `pending_signature` with their unsigned PDF stored.
2. The admin page "Za potpis" lists them and downloads them as one ZIP, with file names
   containing the number: `Sertifikat KA-C86A-K842-06FX-4VTR sr-Latn.pdf`.
3. Veljko signs each file on eUprava and uploads the signed files back (multi-file upload).
4. For every uploaded file the backend:
   - finds its record by the number in the file name, then confirms it from the PDF text;
   - validates the signature: integrity, chain to the Serbian qualified CA, PAdES level
     B-LTA, the signing certificate is Veljko's (match the subject serial number, which
     is configuration, on the sample it is `CA:RS-6911742366539001`), and the time stamp;
   - checks the content: **eUprava rewrites the original revision**, so the signed file
     is not a byte-for-byte extension of the unsigned one. Compare extracted text of the
     page (and optionally a rasterized page at 100 dpi with a small tolerance) with the
     unsigned original. Never compare a byte prefix;
   - on success stores the signed PDF, marks `signed`, emails it to the attendee and
     publishes it on the verification page; on failure leaves it in the queue with the
     reason.
5. Use a maintained validator: EU DSS (Java) or pyHanko (Python). Keep the validator's
   report with the document.

## 8. Verification page

`https://akademija.konfirs.com/provera/{number}` is the URL in every QR.

- Shows: document type, number, attendee name, course, completion date, issue date,
  status (valid, revoked), SHA-256 fingerprint, the signed PDFs in every language that
  exists, and for certificates the Open Badge (download JSON, "Dodaj na LinkedIn").
- `/provera` without a number: a form for the number, plus a drop zone where anyone can
  upload a PDF and get the signature validation result and the matching record.
- Unknown or malformed number: one neutral "not found" answer. Do not reveal whether a
  well-formed number exists in another state. Rate limit the endpoint.
- The page is in the visitor's language (sr-Latn default, sr-Cyrl, en).

## 9. Open Badges 3.0

Required for 1 January 2027. Every certificate is also issued as an **Open Badges 3.0**
credential, which is a W3C Verifiable Credential. OB 3.0 accepts the VC Data Model 2.0, so
use 2.0 (`validFrom`, the `credentials/v2` context).

- Issuer: `did:web:akademija.konfirs.com`, with the DID document at
  `https://akademija.konfirs.com/.well-known/did.json` and an Ed25519 verification method.
  The private key lives only in the server's secret store. Document the key rotation.
- Proof: Data Integrity, cryptosuite `eddsa-rdfc-2022`.
- Recipient: the name in clear and the email hashed with a salt (an `IdentityObject`
  each).
- Revocation: `BitstringStatusListEntry`, status list credential hosted at
  `https://akademija.konfirs.com/status/{list}` and signed by the same issuer.
  Revoking a certificate on the admin page flips its bit and changes the verification
  page status.
- The credential `id` is the verification URL. `achievement.id` is stable per course.
- Validate every generated credential in CI against the 1EdTech JSON schema, and validate
  the example credential with the 1EdTech conformance validator before launch. Check the
  current 1EdTech context version: the newest one at the time of writing is 3.0.3.
- Delivery: download as `.json` from the verification page and an "Add to LinkedIn"
  button (LinkedIn "add certification" URL with name, organization, issue date, URL and
  number).
- Also embed the credential JSON in the certificate PDF as an attachment **before** it is
  signed, so the signature covers it. Test that the eUprava rewrite keeps the
  attachment. If it does not, drop the embedding and report it; the download is enough.
- Badge image: not designed yet (section 13). Until then use a square crop of the
  certificate rosette.

Shape of the credential (values from the sample certificate):

```json
{
  "@context": [
    "https://www.w3.org/ns/credentials/v2",
    "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json"
  ],
  "id": "https://akademija.konfirs.com/provera/KA-C86A-K842-06FX-4VTR",
  "type": ["VerifiableCredential", "OpenBadgeCredential"],
  "name": "Čitanje bilansa za vlasnike",
  "issuer": {
    "id": "did:web:akademija.konfirs.com",
    "type": ["Profile"],
    "name": "Konfirs Akademija",
    "url": "https://akademija.konfirs.com",
    "email": "office@konfirs.com"
  },
  "validFrom": "2026-12-10T00:00:00Z",
  "credentialSubject": {
    "type": ["AchievementSubject"],
    "identifier": [
      {
        "type": "IdentityObject",
        "identityType": "name",
        "hashed": false,
        "identityHash": "Jelena Marković"
      },
      {
        "type": "IdentityObject",
        "identityType": "emailAddress",
        "hashed": true,
        "identityHash": "sha256$<hex of sha256(email + salt)>",
        "salt": "<random>"
      }
    ],
    "achievement": {
      "id": "https://akademija.konfirs.com/obuke/citanje-bilansa-za-vlasnike",
      "type": ["Achievement"],
      "achievementType": "Course",
      "name": "Čitanje bilansa za vlasnike",
      "description": "Obuka Konfirs Akademije u trajanju od 3 časa.",
      "criteria": { "narrative": "Polaznik je prisustvovao celoj obuci." },
      "image": {
        "id": "https://akademija.konfirs.com/bedzevi/citanje-bilansa-za-vlasnike.png",
        "type": "Image"
      }
    }
  },
  "credentialStatus": {
    "id": "https://akademija.konfirs.com/status/1#94567",
    "type": "BitstringStatusListEntry",
    "statusPurpose": "revocation",
    "statusListIndex": "94567",
    "statusListCredential": "https://akademija.konfirs.com/status/1"
  },
  "proof": { "type": "DataIntegrityProof", "cryptosuite": "eddsa-rdfc-2022", "...": "..." }
}
```

Treat the JSON above as a shape to start from. The 1EdTech schema and validator have the
last word on every field.

## 10. Payment success email

No document, only an email, sent once when the payment is matched in full. From the
Akademija's address, in the buyer's language (sr-Latn default). Draft, to be wired to
real data:

```
Naslov: Uplata je primljena · {kurs}

Poštovani,

Vaša uplata u iznosu od {iznos} za obuku „{kurs}“ je uspešno primljena.

Obuka: {kurs}
Datum i vreme: {datum}, od {vreme}
Mesto: {mesto}
Polaznici: {polaznici}
Broj predračuna: {broj predračuna}                      (B2B only)

{B2B, not in SEF:}  U prilogu Vam šaljemo avansnu fakturu {broj}.
{B2B, in SEF:}      Avansnu fakturu ćete primiti kroz sistem elektronskih faktura (SEF).
{natural person:}   {line from the fiscal integration}

Radujemo se što ćemo Vas videti na obuci.

Konfirs Akademija
akademija.konfirs.com · office@konfirs.com
```

Send it through the transactional mail provider the backend already uses. Log delivery,
retry on failure, never send it twice for the same payment.

## 11. Invoices with liro-folio

Repository `veljaos/liro-folio` (TypeScript engine, Typst templates). Golden inputs and
outputs: `public/samples/invoices/*.json` and `*.pdf`, built by `reference/finance.py`.

- Render with the library or the CLI:
  `node packages/cli/dist/main.js render <document.json> --out <document.pdf>`.
- **The engine computes nothing and formats nothing.** Every figure is sent as the
  printed string (`28.800,00`). The backend computes in integer para (1/100 RSD) and
  formats with `.` thousands and `,` decimals. Negative amounts use the minus sign `−`
  (U+2212), not a hyphen.
- VAT: general rate 20%. Advance: base and VAT computed out of the received gross amount
  (gross × 20/120 for VAT). Final invoice: full base and VAT, then the deduction of the
  advance base and VAT, then the payable amount (0,00 RSD when fully prepaid).
- Logo: `assets/logo-akademija.svg` (wordmark + AKADEMIJA, outlines only, no text
  element, so it renders the same everywhere).
- Footer: `Konfirs d.o.o. Beograd · Konfirs Akademija · MB: 22026429 · PIB: 114457216 ·
office@konfirs.com`.
- Seller block: name, address, PIB, MB, the Akademija's current account, email.
  **The account in the samples, `340-0000011112222-30`, is a placeholder.** The real one
  comes from configuration (section 13).
- Predračun: second page with the NBS IPS QR (`K:PR|V:01|C:1|R:<18 digits>|N:Konfirs
d.o.o. Beograd|I:RSD<amount>|SF:221|S:Predracun <number>|RO:97<reference>`). The
  engine validates the IPS payload against the NBS annex and names the wrong field.
- Avansna faktura: second page `kind: "received"` with "Avans primljen" and the payment
  history.
- Konačna faktura: rows include the advance invoice number and date and the proforma;
  second page `kind: "received"` with "Plaćeno".
- Notes are the exact sentences in the sample JSON. Keep them word for word.
- Labels of totals use a comma, not a dash: `Ukupan PDV, stopa 20%`.
- liro-folio has a local, uncommitted branch `security-ground` from an earlier experiment.
  These documents do not need it. Do not depend on it.

## 12. Acceptance

A block is done when all of this passes in CI:

1. **Golden render:** each reference document rendered from its sample data matches the
   golden PNG (per-pixel difference under 0.5%, rendered by the same pipeline as the goldens). Cover 3
   certificates (3 languages), 4 confirmations (3 languages and 10 topics), 3 invoices.
2. **Vector check:** certificate and confirmation PDFs contain no raster image except the
   QR (if the QR is raster at all). Fonts are embedded.
3. **Serbian Cyrillic forms:** the sr-Cyrl PDFs use the Serbian `locl` glyphs (render "б" and
   compare with a reference crop).
4. **Numbers:** `idgen` unit tests (well formed, typo rejected, deterministic per key,
   different per enrollment); invoice series gapless under concurrent creation.
5. **Model 97:** `mod97("2026000001") == "162026000001"` and the IPS payload passes
   liro-folio's validator.
6. **Money:** property test that advance plus final always reconciles to the gross amount
   and that the formatting round-trips.
7. **Signing:** the uploaded signed sample validates as PAdES B-LTA with the expected
   signer; a modified copy fails; content comparison passes for the sample against its
   unsigned twin.
8. **Open Badges:** generated credential passes the 1EdTech JSON schema, signature
   verifies, and revocation flips the status on the status list and the verification
   page.
9. **Flows:** end-to-end tests for B2B not in SEF, B2B in SEF (SEF API mocked), natural
   person (fiscal hook mocked): right documents, right emails, nothing sent twice.
10. **Texts:** no em dash or en dash in any template, email or page string (lint rule).

## 13. Open questions for Veljko

All six are answered in `AGENT-ROUND-5.md` §7.

Do not guess these; ask when you reach them, and build everything else meanwhile.

1. The Akademija's real current account (for the seller block, the IPS QR and model 97).
2. The sender address for Akademija emails (office@konfirs.com or a separate one).
3. The badge image for Open Badges (one design for all courses, or one per course).
4. The Konfirs LinkedIn organization ID for the "Add to LinkedIn" button.
5. Confirm that every completed attendee gets both the certificate and the confirmation.
6. How the bank statements reach the backend (bank API, uploaded statement file, or the
   accounting system).

## 14. Package contents

The package is split in two. Everything under `public/` may be committed. Nothing under `private/` may ever be committed, to any repository, or put in a public bucket or a client bundle.

```
public/
  SPEC.md                    this file
  reference/
    gen.py                   shared drawing helpers (guilloche, rosette, microtext, QR, page)
    cert_konfirs.py          certificate generator (Spektar, violet)
    potvrda_konfirs.py       confirmation generator
    texts.py                 every printed string, per language
    idgen.py                 certificate and confirmation numbers
    render.py                HTML to PDF and PNG with headless Chrome (CHROME_PATH)
    finance.py               builds the liro-folio JSON for the three invoices (LIRO_FOLIO_DIR)
    lockup.py                builds assets/logo-akademija.svg from the wordmark
    package.json             Fontsource font packages used by the generators
  assets/
    konfirs-natpis-crna.svg  wordmark, black
    konfirs-natpis-bela.svg  wordmark, white
    logo-akademija.svg       wordmark with AKADEMIJA, for liro-folio
  samples/invoices/          predracun, avansna-faktura, konacna-faktura: JSON and PDF
private/
  assets/potpis.svg          Veljko's hand signature, vector (KONFIRS_SIGNATURE_SVG)
  samples/certificate/       sr-Latn, sr-Cyrl, en: PDF and PNG (show the signature)
  samples/confirmation/      sr-Latn, sr-Cyrl, en, sr-Latn-10-topics: PDF and PNG
  samples/signed/            eUprava-signed sample (PAdES B-LTA); the certificate in it
                             carries Veljko's personal identification number
```

The generators take the signature from `KONFIRS_SIGNATURE_SVG`, and by default from `private/assets/potpis.svg` next to `public/`. For CI, render goldens with a clearly fake signature and commit only those.

---

## 15. Added while this was built

Six things the review asked to be written down here, and what was done about
each.

### 15.1 Trust roots

A signature that is intact but not trusted is refused, and "trusted" is part
of the acceptance in §12.7. The roots are in `documents/trust/`, with where
each came from and its fingerprint in `trust/README.md`:

- **EID RS CA Root**, from the Office for IT and eGovernment's own certificate
  page, for the signer's chain;
- **Pošta Srbije CA Root**, from Pošta's repository, for the `RS-GOV TSA-2`
  time stamp.

The issuing CA `EID RS Sign` is kept beside them, because the chain inside the
sample did not carry it and a document that cannot be chained is refused.
pyHanko reads the eUprava sample as `INTACT:TRUSTED`, with its time stamp
trusted and the LTA updates in place.

### 15.2 Privacy: what may never be committed

This repository is public.

- `assets/potpis.svg`, Veljko's signature, lives on the server only and is
  found through `KONFIRS_SIGNATURE_SVG`. The repository carries
  `assets/potpis-primer.svg`, which is a squiggle and looks like nothing
  anybody signed.
- The golden samples here are drawn with that fake signature, so a golden can
  never show the real one.
- The eUprava-signed sample is read from `KONFIRS_EUPRAVA_SAMPLE_PDF`; the
  tests that need it are skipped, with a notice, when it is not there.
- `.gitignore` carries `/documents/private/`, `**/potpis.svg` and
  `**/eUprava-signed-sample.pdf`, and the history was checked: none of them was
  ever committed.

### 15.3 The predračun note

Taken as it arrived in the package: the note no longer promises a document
that does not exist, and the invoice builders print it word for word.

### 15.4 How the goldens are compared

A golden is a Chrome screenshot at `device_scale_factor=2`, drawn by the same
code that draws a real document. **Chrome is pinned** in
`documents/CHROME_VERSION`, because a browser is free to lay text out
differently between builds.

Three things had to be put right before two machines agreed, and they are
worth keeping written down, because each of them failed quietly.

1. **The fonts were not being used.** The pages asked for the self-hosted
   fonts with a path that pointed one folder away from where `npm ci` puts
   them, so Chrome fell back to whatever the machine had and the documents
   were drawn in the wrong typefaces. Nothing said so: the page rendered.
   The stylesheet links are now absolute file URLs worked out from where the
   fonts really are (`gen.node_modules()`), which also fails loudly when they
   are not installed. With this alone, the certificates match the samples in
   the package to **0.301%**, and that remainder is the signature: theirs is
   real, ours is the squiggle.
2. **Hinting is the machine's decision, not ours.** Left alone, Chrome asks
   the operating system how to hint text and whether to use subpixel
   antialiasing, and Debian and Ubuntu answer differently. Four launch flags
   take that decision away: `--font-render-hinting=none`,
   `--disable-font-subpixel-positioning`, `--disable-lcd-text` and
   `--force-color-profile=srgb`. They change the screenshot only, because the
   PDF is vector and carries no hinting.
3. **The Potvrda asked for screen text.** The Sertifikat's page sets
   `text-rendering: geometricPrecision`; the Potvrda's page did not, so its
   letters were placed on whole pixels and the two machines disagreed by about
   one per cent. It does now, and both documents are set the same way.

The acceptance in §12 also asks for two things the pixels cannot show, and
both are their own command:

- `cli.py vectors` opens every golden PDF and refuses a raster page or a font
  that is not embedded in the file;
- `cli.py serbian` draws б г д п т once as Serbian and once as Russian and
  refuses a render in which they come out the same, which is what happened
  while the fonts were not loading.

### 15.5 The SEF key

`SEF_API_KEY` is Veljko's. Until it is set, SEF is not asked: the check
answers "not asked" rather than false, the advance invoice is drawn as a PDF,
and the admin says the SEF branch is unavailable. Nothing is ever recorded as
sent to SEF when it was not.

### 15.6 The 300.000 RSD limit

Above it there is no IPS QR: the payment details stay on the page and the
second page carries no code. `qrAllowed()` decides it, and a test holds the
boundary.
