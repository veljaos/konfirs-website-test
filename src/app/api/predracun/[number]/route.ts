import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { currentViewer } from '@/lib/auth/viewer';
import { issueProforma } from '@/lib/academy/invoices/issue';
import { payloadClient } from '@/lib/payload/client';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';
import { relationId } from '@/lib/payload/ids';

/**
 * The pro forma as a file.
 *
 * Liro Folio drew it: the layout, the totals and the IPS QR are all its
 * work, which is why this route only finds the invoice and hands the file
 * over. Only the buyer gets their own, and staff get any.
 *
 * An order whose pro forma was never drawn gets one here, so a link that was
 * sent before the engine was reachable still works afterwards.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('signInFirst', { status: 401 });

  const { number } = await params;
  const staff = viewer.roles.includes('admin') || viewer.roles.includes('editor');
  const payload = await payloadClient();

  const found = await payload.find({
    collection: 'invoices',
    where: {
      and: [{ number: { equals: number } }, ...(staff ? [] : [{ user: { equals: viewer.id } }])],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  let invoice = found.docs[0] as unknown as Record<string, unknown> | undefined;

  if (!invoice) {
    // The number may be an order's pro forma that has not been drawn yet.
    const orders = await payload.find({
      collection: 'orders',
      where: {
        and: [
          { proformaNumber: { equals: number } },
          ...(staff ? [] : [{ user: { equals: viewer.id } }]),
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const order = orders.docs[0] as { id?: number | string } | undefined;
    if (!order?.id) return new Response('notFound', { status: 404 });

    const issued = await issueProforma(order.id);
    if (!issued.ok) {
      return new Response(
        issued.reason === 'not-configured'
          ? 'The invoice engine is not configured (LIRO_FOLIO_URL).'
          : 'The pro forma could not be drawn.',
        { status: 503 },
      );
    }
    invoice = (await payload.findByID({
      collection: 'invoices',
      id: issued.id,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>;
  }

  const fileId = relationId(invoice.file);
  if (fileId === null) return new Response('notFound', { status: 404 });

  const row = (await payload
    .findByID({
      collection: 'certificateFiles',
      id: Number(fileId),
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as { filename?: unknown } | null;
  const filename = typeof row?.filename === 'string' ? path.basename(row.filename) : '';
  if (!filename) return new Response('notFound', { status: 404 });

  const full = path.join(CERTIFICATE_DIR, filename);
  if (path.dirname(path.resolve(full)) !== path.resolve(CERTIFICATE_DIR)) {
    return new Response('notFound', { status: 404 });
  }
  const bytes = await readFile(full).catch(() => null);
  if (!bytes) return new Response('notFound', { status: 404 });

  return new Response(new Uint8Array(bytes), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${String(invoice.number)}.pdf"`,
      'content-length': String(bytes.byteLength),
      'cache-control': 'private, no-store',
    },
  });
}
