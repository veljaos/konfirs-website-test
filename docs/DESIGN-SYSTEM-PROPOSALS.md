# Predlozi za Liro Design System

Ovo su vrednosti koje smo dodali **u ovom repozitorijumu**, iznad tokena iz
Liro Design Systema. Ništa od ovoga nije upisano u `liro-design-system`: taj
repozitorijum se iz ovog projekta ne menja.

Spisak postoji da biste, kada odlučite, ove vrednosti preneli u sam design
system, pa da ih koriste i Liro Folio i Liro Bridge, a ne samo sajt.

Gde stoje: `src/styles/tokens.css` (vrednosti, po temi) i
`src/styles/globals.css` (tri pomoćne klase).

## 1. Dubina kartica

Kartica je do sada bila ivica od jednog piksela. Na beloj podlozi to je
linija oko teksta, a na tamnim temama (Liro, Intelligence) linija se gubi.
Predlog je tanak prsten plus mek senka, u tri stanja.

| Token             | Svetla tema                                                         | Tamne teme                                                   |
| ----------------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| `--ring-card`     | `inset 0 0 0 1px rgb(20 20 19 / 0.08)`                              | `inset 0 0 0 1px rgb(255 255 255 / 0.08)`                    |
| `--shadow-rest`   | `0 1px 2px rgb(20 20 19 / 0.04), 0 8px 24px rgb(20 20 19 / 0.05)`   | `0 1px 2px rgb(0 0 0 / 0.4), 0 10px 28px rgb(0 0 0 / 0.45)`  |
| `--shadow-hover`  | `0 2px 4px rgb(20 20 19 / 0.06), 0 14px 32px rgb(20 20 19 / 0.09)`  | `0 2px 4px rgb(0 0 0 / 0.45), 0 16px 36px rgb(0 0 0 / 0.55)` |
| `--ring-raised`   | `inset 0 0 0 1px rgb(20 20 19 / 0.14)`                              | `inset 0 0 0 1px rgb(255 255 255 / 0.16)`                    |
| `--shadow-raised` | `0 4px 10px rgb(20 20 19 / 0.08), 0 24px 56px rgb(20 20 19 / 0.12)` | `0 6px 14px rgb(0 0 0 / 0.5), 0 28px 64px rgb(0 0 0 / 0.6)`  |

Klase koje ih koriste:

- `.depth-rest` - svaka kartica;
- `.depth-hover` - kartica koja je veza ili dugme, menja se na prelaz miša i
  na fokus iznutra (`:focus-within`), pa se isto vidi i sa tastature;
- `.depth-raised` - ono što je istaknuto: preporučeni paket na cenovniku i
  lepljivi sažetak na naplati.

Prsten je `inset`, a ne `border`, zato što ne pomera raspored: kartica sa
prstenom i kartica bez njega su iste veličine, pa dodavanje dubine nikada ne
pomeri tekst za jedan piksel.

## 2. Trajanje i kriva pokreta

Umesto da svaka komponenta piše svoje trajanje, cela aplikacija ima jedno.
U `globals.css`, u `@theme`:

| Token                                  | Vrednost                                              | Čemu služi                    |
| -------------------------------------- | ----------------------------------------------------- | ----------------------------- |
| `--default-transition-duration`        | `var(--duration-touch)`, dakle `150ms`                | Svaki `transition-*` na sajtu |
| `--default-transition-timing-function` | `var(--ease)`, dakle `cubic-bezier(0.2, 0.7, 0.2, 1)` | Isto                          |

Pravilo iza toga je u `docs/UX-RULES.md`: mikrointerakcija traje 150 do 200
ms, sa usporavanjem na kraju. Komponenta kojoj stvarno treba duže i dalje
piše svoje trajanje i ono pobeđuje.

## 3. Tabelarne cifre

Brojevi koji se porede moraju da budu iste širine, inače kolona iznosa
poskakuje dok se menja. Umesto klase koja se pamti na svakoj komponenti, u
`globals.css` stoji jedno pravilo za `table`, `dl`, `output`, `time`, polja
za unos brojeva i sve što nosi `data-numeric`.

Predlog za design system: `font-variant-numeric: tabular-nums` kao
podrazumevano za te elemente, a ne kao klasu koja se dodaje.

## 4. Šta nije predlog

Boje, razmaci, tipografija i poluprečnici ostaju onakvi kakvi dolaze iz
design systema. Ovde nije promenjena nijedna boja: prsten i senke su crna i
bela sa prozirnošću, pa rade na svih pet tema bez nove boje u paleti.
