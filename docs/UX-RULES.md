# UX rules

This is a standing document. Every screen on every Konfirs site follows it,
together with the existing project rules, which win where the two differ.
Those rules are:
- no phone numbers, and no text about phones;
- Serbian reader text with capitalised Vi/Vam/Vaš and no em or en dashes;
- no staff photos;
- the Liro Design System tokens;
- the admin is in Serbian.

Where a rule can be checked by a machine, there is a test for it (see
"Checks" at the end).

## Principles

- **Jakob's law.** People spend most of their time on other sites, so use
  the patterns they know for navigation, search, sign-in, checkout and the
  account. Creativity goes into brand and content, not into structure.
- **Hick's law.** Fewer choices mean faster decisions.
  - Main navigation has 5 to 7 items.
  - In any set of plans or packages, exactly one is marked as recommended.
- **Fitts's law.**
  - The primary action is large, high-contrast, and near the hand or
    cursor.
  - Destructive actions (delete account, cancel subscription) are smaller,
    lighter in weight, and placed away from the primary action.
- **Miller's law and chunking.**
  - Hold 4 to 7 things at once.
  - Long forms become steps with a progress indicator.
  - Long numbers are grouped: card numbers 4 by 4, a bank account
    3-13-2, a model 97 reference split as printed on a payment slip.
  - Text comes in short paragraphs and lists.
- **Doherty threshold.**
  - Respond within 400 ms.
  - Anything slower shows a skeleton of the coming content, never an empty
    screen or a lone spinner.
  - Actions over a few seconds show progress with a description.
- **Gestalt proximity.**
  - A label sits much closer to its own field than to the field above:
    label to field 8 px, field to next label at least 24 px.
  - Related things are grouped by space before borders.
- **F-pattern.** On text-heavy pages (blog, catalogue, search results,
  libraries), titles, key words and the start of every item are left
  aligned. Nothing important lives only on the right.

## Where things go

| Element | Desktop | Mobile | Why |
|---|---|---|---|
| Logo | top left | top left | expected anchor; always links home |
| Main navigation | top, horizontal, 5 to 7 items | marketing sites: menu button top right; app shells (Moj nalog, Akademija learning): bottom tab bar, 3 to 5 items | eyes are at the top on desktop; the thumb is at the bottom on a phone |
| Search | top right or centred in the header | near the top | people with intent look for the magnifier at the top |
| Account / sign in | far top right | top right; in app shells, a tab | universal convention for personal actions |
| Primary CTA | above the fold, and again at the end of the section | sticky at the bottom in the thumb zone, where a decision is made (checkout, enrol, download) | visible at the moment of decision |
| Secondary button | left of the primary (Otkažite, then Sačuvajte) | under the primary, or as a text link | follows the reading direction toward progress |
| Breadcrumbs | under the header, left | replaced by "← Nazad" top left | keeps orientation on deep pages and saves space |

## Thumb zones (mobile)

Most people hold the phone in one hand.
- **Green zone (bottom half, centre).** Main navigation, key cards, the
  primary action, frequent actions.
- **Yellow zone (middle to top, side edges).** Secondary content, filters,
  the search field.
- **Orange zone (top corners).** Rare or risky actions: settings, sign
  out, delete. They are placed here on purpose, so they are not pressed by
  accident.

## Sizes, space, colour, type

- **Touch targets.** At least 44 × 44 px (iOS) / 48 × 48 dp (Android),
  with at least 8 px between neighbouring targets. Use 48 × 48 as our
  single rule.
- **Spacing.** An 8-point grid: 8, 16, 24, 32, 48, 64. Use 4 only inside
  small components (icon to text). No arbitrary values outside the spacing
  tokens.
- **Colour: 60 / 30 / 10.**
  - 60 % neutral background;
  - 30 % secondary surfaces (cards, panels, section bands);
  - 10 % accent, kept for the primary action and active states.

  If everything is coloured, nothing stands out.
- **Type.**
  - Body text is never under 16 px, with line height 1.4 to 1.6.
  - Paragraphs are 50 to 75 characters wide (`max-width: 65ch` as the
    default).
  - App screens use app-size headings, not the marketing display sizes.
- **Contrast (WCAG AA).**
  - At least 4.5:1 for body text, and 3:1 for large headings and UI icons.
  - An error is never shown by red alone: it always has an icon and text.
- **Whitespace is a tool.** It groups content and points the eye at the
  heading or the action. Do not fill it.

## Forms

1. **One column.** The exception is short natural pairs (Ime + Prezime;
   Poštanski broj + Mesto).
2. **Permanent labels above the field.** A placeholder is never the only
   label. Use it only for an example of the format.
3. **Validate on blur, not while typing.** Clear an error as soon as the
   user starts fixing it. The message says how to fix it, in plain Serbian.
4. **Less typing.**
   - Use proper `autocomplete` values everywhere.
   - Use `inputmode="numeric"` for PIB, MB, amounts, card numbers and
     codes.
   - Long processes (checkout, registration, proctoring pre-flight) are
     steps with a progress indicator.
   - Look up what can be looked up: a company from its PIB, through the
     existing APR or SEF check.

## Buttons and microcopy

- **One primary action per view.** Every view has exactly one filled,
  strongest button. All others are outline or text.
- **Say the outcome, as a verb.** Write "Pošaljite upit", "Sačuvajte
  izmene", "Preuzmite predračun" or "Obrišite nalog", never "Pošalji",
  "OK" or "Da". In a delete dialog, the button alone tells the
  consequence.

## Five states of every screen

Every list, table, dashboard and data-driven page is designed and tested in
five states:
1. **Ideal.** Full, realistic data. Test with long names, long company
   names (e.g. "PRIVREDNO DRUŠTVO ZA PROIZVODNJU, TRGOVINU I USLUGE …
   D.O.O."), large amounts and long course titles. "Ana" is not a test.
2. **Empty.** The first visit: a short sentence on what will appear here,
   and one action to get there.
3. **Loading.** A skeleton, or a progress bar with a description if it
   takes more than a few seconds.
4. **Partial.** One item instead of twenty. The layout must not look
   broken or lonely.
5. **Error.** Human language with no codes. Say what happened and offer
   the fix right there ("Pokušajte ponovo", "Proverite karticu").

The `/_blocks` preview shows every data component in all five states.

## Undo instead of "Are you sure?"

Where possible, act at once and offer "Poništite" in a toast for about
10 seconds, as Gmail does when it deletes a message. Keep confirmation
dialogs for what cannot be undone: deleting an account, paying, sending to
SEF, issuing a document, sending mail to many people.

## Motion

- Micro-interactions take 150 to 200 ms with ease-out: accordions, the
  active-tab indicator, check marks, toasts.
- No large or slow scroll-reveal effects.
- Nothing above the fold waits for an animation.
- No animation moves the layout.
- `prefers-reduced-motion` turns all motion off.

## Checks

These run in CI on the public pages and the app shells, at 1440 and 390
px:
- axe, as now, with WCAG 2.2 AA;
- every interactive element is at least 48 × 48 px, or has an equivalent
  hit area, with 8 px to its neighbours (a Playwright measurement);
- computed body font size is at least 16 px; the line height of paragraphs
  is between 1.4 and 1.6; the measure is at most 75ch;
- each view has at most one primary button (`data-variant="primary"`
  count);
- every input has a visible label that is not a placeholder;
- stylelint or eslint rejects spacing values outside the tokens;
- every `public/media` raster is at most 400 KB;
- the `/_blocks` five-state stories render without errors.
