/**
 * Talking to the document worker.
 *
 * The worker is Python, Chrome and the drawing code Veljko approved, in its
 * own container (`documents/`). It draws a Sertifikat or a Potvrda from a
 * data object, and it judges a signed PDF with pyHanko against the Serbian
 * qualified roots. Both live there rather than here because both are the
 * kind of work that would drift if it were rewritten in another language:
 * one is a drawing, the other is a signature library.
 */

export const WORKER_TIMEOUT_MS = 60_000;

export type DocumentKind = 'certificate' | 'confirmation';
export type DocumentLanguage = 'sr-Latn' | 'sr-Cyrl' | 'en';

export const DOCUMENT_LANGUAGES: readonly DocumentLanguage[] = ['sr-Latn', 'sr-Cyrl', 'en'];

export interface RenderRequest {
  kind: DocumentKind;
  lang: DocumentLanguage;
  data: Record<string, unknown>;
  png?: boolean;
  /**
   * Files put inside the PDF before it is signed. The Sertifikat carries its
   * Open Badge this way, so whoever has the file has the credential.
   */
  attachments?: { name: string; data: string }[];
}

export type RenderResult =
  | { ok: true; pdf: Buffer; png?: Buffer }
  | { ok: false; reason: 'not-configured' | 'unreachable' | 'render'; detail?: string };

export interface SignatureVerdict {
  ok: boolean;
  reason?: string;
  detail?: string;
  intact?: boolean;
  trusted?: boolean;
  coversWholeDocument?: boolean;
  contentMatched?: boolean;
  timestamped?: boolean;
  summary?: string;
  signedAt?: string | null;
  signer?: { subject?: string; serialNumber?: string | null; commonName?: string | null };
}

export function documentsConfigured(): boolean {
  return Boolean(process.env.AKADEMIJA_DOCUMENTS_URL);
}

async function call(path: string, body: unknown): Promise<Response | { error: string }> {
  const base = process.env.AKADEMIJA_DOCUMENTS_URL;
  if (!base) return { error: 'not-configured' };
  try {
    return await fetch(`${base.replace(/\/$/, '')}${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(process.env.AKADEMIJA_DOCUMENTS_API_KEY
          ? { authorization: `Bearer ${process.env.AKADEMIJA_DOCUMENTS_API_KEY}` }
          : {}),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(WORKER_TIMEOUT_MS),
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'unreachable' };
  }
}

export async function renderDocument(request: RenderRequest): Promise<RenderResult> {
  const response = await call('/render', request);
  if ('error' in response) {
    return response.error === 'not-configured'
      ? { ok: false, reason: 'not-configured' }
      : { ok: false, reason: 'unreachable', detail: response.error };
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    return { ok: false, reason: 'render', detail: detail.slice(0, 4000) };
  }
  const answer = (await response.json()) as { pdf?: string; png?: string };
  if (!answer.pdf) return { ok: false, reason: 'render', detail: 'the worker sent no document' };
  return {
    ok: true,
    pdf: Buffer.from(answer.pdf, 'base64'),
    ...(answer.png ? { png: Buffer.from(answer.png, 'base64') } : {}),
  };
}

export async function validateSignedPdf(options: {
  pdf: Buffer | Uint8Array;
  /** What we drew, so the worker can compare the text of the pages. */
  unsigned?: Buffer | Uint8Array | null;
  expectSerial?: string | null;
  expectCommonName?: string | null;
}): Promise<SignatureVerdict> {
  const response = await call('/validate', {
    pdf: Buffer.from(options.pdf).toString('base64'),
    unsigned: options.unsigned ? Buffer.from(options.unsigned).toString('base64') : null,
    expectSerial: options.expectSerial ?? null,
    expectCommonName: options.expectCommonName ?? null,
  });
  if ('error' in response) {
    return {
      ok: false,
      reason: response.error === 'not-configured' ? 'not-configured' : 'unreachable',
      detail: response.error,
    };
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    return { ok: false, reason: 'unreadable', detail: detail.slice(0, 2000) };
  }
  return (await response.json()) as SignatureVerdict;
}
