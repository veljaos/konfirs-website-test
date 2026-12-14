/**
 * Talking to Liro Folio, which prints the invoices.
 *
 * The engine computes nothing: every figure reaches it as the string that
 * will be printed. What it does is lay the document out, validate the IPS
 * payload against the National Bank's annex, and give back a PDF/A.
 */

export const FOLIO_TIMEOUT_MS = 60_000;

export type FolioResult =
  | { ok: true; pdf: Buffer; pages: number; sha256: string }
  | { ok: false; reason: 'not-configured' | 'unreachable' | 'refused'; detail?: string };

export function folioConfigured(): boolean {
  return Boolean(process.env.LIRO_FOLIO_URL);
}

export async function renderInvoice(document: Record<string, unknown>): Promise<FolioResult> {
  const base = process.env.LIRO_FOLIO_URL;
  if (!base) return { ok: false, reason: 'not-configured' };

  let response: Response;
  try {
    response = await fetch(`${base.replace(/\/$/, '')}/v1/render`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/pdf',
        ...(process.env.LIRO_FOLIO_API_KEY
          ? { authorization: `Bearer ${process.env.LIRO_FOLIO_API_KEY}` }
          : {}),
      },
      body: JSON.stringify(document),
      signal: AbortSignal.timeout(FOLIO_TIMEOUT_MS),
    });
  } catch (error) {
    return {
      ok: false,
      reason: 'unreachable',
      detail: error instanceof Error ? error.message : undefined,
    };
  }

  if (!response.ok) {
    // Liro Folio names the field it would not accept, which is the one thing
    // worth keeping out of a failure: it says what to fix.
    const detail = await response.text().catch(() => '');
    return { ok: false, reason: 'refused', detail: detail.slice(0, 4000) };
  }

  return {
    ok: true,
    pdf: Buffer.from(await response.arrayBuffer()),
    pages: Number(response.headers.get('x-liro-folio-pages') ?? 0),
    sha256: response.headers.get('x-liro-folio-sha256') ?? '',
  };
}
