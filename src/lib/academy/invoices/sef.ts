/**
 * The system of electronic invoices (SEF).
 *
 * A company registered in SEF must receive its invoices through SEF, and
 * must not be sent a PDF instead. So two questions are asked here: is this
 * PIB registered, and, when it is, send the invoice there.
 *
 * The address and the key come from "Veze i ključevi" in the admin, or from
 * `.env`; `sefConnection` decides which, and every function here is given
 * the answer. Without one the check answers `registered: null`, which says
 * "not asked" rather than "no", and the send refuses. An invoice that cannot
 * be sent is never recorded as sent: it waits, visibly, in the admin list,
 * so that it can be uploaded by hand.
 *
 * The endpoints were read off the API description the demo host publishes at
 * `/swagger/public_v1/swagger.json`, not from memory. The registration check
 * that earlier code used, `GET /Company/CheckIfCompanyRegisteredOnEfakturaPublic`,
 * no longer exists: the host answers 404. It is a POST now, with the PIB in
 * a JSON body.
 */
import type { SefConnection } from '@/lib/connections/store';

/** The full URL of one public-API path, e.g. `sales-invoice/ubl`. */
export function sefUrl(host: string, path: string): string {
  return `${host}/api/publicApi/${path.replace(/^\/+/, '')}`;
}

/** What a call needs: where, and the key that opens it. */
export type SefAccess = Pick<SefConnection, 'host' | 'key'>;

export interface SefCheck {
  /** true, false, or null when SEF was not asked. */
  registered: boolean | null;
  checkedAt: string;
  detail?: string;
  /** What SEF answered with, when it answered something other than yes or no. */
  status?: number;
}

/** Is this PIB registered in SEF? */
export async function isRegisteredInSef(pib: string, sef: SefAccess | null): Promise<SefCheck> {
  const checkedAt = new Date().toISOString();
  const clean = pib.replace(/\D/g, '');
  if (clean.length !== 9) return { registered: null, checkedAt, detail: 'That is not a PIB.' };
  if (!sef)
    return { registered: null, checkedAt, detail: 'There is no key, so SEF was not asked.' };

  try {
    const response = await fetch(sefUrl(sef.host, 'Company/CheckIfCompanyRegisteredOnEfaktura'), {
      method: 'POST',
      headers: { ApiKey: sef.key, 'content-type': 'application/json' },
      body: JSON.stringify({ vatNumber: clean }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      return {
        registered: null,
        checkedAt,
        detail: `SEF answered ${String(response.status)}.`,
        status: response.status,
      };
    }
    const text = (await response.text()).trim();
    // The host answers `{"EFakturaRegisteredCompany":true}`. Older
    // deployments answered a bare boolean, so both are read.
    const lower = text.toLowerCase();
    if (lower === 'true' || lower === 'false') return { registered: lower === 'true', checkedAt };
    const parsed = JSON.parse(text) as Record<string, unknown>;
    const found = Object.entries(parsed).find(
      ([name]) => name.toLowerCase() === 'efakturaregisteredcompany',
    );
    if (!found)
      return { registered: null, checkedAt, detail: 'SEF answered something unexpected.' };
    return { registered: Boolean(found[1]), checkedAt };
  } catch (error) {
    return {
      registered: null,
      checkedAt,
      detail: error instanceof Error ? error.message : 'SEF could not be reached.',
    };
  }
}

export type SefSendResult =
  | { ok: true; sefId: string; status: number; body: string }
  | {
      ok: false;
      reason: 'not-configured' | 'refused' | 'unreachable';
      detail?: string;
      status?: number;
    };

/**
 * Send an invoice to SEF.
 *
 * `requestId` is SEF's own idempotency key: the same value twice gives the
 * same invoice back rather than a second one. The invoice number is used for
 * it, which is unique by construction, so a retry after a timeout cannot
 * file the same invoice twice.
 */
export async function sendToSef(
  ubl: string,
  sef: SefAccess | null,
  options: { requestId: string; sendToCir?: boolean } = { requestId: '' },
): Promise<SefSendResult> {
  if (!sef) return { ok: false, reason: 'not-configured' };
  const query = new URLSearchParams({
    sendToCir: options.sendToCir ? 'Yes' : 'No',
    ...(options.requestId ? { requestId: options.requestId } : {}),
  });
  try {
    const response = await fetch(`${sefUrl(sef.host, 'sales-invoice/ubl')}?${query.toString()}`, {
      method: 'POST',
      headers: { ApiKey: sef.key, 'content-type': 'application/xml' },
      body: ubl,
      signal: AbortSignal.timeout(60_000),
    });
    const text = await response.text();
    if (!response.ok) {
      return { ok: false, reason: 'refused', detail: text.slice(0, 4000), status: response.status };
    }
    const answer = JSON.parse(text || '{}') as Record<string, unknown>;
    const id = Object.entries(answer).find(([name]) =>
      ['salesinvoiceid', 'invoiceid'].includes(name.toLowerCase()),
    );
    return { ok: true, sefId: String(id?.[1] ?? ''), status: response.status, body: text };
  } catch (error) {
    return {
      ok: false,
      reason: 'unreachable',
      detail: error instanceof Error ? error.message : undefined,
    };
  }
}
