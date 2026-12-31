import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionBeforeValidateHook,
} from 'payload';
import { complaintAnswerEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { dayAsDate } from '@/lib/commerce/withdrawal/purchase';
import { complaintTerms } from '@/lib/legal/complaints/terms';
import { formatDay } from '@/lib/i18n/format';
import { calendarDay, today } from '@/lib/time/day';
import { refused } from './refuse';

type Row = Record<string, unknown>;
const said = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** A number of its own, year by year: "R-2027-1". */
export const complaintNumbered: CollectionBeforeValidateHook = async ({ data, operation, req }) => {
  const row = data as Row | undefined;
  if (!row || operation !== 'create' || said(row.number)) return data;
  const year = calendarDay((row.receivedAt as string | undefined) ?? new Date()).slice(0, 4);
  const { docs } = await req.payload.find({
    collection: 'complaints',
    where: { number: { contains: `R-${year}-` } },
    sort: '-createdAt',
    limit: 1000,
    depth: 0,
    select: { number: true },
    overrideAccess: true,
    req,
  });
  const last = Math.max(0, ...docs.map((one) => Number(String(one.number).split('-')[2]) || 0));
  row.number = `R-${year}-${String(last + 1)}`;
  return row;
};

/** The terms and the state follow from the dates; nobody keeps them by hand. */
export const complaintDated: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const row = data as Row;
  const next = { ...(originalDoc as Row | undefined), ...row };

  if (next.sendAnswer === true) {
    if (!next.decision || !said(next.answer)) {
      throw refused('Pre slanja izaberite odluku i napišite odgovor sa obrazloženjem.');
    }
    if (next.decision !== 'refused' && (!said(next.proposal) || !next.promisedBy)) {
      throw refused('Zakon traži i predlog i rok za rešavanje. Upišite ih, pa pošaljite.');
    }
    row.sendAnswer = false;
    row.answeredAt = next.answeredAt = new Date().toISOString();
    row.answerWaits = true;
  }
  if (next.extendedTo && !next.extensionAgreedAt) {
    throw refused('Rok se produžava samo uz saglasnost kupca. Upišite dan kada ju je dao.');
  }

  const terms = complaintTerms({
    receivedAt: (next.receivedAt as string | undefined) ?? new Date(),
    answeredAt: next.answeredAt as string | null,
    repliedAt: next.repliedAt as string | null,
    extendedTo: next.extendedTo as string | null,
  });
  row.answerBy = dayAsDate(terms.answerBy);
  row.solveBy = dayAsDate(terms.solveBy);
  row.state = next.solvedAt
    ? 'closed'
    : next.answeredAt
      ? next.decision === 'refused'
        ? 'refused'
        : 'answered'
      : 'received';
  return row;
};

/** The answer goes to the buyer in the words of the record, once. */
export const complaintAnswered: CollectionAfterChangeHook = async ({ doc, req }) => {
  const row = doc as Row;
  if (row.answerWaits !== true) return doc;
  const terms = complaintTerms({
    receivedAt: row.receivedAt as string,
    answeredAt: row.answeredAt as string,
  });
  const message = complaintAnswerEmail({
    number: said(row.number),
    refused: row.decision === 'refused',
    answer: said(row.answer),
    proposal: said(row.proposal),
    promisedBy: row.promisedBy ? formatDay(calendarDay(row.promisedBy as string)) : null,
    replyBy: formatDay(terms.replyBy ?? today()),
  });
  const sent = await deliver({ to: said(row.email), ...message, tag: 'reklamacija-odgovor' });
  if (!sent.delivered) {
    throw refused(
      `Odgovor nije otišao: ${sent.error ?? 'pošta ga nije primila'}. Ništa nije promenjeno.`,
    );
  }
  await req.payload.update({
    collection: 'complaints',
    id: row.id as number,
    data: { answerWaits: false },
    overrideAccess: true,
    req,
  });
  return { ...row, answerWaits: false };
};
