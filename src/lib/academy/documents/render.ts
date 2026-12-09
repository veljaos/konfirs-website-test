import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Talking to the Akademija document engine.
 *
 * The engine is Typst behind a small service of our own, on the internal
 * network. It is deliberately dumb: it takes a template, some data and some
 * files, and returns a PDF. Everything about what a certificate *is* lives
 * here, in the application, so a change of design is a change of template and
 * nothing else.
 */

export const TYPST_TIMEOUT_MS = 25_000;

export interface RenderRequest {
  source: string;
  /** Values the template reads from `sys.inputs`. */
  data: Record<string, unknown>;
  /** Files written beside the template: `qr.svg`, a mark, a signature image. */
  files?: Record<string, Buffer | Uint8Array>;
  /** `a-2b` for a Potvrda; left out for a Sertifikat. */
  standard?: 'a-2b' | null;
}

export type RenderResult =
  | { ok: true; pdf: Buffer }
  | { ok: false; reason: 'not-configured' | 'unreachable' | 'template'; detail?: string };

export function typstConfigured(): boolean {
  return Boolean(process.env.AKADEMIJA_TYPST_URL);
}

export async function renderDocument(request: RenderRequest): Promise<RenderResult> {
  const base = process.env.AKADEMIJA_TYPST_URL;
  if (!base) return { ok: false, reason: 'not-configured' };

  const files: Record<string, string> = {};
  for (const [name, bytes] of Object.entries(request.files ?? {})) {
    files[name] = Buffer.from(bytes).toString('base64');
  }

  let response: Response;
  try {
    response = await fetch(`${base.replace(/\/$/, '')}/render`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(process.env.AKADEMIJA_TYPST_API_KEY
          ? { 'x-api-key': process.env.AKADEMIJA_TYPST_API_KEY }
          : {}),
      },
      body: JSON.stringify({
        source: request.source,
        inputs: { data: JSON.stringify(request.data) },
        files,
        standard: request.standard ?? null,
      }),
      signal: AbortSignal.timeout(TYPST_TIMEOUT_MS),
    });
  } catch (error) {
    return {
      ok: false,
      reason: 'unreachable',
      detail: error instanceof Error ? error.message : undefined,
    };
  }

  if (!response.ok) {
    // The engine answers a broken template with the compiler's own message,
    // which names the line. That goes straight back to whoever is editing.
    const detail = await response.text().catch(() => '');
    return { ok: false, reason: 'template', detail: detail.slice(0, 4000) };
  }

  return { ok: true, pdf: Buffer.from(await response.arrayBuffer()) };
}

const BUILT_IN = path.join(process.cwd(), 'src/lib/academy/documents/templates');

/** The two templates that ship with the platform. */
export async function builtInTemplate(name: 'potvrda' | 'sertifikat'): Promise<string> {
  return readFile(path.join(BUILT_IN, `${name}.typ`), 'utf8');
}
