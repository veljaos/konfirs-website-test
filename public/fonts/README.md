# Fonts

Three families, all under the SIL Open Font License 1.1 (`OFL.txt`), served
from this origin. Nothing is fetched from Google at build time or at run
time.

| Family | Files | Copyright |
| --- | --- | --- |
| Outfit | `outfit-variable.woff2` | Copyright 2021 The Outfit Project Authors (https://github.com/Outfitio/Outfit-Fonts) |
| Onest | `onest-{latin,latin-ext,cyrillic,cyrillic-ext}.woff2` | Copyright 2021 The Onest Project Authors (https://github.com/simpals/onest) |
| Space Grotesk | `space-grotesk-{latin,latin-ext}.woff2` | Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk) |

Outfit is the brand font and carries every Latin page. It has no Cyrillic
letters at all, and the sites are read in both scripts, so Onest carries the
Cyrillic: it is a geometric grotesque of the same build, and the browser
reaches it per character, wherever Outfit has no glyph. Space Grotesk sets
the headings on the Liro site only, and has no Cyrillic either, so Cyrillic
headings there are set in Onest as well.

`outfit-variable.woff2` is the file from the design system, converted from
TTF to WOFF2 and otherwise untouched. The others are the variable WOFF2
subsets Google Fonts serves, downloaded once and committed here.
