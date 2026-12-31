import { cyrillicToLatin } from '@/lib/i18n/transliterate';

/**
 * Who is named on this platform.
 *
 * One person signs. An expert text is signed by the
 * licensed accountant; an answer to a business question is signed by the
 * business consultant. The two titles are not decoration: they say under
 * which capacity the sentence was written, and the membership number is the
 * part a reader can check.
 *
 * Until round 7c no other member of staff was named anywhere, and no
 * photograph of one appeared. Veljko lifted both rules: the team is on
 * "O nama", with the faces of the people who upload one. Veljko is still
 * the only signatory, which is what this module is about: who signs a text
 * and under which title.
 */
/**
 * The numbers are the seed's. On the site they are read from the person's
 * row under Ljudi → Autori (`src/lib/memberships.ts`), so a change there
 * changes every card.
 */
export const LJILJANA = {
  name: 'Ljiljana Odžić',
  /** Never "ovlašćeni": that title is Veljko's alone, and it is one people check. */
  title: 'računovođa',
  membership: '006442',
} as const;

export const SMILJA = { name: 'Smilja Orlović', title: 'knjigovođa' } as const;

export const VELJKO = {
  name: 'Veljko Stanojević',
  /** Signs expert texts: blog, Znanje, the knowledge base. */
  accountant: 'ovlašćeni računovođa',
  /** Signs answers: Petak pitanja, Jedno pitanje, Intelligence. */
  consultant: 'poslovni konsultant',
  membership: '008461',
  email: 'office@konfirs.com',
  /** Signs the pro forma and the company's own documents. */
  role: 'direktor',
} as const;

/** "Veljko Stanojević, ovlašćeni računovođa". */
export const signedByAccountant = `${VELJKO.name}, ${VELJKO.accountant}`;

/** Where a reader writes to. One address, named in one place. */
export const CONTACT_EMAIL = VELJKO.email;

/** "Veljko Stanojević, poslovni konsultant". */
export const signedByConsultant = `${VELJKO.name}, ${VELJKO.consultant}`;

/**
 * The ink portraits of the team, by name, as codes of the asset manifest.
 * A photograph uploaded in the admin still wins over them.
 */
export const PORTRAITS: Readonly<Record<string, string>> = {
  'Veljko Stanojević': 'TIM-01',
  'Ljiljana Odžić': 'TIM-02',
  'Smilja Orlović': 'TIM-03',
};

/**
 * A name as it is looked up: in Latin, whichever script the page is in. The
 * team had no portraits and no numbers in Cyrillic, because the page turns
 * its own text into Cyrillic before anybody asks who is on it.
 */
export function byName(name: string): string {
  return cyrillicToLatin(name).trim();
}
