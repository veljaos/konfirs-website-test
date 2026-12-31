/**
 * The legal texts of the site. Which ones there are is code, because the
 * gates and the forms ask for them by name; what they say is in the admin.
 */
export const LEGAL_DOCUMENTS = {
  'opsta-pravila-poslovanja': 'Opšta pravila poslovanja',
  uslovi: 'Uslovi korišćenja sajta',
  'obrada-podataka-o-licnosti': 'Politika privatnosti',
  kolacici: 'Kolačići',
  'podaci-o-firmi': 'Podaci o firmi',
  reklamacije: 'Reklamacije',
  'pravo-na-odustanak': 'Pravo na odustanak',
  'uslovi-obuka': 'Uslovi obuka za fizička lica',
  'uslovi-obuka-za-firme': 'Uslovi obuka za firme',
  'pravila-ispita': 'Pravila ispita',
  'nadzirani-ispit': 'Obaveštenje i pristanak za nadzirani ispit',
  'sertifikati-i-provera': 'Pravila sertifikata i javne provere',
  'pretplata-na-bazu-znanja': 'Uslovi pretplate na Bazu znanja',
  'licenca-za-programe': 'Licenca za krajnjeg korisnika',
  'uslovi-liro-business-apps': 'Uslovi korišćenja Liro Business Apps',
  'obrada-podataka-liro': 'Ugovor o obradi podataka za Liro Business Apps',
  'uslovi-partnerstva': 'Uslovi partnerstva',
} as const;

export type LegalKey = keyof typeof LEGAL_DOCUMENTS;
export const LEGAL_KEYS = Object.keys(LEGAL_DOCUMENTS) as LegalKey[];
export const isLegalKey = (value: unknown): value is LegalKey =>
  typeof value === 'string' && value in LEGAL_DOCUMENTS;

/** All of them live on konfirs.com, whichever host links to them. */
export const legalPath = (key: LegalKey): string => `/pravno/${key}`;

/** The documents Konfirs signs or keeps, which are never on the site. */
export const FIRM_DOCUMENTS = {
  'ugovor-o-racunovodstvu': 'Ugovor o pružanju računovodstvenih usluga',
  'obrada-podataka-klijent': 'Ugovor o obradi podataka sa klijentom',
  'ponuda-i-nalog': 'Ponuda i nalog za posao van knjigovodstva',
  poverljivost: 'Ugovor o poverljivosti',
  'predaja-kancelarije': 'Ugovor o predaji kancelarije',
  'saglasnost-izjava': 'Saglasnost za izjavu klijenta',
  'saglasnost-fotografija': 'Saglasnost za fotografiju',
  'evidencija-radnji-obrade': 'Evidencija radnji obrade',
  'procena-uticaja': 'Procena uticaja za nadzirani ispit',
  'povreda-podataka': 'Postupak kod povrede podataka',
  'spisak-obradjivaca': 'Spisak obrađivača',
} as const;
export type FirmKey = keyof typeof FIRM_DOCUMENTS;
