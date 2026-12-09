/**
 * Who is named on this platform.
 *
 * One person, and no photographs of anyone. An expert text is signed by the
 * licensed accountant; an answer to a business question is signed by the
 * business consultant. The two titles are not decoration: they say under
 * which capacity the sentence was written, and the membership number is the
 * part a reader can check.
 *
 * No other member of staff is named anywhere on the site. That is a
 * decision, not a gap, and it is why there is no team page.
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

/** "Veljko Stanojević, poslovni konsultant". */
export const signedByConsultant = `${VELJKO.name}, ${VELJKO.consultant}`;
