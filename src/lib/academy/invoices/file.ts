import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Payload } from 'payload';
import { relationId } from '@/lib/payload/ids';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';

/**
 * The bytes of an invoice's PDF.
 *
 * The route that serves a download and the mail that attaches one both need
 * the same thing, and both have to refuse a filename that tries to walk out
 * of the folder it is supposed to be in. So it is written once.
 */
export async function invoicePdf(
  payload: Payload,
  invoiceId: number | string,
): Promise<{ filename: string; bytes: Buffer } | null> {
  const invoice = (await payload
    .findByID({ collection: 'invoices', id: invoiceId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!invoice) return null;
  return fileOf(payload, invoice);
}

/** The same, when the invoice row is already in hand. */
export async function fileOf(
  payload: Payload,
  invoice: Record<string, unknown>,
): Promise<{ filename: string; bytes: Buffer } | null> {
  const fileId = relationId(invoice.file);
  if (fileId === null) return null;

  const row = (await payload
    .findByID({
      collection: 'certificateFiles',
      id: Number(fileId),
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as { filename?: unknown } | null;
  const stored = typeof row?.filename === 'string' ? path.basename(row.filename) : '';
  if (!stored) return null;

  const full = path.join(CERTIFICATE_DIR, stored);
  if (path.dirname(path.resolve(full)) !== path.resolve(CERTIFICATE_DIR)) return null;

  const bytes = await readFile(full).catch(() => null);
  if (!bytes) return null;
  return { filename: `${String(invoice.number ?? stored)}.pdf`, bytes };
}
