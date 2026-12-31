/**
 * The acts the drafts stand on, at their official address, and the day they
 * were read there. A draft names an act and its articles; the address is
 * written once, here.
 */
export const READ_ON = '31.12.2026.';

export const ACTS = {
  rad: ['Zakon o radu', '694cbad4-4727-4f93-b894-0b100b62c808'],
  dohodak: ['Zakon o porezu na dohodak građana', 'a508349c-94de-4e51-93a6-85c0b155688a'],
  postupak: [
    'Zakon o poreskom postupku i poreskoj administraciji',
    '867665ea-a0a7-46e1-8dcb-cf9ab3465511',
  ],
  odlaganje: [
    'Uredba o bližim uslovima za odlaganje plaćanja poreskog duga',
    'a9f585e5-c1e0-46a7-9ac1-f1df29b210f0',
  ],
  pdv: ['Zakon o porezu na dodatu vrednost', '4bde60fc-c101-40b3-853a-622119373352'],
  dobit: ['Zakon o porezu na dobit pravnih lica', '85e1dfc9-ef74-40eb-bb0c-c8710851ff50'],
  racunovodstvo: ['Zakon o računovodstvu', '0e6f0c88-c8f5-4a42-ab07-688c37807d18'],
  fiskalizacija: ['Zakon o fiskalizaciji', '0891a3ce-85e7-4daf-92ae-6c4dcd4c1d27'],
  'vrste-racuna': [
    'Pravilnik o vrstama fiskalnih računa, tipovima transakcija, načinima plaćanja, pozivanju na broj drugog dokumenta i pojedinostima ostalih elemenata fiskalnog računa',
    '1165c0dc-ce84-4edd-8511-f42a6b375b09',
  ],
  efakture: ['Zakon o elektronskom fakturisanju', '0aa653fb-7772-4755-aec5-5a933a85624e'],
  'efakture-pravilnik': [
    'Pravilnik o elektronskom fakturisanju',
    '8f0e25b9-fcaf-498c-89e8-164fab9c1fe2',
  ],
  zdravstvo: ['Zakon o zdravstvenom osiguranju', 'c48bc4c1-31f2-485a-a483-631bece24d53'],
  ebolovanje: [
    'Zakon o razmeni podataka, dokumenata i obaveštenja u slučaju nastupanja privremene sprečenosti za rad korišćenjem softverskog rešenja „e-Bolovanje, Poslodavac”',
    '815be4ae-0ba1-4250-b46d-fec7998d747d',
  ],
  sezonski: [
    'Zakon o pojednostavljenom radnom angažovanju na sezonskim poslovima u određenim delatnostima',
    'b74c9e90-ac13-41cb-b360-d06e310924b9',
  ],
  'cena-rada-2026': [
    'Odluka o visini minimalne cene rada za 2026.',
    'cecd34fc-c12b-4a18-a2a3-250f428a1cc9',
  ],
  'cena-rada-2027': [
    'Odluka o visini minimalne cene rada za 2027.',
    '9177d971-c0a2-45a3-a900-eb952414b496',
  ],
  neoporezivo: [
    'Usklađeni dinarski neoporezivi iznosi poreza na dohodak građana',
    'f607b3de-a17b-458d-a1ca-43fa7c19436a',
  ],
  doprinosi: [
    'Zakon o doprinosima za obavezno socijalno osiguranje',
    '04455352-c6cf-4ce5-9a7a-2d75505518f5',
  ],
  imovina: ['Zakon o porezima na imovinu', '4aa3e2f1-47c7-4b20-b83f-c52d5a5c6b11'],
  pranje: [
    'Zakon o sprečavanju pranja novca i finansiranja terorizma',
    '8c2573cc-dd4f-41d2-aaf8-724d44607fbb',
  ],
  'pranje-pravilnik': [
    'Pravilnik o metodologiji za izvršavanje poslova u skladu sa Zakonom o sprečavanju pranja novca i finansiranja terorizma',
    'a8227378-4519-43d9-a303-45f651c694d4',
  ],
  rokovi: [
    'Zakon o rokovima izmirenja novčanih obaveza u komercijalnim transakcijama',
    '31c7adea-8cfe-48ed-819d-c3745287d20a',
  ],
  obligacije: ['Zakon o obligacionim odnosima', '70677d4a-d9fa-4954-aa38-a71ae86a3e61'],
  drustva: ['Zakon o privrednim društvima', '4e4707d8-058b-4512-9a53-a93c38c4c33f'],
} as const;

export type Act = keyof typeof ACTS;
export type Source = readonly [act: Act, articles: string];

export const actName = (act: Act): string => ACTS[act][0];
export const actLink = (act: Act): string =>
  `https://pravno-informacioni-sistem.rs/viewAct/${ACTS[act][1]}`;

/** "Zakon o radu, članovi 178 i 185", for a field that holds plain words. */
export const cited = (sources: readonly Source[]): string =>
  sources.map(([act, articles]) => [actName(act), articles].filter(Boolean).join(', ')).join('; ');

/** The closing list of a text, with links, as `readLegal` reads it. */
export const sourceList = (sources: readonly Source[]): string =>
  sources
    .map(
      ([act, articles]) =>
        `- [${actName(act)}](${actLink(act)})${articles ? `, ${articles}` : ''}. Pročitano ${READ_ON}`,
    )
    .join('\n');

/** The same in one line, for the note that only the admin shows. */
export const sourceNote = (sources: readonly Source[]): string =>
  `Izvori, pročitani ${READ_ON}: ${sources
    .map(([act, articles]) => `${actName(act)}, ${articles} (${actLink(act)})`)
    .join('; ')}`;
