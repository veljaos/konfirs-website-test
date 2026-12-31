import type { Payload } from 'payload';
import type { FirmKey, LegalKey } from '@/lib/legal/documents';
import { fillLegal } from '@/lib/legal/text';
import { legalValues } from '@/lib/legal/values';
import { upsert } from '../helpers';
import * as buying from './buying';
import * as firm from './firm';
import { readDraft } from './parse';
import * as products from './products';
import * as site from './site';

export const LEGAL_DRAFTS: Record<LegalKey, string> = {
  'opsta-pravila-poslovanja': site.GENERAL_TERMS,
  uslovi: site.TERMS_OF_USE,
  'obrada-podataka-o-licnosti': site.PRIVACY,
  kolacici: site.COOKIES,
  'podaci-o-firmi': site.COMPANY_FACTS,
  reklamacije: buying.COMPLAINTS,
  'pravo-na-odustanak': buying.WITHDRAWAL_PAGE,
  'uslovi-obuka': buying.TRAINING_TERMS,
  'uslovi-obuka-za-firme': buying.TRAINING_TERMS_COMPANY,
  'pravila-ispita': buying.EXAM_RULES,
  'nadzirani-ispit': buying.WATCHED_EXAM,
  'sertifikati-i-provera': buying.CERTIFICATES,
  'pretplata-na-bazu-znanja': buying.KNOWLEDGE_TERMS,
  'licenca-za-programe': products.LICENCE,
  'uslovi-liro-business-apps': products.LIRO_TERMS,
  'obrada-podataka-liro': products.LIRO_DPA,
  'uslovi-partnerstva': products.PARTNERS,
};

export const FIRM_DRAFTS: Record<FirmKey, string> = {
  'ugovor-o-racunovodstvu': firm.CLIENT_CONTRACT,
  'obrada-podataka-klijent': firm.CLIENT_DPA,
  'ponuda-i-nalog': firm.JOB_ORDER,
  poverljivost: firm.SECRECY,
  'predaja-kancelarije': firm.OFFICE_HANDOVER,
  'saglasnost-izjava': firm.STATEMENT_CONSENT,
  'saglasnost-fotografija': firm.PHOTO_CONSENT,
  'evidencija-radnji-obrade': firm.PROCESSING_RECORD,
  'procena-uticaja': firm.IMPACT_ASSESSMENT,
  'povreda-podataka': firm.BREACH,
  'spisak-obradjivaca': firm.PROCESSORS,
};

/** The day the law was read, and the day each text is read again. */
export const CHECKED_ON = '2026-12-31T00:00:00.000Z';
const REVIEW_BY = '2027-12-01T00:00:00.000Z';

const UNREAD =
  'Nacrt. Pročitajte ga, upišite podatke gde stoji oznaka i pogledajte predloge pored izvora, pa obrišite ovo polje.';

/** Every legal text and every form of the firm, as a draft and only once. */
export async function seedLegal(payload: Payload): Promise<void> {
  for (const [document, source] of Object.entries(LEGAL_DRAFTS)) {
    const { signatures: _, ...draft } = readDraft(source);
    await upsert(
      payload,
      'legalTexts',
      { document: { equals: document } },
      {
        document,
        ...draft,
        checkedOn: CHECKED_ON,
        reviewBy: REVIEW_BY,
        placeholderNote: UNREAD,
        _status: 'draft',
      },
    );
  }
  // A form is printed and signed, so its figures are written in at once.
  const values = { ...(await legalValues(payload)), klijent: '____________________' };
  for (const [kind, source] of Object.entries(FIRM_DRAFTS)) {
    await upsert(
      payload,
      'firmDocuments',
      { kind: { equals: kind } },
      {
        kind,
        ...readDraft(fillLegal(source, values)),
        checkedOn: CHECKED_ON,
        reviewBy: REVIEW_BY,
        placeholderNote: UNREAD,
        state: 'draft',
      },
    );
  }
}
