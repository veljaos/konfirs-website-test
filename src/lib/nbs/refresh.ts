import type { Payload } from 'payload';

import { parseRateList } from './parse';
import { getCurrentExchangeRate, NbsError } from './soap';
import { saveList, type NbsListType } from './store';
import { nbsConnection } from '@/lib/connections/store';
import { today } from '@/lib/time/day';

/**
 * One run of the exchange-rate job.
 *
 * It is written so that nothing it can be given breaks a page. There are
 * four ways a run can end and each is reported rather than thrown:
 *
 *   waiting     the bank's credentials are not entered yet, which is the
 *               state of every machine until the licence arrives. The job
 *               says so in the log and stops. Calculators go on saying no
 *               rate is available.
 *   unreachable the service refused or could not be reached. The last
 *               stored list stays in the database and goes on being shown,
 *               with its own date, so a bad afternoon at the bank is
 *               invisible to a visitor beyond a date that has not moved.
 *   empty       the answer held no row this code could read. Nothing is
 *               stored, because a rate we are not sure of is worse than a
 *               rate from yesterday. `unknown` names the element names that
 *               came back, so the parser can be narrowed to them.
 *   stored      the list is in the database.
 */
export type RefreshOutcome =
  | { kind: 'waiting' }
  | { kind: 'unreachable'; reason: string }
  | { kind: 'empty'; unknown: string[] }
  | { kind: 'stored'; date: string; number: number | null; rates: number; unknown: string[] };

export async function refreshExchangeRates(
  payload: Payload,
  listType: NbsListType = 1,
): Promise<RefreshOutcome> {
  const credentials = await nbsConnection(payload);
  if (!credentials) return { kind: 'waiting' };

  let xml: string;
  try {
    xml = await getCurrentExchangeRate(credentials, listType);
  } catch (error) {
    const reason =
      error instanceof NbsError
        ? `${error.kind} ${error.code}: ${error.message}`
        : error instanceof Error
          ? error.message
          : String(error);
    return { kind: 'unreachable', reason };
  }

  const list = parseRateList(xml, today());
  if (list.rates.length === 0) return { kind: 'empty', unknown: list.unknown };

  const rates = await saveList(payload, listType, list);
  return { kind: 'stored', date: list.date, number: list.number, rates, unknown: list.unknown };
}

/** The same outcome as one line for a log. */
export function describeOutcome(outcome: RefreshOutcome): string {
  switch (outcome.kind) {
    case 'waiting':
      return 'NBS: waiting for the user name, the password and the licence. No rate stored.';
    case 'unreachable':
      return `NBS: could not be reached (${outcome.reason}). Keeping the last stored list.`;
    case 'empty':
      return `NBS: the answer held no readable rate. Elements seen: ${
        outcome.unknown.join(', ') || 'none'
      }.`;
    case 'stored': {
      const unknown = outcome.unknown.length
        ? ` Unmapped elements: ${outcome.unknown.join(', ')}.`
        : '';
      const number = outcome.number === null ? '' : ` no ${String(outcome.number)}`;
      return `NBS: stored ${String(outcome.rates)} rates for ${outcome.date}${number}.${unknown}`;
    }
  }
}
