# Konfirs Akademija: the documents

Everything that draws a Sertifikat or a Potvrda, and the samples that say what
they must look like. `SPEC.md` is the specification; this file is how to run it.

## What is here

| Path                 | What it is                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `SPEC.md`            | the specification: who gets what, numbering, signing, badges                                  |
| `konfirs_documents/` | the drawing code, as Python                                                                   |
| `assets/`            | the wordmark, the lockup, and an obviously fake signature                                     |
| `goldens/`           | what each sample must look like, drawn with the fake signature                                |
| `samples/invoices/`  | the three invoices, as Liro Folio takes them and prints them                                  |
| `private/`           | **never committed**: the real signature, the samples that show it, and the eUprava-signed PDF |

## Running it

The worker needs Python, the packages in `requirements.txt`, the fonts in
`node_modules` (`npm ci`), and Chrome.

```
npm ci
pip install -r requirements.txt
CHROME_PATH=/path/to/chrome AKADEMIJA_DOCUMENTS_API_KEYS=... python konfirs_documents/server.py
```

`POST /render` takes `{kind, lang, data, png}` and answers with the PDF in
base64. `kind` is `certificate` or `confirmation`; `lang` is `sr-Latn`,
`sr-Cyrl` or `en`.

## The goldens

```
CHROME_PATH=/path/to/chrome python konfirs_documents/cli.py goldens   # draw them
CHROME_PATH=/path/to/chrome python konfirs_documents/cli.py check     # compare
```

A golden is a Chrome screenshot at device scale factor 2, drawn by the same
code that draws a real document, with the fake signature from
`assets/potpis-primer.svg`. The real signature is never in this repository, so
a golden can never show it.

**Chrome is pinned**, in `CHROME_VERSION`. Chrome lays text out slightly
differently from one build to the next, which moves every letter by a fraction
of a millimetre: enough to fail a pixel comparison, though not enough to see.
The goldens here were drawn with that build, and the worker's image installs
exactly it.

## The signature

`KONFIRS_SIGNATURE_SVG` is the path to Veljko's traced signature, on the
server only. Without it the documents are drawn with the fake one, which looks
nothing like a signature on purpose: a document that was drawn without the
real thing has to be obvious at a glance, not nearly right.

## What the drawing code may not do

The geometry, colours, fonts and words are Veljko's approved design. The only
thing this package changed when it moved here was the demo data, which came
out of the module globals and into the data object each function takes.
