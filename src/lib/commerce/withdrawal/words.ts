import type { DocumentField } from '@/lib/documents/compose';

/**
 * What a text about a purchase may name in double braces.
 *
 * One list for the notice, the contract and the form, so a word that works
 * in one of them works in all three, and the admin can say what they are.
 */
export const PURCHASE_WORDS = {
  prodavac: 'Naziv prodavca',
  prodavac_adresa: 'Adresa prodavca',
  prodavac_pib: 'PIB prodavca',
  prodavac_mb: 'Matični broj prodavca',
  prodavac_imejl: 'Imejl prodavca',
  kupac: 'Ime i prezime kupca',
  kupac_adresa: 'Adresa kupca',
  kupac_imejl: 'Imejl kupca',
  broj: 'Broj predračuna',
  sta: 'Šta je kupljeno',
  iznos: 'Iznos sa PDV-om',
  datum: 'Dan kupovine',
  saglasnost: 'Rečenica koju je kupac označio, od reči do reči',
  saglasnost_vreme: 'Dan i vreme kada je označena',
  otvara_se: 'Dan kada se pristup otvara, ako kupac nije tražio da počne odmah',
  dana: 'Rok za odustanak, u danima',
  poslednji_dan: 'Poslednji dan za odustanak',
  povracaj: 'Rok za povraćaj novca, u danima',
  strana: 'Adresa strane za odustanak',
} as const;

export type PurchaseWord = keyof typeof PURCHASE_WORDS;

/** The same list as the fields of a document, which is how it is filled in. */
export const PURCHASE_FIELDS: DocumentField[] = Object.entries(PURCHASE_WORDS).map(
  ([name, label]) => ({ name, label, kind: 'text', required: false }),
);

export const WORDS_HINT = `U tekstu sme da stoji: ${Object.entries(PURCHASE_WORDS)
  .map(([name, label]) => `{{${name}}} (${label.charAt(0).toLowerCase()}${label.slice(1)})`)
  .join(', ')}.`;
