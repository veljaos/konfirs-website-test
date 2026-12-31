import type { Payload } from 'payload';
import { sefUrl, type SefAccess } from '@/lib/academy/invoices/sef';
import { formatDate } from '@/lib/i18n/format';
import { parseRateList } from '@/lib/nbs/parse';
import { getCurrentExchangeRate } from '@/lib/nbs/soap';
import { dayStart, today } from '@/lib/time/day';
import { nbsConnection, sefConnection } from './store';

export interface CheckAnswer {
  ok: boolean;
  message: string;
}

/**
 * "Proverite vezu": one harmless question to the service, one plain answer.
 *
 * What the service itself says is not passed on. It may repeat the request,
 * and the request has the key in it.
 */
export async function checkConnection(payload: Payload, id: string): Promise<CheckAnswer> {
  if (id === 'sef') return await checkSef(payload);
  if (id === 'nbs') return await checkNbs(payload);
  return { ok: false, message: 'Za ovu vezu još nema čime da se proveri.' };
}

async function checkSef(payload: Payload): Promise<CheckAnswer> {
  const sef = await sefConnection(payload);
  if (!sef) return { ok: false, message: 'Nema ključa za SEF koji je izabran, pa nije pitan.' };
  const which = sef.mode === 'production' ? 'Pravi SEF' : 'Probni SEF';
  const status = await askForUnits(sef);
  if (status === 200) return { ok: true, message: `${which} je odgovorio i ključ radi.` };
  if (status === 401 || status === 403) {
    return { ok: false, message: `${which} je odbio ključ. Proverite da li je za taj SEF.` };
  }
  return status
    ? { ok: false, message: `${which} je odgovorio greškom ${String(status)}.` }
    : { ok: false, message: `${which} ne odgovara. Pokušajte malo kasnije.` };
}

/**
 * The list of units of measure: it only reads, and it is refused with a
 * wrong key. The question whether a company is registered would not do, SEF
 * answers that one to anybody (tried against the demo SEF, 31.12.2026).
 */
async function askForUnits(sef: SefAccess): Promise<number | null> {
  try {
    const answer = await fetch(sefUrl(sef.host, 'get-unit-measures'), {
      headers: { ApiKey: sef.key, accept: 'application/json' },
      // A redirect would carry the key to wherever it points.
      redirect: 'manual',
      signal: AbortSignal.timeout(20_000),
    });
    return answer.status;
  } catch {
    return null;
  }
}

async function checkNbs(payload: Payload): Promise<CheckAnswer> {
  const nbs = await nbsConnection(payload);
  if (!nbs) return { ok: false, message: 'Nisu upisana sva tri podatka, pa NBS nije pitana.' };
  try {
    const list = parseRateList(
      await getCurrentExchangeRate(nbs, 1, { signal: AbortSignal.timeout(20_000) }),
      today(),
    );
    return list.rates.length
      ? {
          ok: true,
          message: `NBS je odgovorila. Kursna lista je od ${formatDate(dayStart(list.date).toISOString())}`,
        }
      : { ok: false, message: 'NBS je odgovorila, ali u odgovoru nema nijednog kursa.' };
  } catch (error) {
    return error instanceof Error && error.name === 'NbsError'
      ? { ok: false, message: 'NBS je odbila podatke za prijavu ili licencu.' }
      : { ok: false, message: 'NBS ne odgovara. Pokušajte malo kasnije.' };
  }
}
