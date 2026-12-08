/**
 * The document engine, liro-folio, as this site talks to it.
 *
 * It is a service of its own in the compose file, reachable only on the
 * internal network, and it draws the PDFs a visitor fills in and downloads.
 * Nothing here renders anything itself: this file posts a document and reads
 * back a file or a refusal.
 *
 * Its catalogue of document types is the engine's, not ours. A type key is
 * never invented here: it is read from `GET /v1/types` and written into the
 * `documents` row in the admin, and `pnpm folio:types` prints the catalogue
 * so the right key can be copied.
 *
 * The engine needs a licence to render. Until it has one it answers
 * `licence_refused`, and until the service is in the compose file at all
 * `engineConfigured()` is false and every page says the document cannot be
 * made yet rather than offering a button that fails.
 */

export const ENGINE_TIMEOUT_MS = 120_000;

export interface EngineIssue {
  path: string;
  message: string;
}

/** A refusal, in the shape the service documents for every endpoint. */
export class EngineError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status: number,
    readonly retryable: boolean,
    readonly issues: EngineIssue[] = [],
    readonly reason?: string,
  ) {
    super(message);
    this.name = 'EngineError';
  }

  /**
   * Whether the refusal is ours to fix or the installation's. A visitor is
   * never shown an engine error; the page says the document cannot be made
   * right now, and the server log carries the code.
   */
  get isLicence(): boolean {
    return this.code === 'licence_refused' || this.code === 'feature_not_licensed';
  }
}

export interface EngineSettings {
  baseUrl: string;
  apiKey: string;
}

/**
 * Where the engine is and the key to it. Both come from the environment:
 * `LIRO_FOLIO_URL` is the service inside the compose network, and
 * `LIRO_FOLIO_API_KEY` is one of the keys that service was started with.
 */
export function engineSettings(): EngineSettings | null {
  const baseUrl = (process.env.LIRO_FOLIO_URL ?? '').replace(/\/+$/, '');
  const apiKey = process.env.LIRO_FOLIO_API_KEY ?? '';
  if (!baseUrl || !apiKey) return null;
  return { baseUrl, apiKey };
}

export function engineConfigured(): boolean {
  return engineSettings() !== null;
}

async function readError(response: Response): Promise<EngineError> {
  let code = `http_${String(response.status)}`;
  let message = `The document engine answered ${String(response.status)}.`;
  let retryable = response.status >= 500 || response.status === 429;
  let issues: EngineIssue[] = [];
  let reason: string | undefined;

  try {
    const body = (await response.json()) as {
      error?: {
        code?: string;
        message?: string;
        retryable?: boolean;
        reason?: string;
        issues?: EngineIssue[];
      };
    };
    const error = body.error;
    if (error) {
      code = error.code ?? code;
      message = error.message ?? message;
      retryable = error.retryable ?? retryable;
      issues = Array.isArray(error.issues) ? error.issues : [];
      reason = error.reason;
    }
  } catch {
    // A refusal that is not JSON is still a refusal; the status carries it.
  }

  return new EngineError(message, code, response.status, retryable, issues, reason);
}

async function call(
  path: string,
  init: { method: 'GET' | 'POST'; body?: string; accept: string },
): Promise<Response> {
  const settings = engineSettings();
  if (!settings) {
    throw new EngineError('The document engine is not configured.', 'not_configured', 0, false);
  }

  const response = await fetch(`${settings.baseUrl}${path}`, {
    method: init.method,
    headers: {
      'X-API-Key': settings.apiKey,
      accept: init.accept,
      ...(init.body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: init.body,
    signal: AbortSignal.timeout(ENGINE_TIMEOUT_MS),
    cache: 'no-store',
  });

  if (!response.ok) throw await readError(response);
  return response;
}

export interface RenderedDocument {
  pdf: Uint8Array;
  pages: number | null;
  sha256: string | null;
  standard: string | null;
}

/**
 * One document, while the caller waits. `Accept: application/pdf` asks for
 * the bytes rather than base64 inside JSON, so nothing grows by a third on
 * the way through.
 */
export async function renderDocument(envelope: unknown): Promise<RenderedDocument> {
  const response = await call('/v1/render', {
    method: 'POST',
    body: JSON.stringify(envelope),
    accept: 'application/pdf',
  });

  const pages = Number(response.headers.get('x-liro-folio-pages') ?? '');
  return {
    pdf: new Uint8Array(await response.arrayBuffer()),
    pages: Number.isFinite(pages) && pages > 0 ? pages : null,
    sha256: response.headers.get('x-liro-folio-sha256'),
    standard: response.headers.get('x-liro-folio-standard'),
  };
}

export interface EngineType {
  key: string;
  description?: string;
  [key: string]: unknown;
}

/** The catalogue. The only honest source of a type key. */
export async function listTypes(): Promise<EngineType[]> {
  const response = await call('/v1/types', { method: 'GET', accept: 'application/json' });
  const body = (await response.json()) as EngineType[] | { types?: EngineType[] };
  return Array.isArray(body) ? body : (body.types ?? []);
}

export async function typeSchema(key: string): Promise<unknown> {
  const response = await call(`/v1/types/${encodeURIComponent(key)}/schema`, {
    method: 'GET',
    accept: 'application/json',
  });
  return response.json();
}

export async function typeExample(key: string): Promise<unknown> {
  const response = await call(`/v1/types/${encodeURIComponent(key)}/example`, {
    method: 'GET',
    accept: 'application/json',
  });
  return response.json();
}

/** Whether the service answers at all, and how much work is waiting on it. */
export async function engineHealth(): Promise<{ ok: boolean; detail: string }> {
  const settings = engineSettings();
  if (!settings) return { ok: false, detail: 'not configured' };
  try {
    const response = await fetch(`${settings.baseUrl}/health`, {
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    });
    return { ok: response.ok, detail: (await response.text()).slice(0, 200) };
  } catch (error) {
    return { ok: false, detail: error instanceof Error ? error.message : String(error) };
  }
}
