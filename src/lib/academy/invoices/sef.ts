/**
 * The system of electronic invoices (SEF).
 *
 * A company registered in SEF must receive its invoices through SEF, and
 * must not be sent a PDF instead. So two questions are asked here: is this
 * PIB registered, and, when it is, send the invoice there.
 *
 * Konfirs's SEF key is Veljko's to get. Until `SEF_API_KEY` is set, every
 * call answers from the mock: a `registered: null` that says "not asked",
 * and a send that refuses. The admin shows the branch as unavailable rather
 * than guessing, because guessing wrong means an invoice nobody receives.
 */

export const SEF_BASE = process.env.SEF_API_URL ?? 'https://efaktura.mfin.gov.rs/api/publicApi';

export interface SefCheck {
  /** true, false, or null when SEF was not asked. */
  registered: boolean | null;
  checkedAt: string;
  detail?: string;
}

export function sefConfigured(): boolean {
  return Boolean(process.env.SEF_API_KEY);
}

/** Is this PIB registered in SEF? */
export async function isRegisteredInSef(pib: string): Promise<SefCheck> {
  const checkedAt = new Date().toISOString();
  const clean = pib.replace(/\D/g, '');
  if (clean.length !== 9) return { registered: null, checkedAt, detail: 'That is not a PIB.' };
  if (!sefConfigured()) {
    return { registered: null, checkedAt, detail: 'SEF_API_KEY is not set, so SEF was not asked.' };
  }

  try {
    const response = await fetch(
      `${SEF_BASE}/Company/CheckIfCompanyRegisteredOnEfakturaPublic?Vat=${encodeURIComponent(clean)}`,
      {
        headers: { ApiKey: String(process.env.SEF_API_KEY) },
        signal: AbortSignal.timeout(15_000),
      },
    );
    if (!response.ok) {
      return { registered: null, checkedAt, detail: `SEF answered ${String(response.status)}.` };
    }
    // The public endpoint answers with a plain boolean.
    const text = (await response.text()).trim().toLowerCase();
    if (text === 'true' || text === 'false') {
      return { registered: text === 'true', checkedAt };
    }
    const parsed = JSON.parse(text) as unknown;
    return { registered: Boolean(parsed), checkedAt };
  } catch (error) {
    return {
      registered: null,
      checkedAt,
      detail: error instanceof Error ? error.message : 'SEF could not be reached.',
    };
  }
}

export type SefSendResult =
  | { ok: true; sefId: string }
  | { ok: false; reason: 'not-configured' | 'refused' | 'unreachable'; detail?: string };

/**
 * Send an invoice to SEF.
 *
 * The UBL document is built by the caller; this only carries it. Without a
 * key it refuses rather than pretending, so nothing is ever recorded as sent
 * when it was not.
 */
export async function sendToSef(ubl: string): Promise<SefSendResult> {
  if (!sefConfigured()) return { ok: false, reason: 'not-configured' };
  try {
    const response = await fetch(`${SEF_BASE}/sales-invoice/ubl`, {
      method: 'POST',
      headers: { ApiKey: String(process.env.SEF_API_KEY), 'content-type': 'application/xml' },
      body: ubl,
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      return { ok: false, reason: 'refused', detail: (await response.text()).slice(0, 2000) };
    }
    const answer = (await response.json().catch(() => ({}))) as { InvoiceId?: unknown };
    return { ok: true, sefId: String(answer.InvoiceId ?? '') };
  } catch (error) {
    return {
      ok: false,
      reason: 'unreachable',
      detail: error instanceof Error ? error.message : undefined,
    };
  }
}
