# Logos

The files from the Konfirs Brand Kit and the Liro logo package, as delivered,
with one change: the flattened outlines of the two Konfirs marks were
simplified below a hundredth of a pixel at the size they are ever shown
(Ramer-Douglas-Peucker, tolerance 0.05 of a viewBox unit on a 483-unit
wordmark). Nothing was redrawn, recoloured in parts, outlined or combined.
The wordmark went from 55 kB to 4.6 kB that way, which matters because it is
in the header of every page of five sites. A rendered difference of the two
files shows only anti-aliasing.

| File | Use |
| --- | --- |
| `konfirs-wordmark-black.svg` | The wordmark on a light ground. At least 90 px wide. |
| `konfirs-wordmark-white.svg` | The wordmark on a dark ground. |
| `konfirs-symbol-black.svg` | The symbol alone: favicons, avatars, square spaces. At least 24 px. |
| `konfirs-symbol-white.svg` | The symbol alone, on a dark ground. |
| `liro-wordmark-blue.svg` | The Liro wordmark, followed by "Business Apps" in Space Grotesk 500. |
| `liro-wordmark-white.svg` | The same, on a dark ground. |
| `liro-icon.svg` | The Liro app icon. Icon use only. |

The wordmark and the symbol are never shown together.

## Liro Bridge

From the Liro Bridge repository (`assets/signature-logo.js`,
`internal/ui/assets/icon.ico`), unchanged.

| File | Use |
| --- | --- |
| `liro-bridge/liro-bridge-znak-256.png` | The mark alone: a turquoise node graph on transparency. |
| `liro-bridge/liro-bridge-ikonica-256.png` | The app icon: the mark in white on a turquoise rounded square. Shown at 44 px beside the name. |
| `liro-bridge/liro-bridge-ikonica.ico` | The same icon for Windows. |

The turquoise is `#038387`, Liro Bridge's own colour. It is never recoloured
to the Liro accent.

Liro Folio has no logo. Its name is written as text, and nothing is drawn in
its place.
