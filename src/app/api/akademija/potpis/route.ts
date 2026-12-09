import { currentViewer } from '@/lib/auth/viewer';
import { acceptSignedZip, packJobs, pendingJobs } from '@/lib/academy/documents/signing';

/**
 * The two ends of the signing round trip.
 *
 * `GET` hands out the ZIP of unsigned documents; `POST` takes the signed ZIP
 * back and answers with what happened to each file. Both are for an
 * administrator and nobody else: these are documents that have not been
 * released yet, and the second one is the only door through which a document
 * becomes valid.
 */

export async function GET(): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin')) return new Response('Not found', { status: 404 });

  const jobs = await pendingJobs();
  if (!jobs.length) return Response.json({ ok: true, count: 0 });

  const zip = packJobs(jobs);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(new Uint8Array(zip), {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="za-potpis-${day}.zip"`,
      'content-length': String(zip.byteLength),
      'cache-control': 'private, no-store',
    },
  });
}

export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin')) return new Response('Not found', { status: 404 });

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ ok: false, error: 'No ZIP was uploaded.' }, { status: 400 });
  }
  if (file.size > 64 * 1024 * 1024) {
    return Response.json({ ok: false, error: 'That ZIP is too large.' }, { status: 413 });
  }

  const results = await acceptSignedZip(Buffer.from(await file.arrayBuffer()));
  return Response.json({ ok: true, results });
}
