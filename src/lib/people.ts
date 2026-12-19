/**
 * Who is named on this platform.
 *
 * One person, and no photographs of anyone. An expert text is signed by the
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
