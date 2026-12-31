import { fileOf } from '@/lib/academy/invoices/file';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';

/**
 * The contract a private buyer was sent, for whoever lost the message. It is
 * the same file, not a new drawing: what counts is what they were given.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ number: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('signInFirst', { status: 401 });
  const { number } = await params;
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { proformaNumber: { equals: number } },
        ...(viewer.roles.includes('admin') ? [] : [{ user: { equals: viewer.id } }]),
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const order = docs[0] as { right?: { contractFile?: unknown } | null } | undefined;
  const file = order?.right?.contractFile
    ? await fileOf(payload, { file: order.right.contractFile, number: `ugovor-${number}` })
    : null;
  if (!file) return new Response('notFound', { status: 404 });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${file.filename}"`,
      'cache-control': 'private, no-store',
    },
  });
}
