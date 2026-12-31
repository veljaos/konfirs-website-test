/**
 * The drawings a choice may carry, by what they show. An editor picks from
 * this list; the picture itself is in `components/forms/guided-icon.tsx`.
 */
export const GUIDED_ICONS = {
  sunset: 'Zalazak sunca (penzija)',
  briefcase: 'Tašna (drugi posao)',
  minimize: 'Smanjenje',
  calendar: 'Kalendar',
  clock: 'Sat',
  building: 'Zgrada (firma)',
  store: 'Radnja (preduzetnik)',
  users: 'Ljudi',
  user: 'Jedna osoba',
  'file-text': 'Dokument',
  folder: 'Fascikla',
  laptop: 'Računar',
  landmark: 'Država',
  banknote: 'Novac',
  truck: 'Vozilo',
  package: 'Roba',
  handshake: 'Rukovanje',
  'graduation-cap': 'Obuka',
  plug: 'Povezivanje',
  scale: 'Vaga',
  heart: 'Srce',
  message: 'Poruka',
  shield: 'Štit',
  check: 'Kvačica (da)',
  x: 'Krstić (ne)',
  help: 'Upitnik (nisam siguran)',
} as const;

export type GuidedIconName = keyof typeof GUIDED_ICONS;
