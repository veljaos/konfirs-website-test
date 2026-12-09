# Akademija document engine

Typst, behind a small HTTP service, used for the two Akademija completion
documents: **Potvrda** (PDF/A-2b) and **Sertifikat** (PDF).

Everything else the platform generates is drawn by Liro Folio. These two are
not, deliberately: they are typographic documents whose design changes on
their own schedule, they must be vector and print-exact, and the signing flow
around them is Akademija's.

## Interface

```
GET  /health  -> { ok, typst }
POST /render  -> application/pdf
```

The body of a render:

```json
{
  "source": "the Typst template",
  "inputs": { "data": "{\"name\":\"...\"}" },
  "files": { "qr.svg": "<base64>" },
  "standard": "a-2b"
}
```

`inputs` arrive in the template as `sys.inputs`; `files` are written beside
`main.typ` so `image("qr.svg")` and `read(...)` find them. `standard` is
passed to `typst compile --pdf-standard`.

It takes `X-API-KEY` when `TYPST_API_KEYS` is set, listens on the internal
network only, and no port is published.

## Fonts

`fonts/` holds Outfit (OFL, see `fonts/OFL.txt`), which is the platform's
typeface. A template may use any of these and nothing else: a font that is
not in the image is not in the document.
