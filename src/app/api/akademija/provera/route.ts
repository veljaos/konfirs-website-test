import { verifyFile } from '@/lib/academy/documents/verify';

/**
 * "Is this the file you issued?"
 *
 * Open to anybody, because the people who check a certificate are employers
 * and registries who have no account here. The file is hashed and dropped:
 * it is never written to disk and never kept. The answer carries the number
 * and the holder's name, which are already printed on the page they are
 * holding, and nothing else.
 */
const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request): Promise<Response> {
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_BYTES) {
    return Response.json({ ok: true, found: null });
  }

  const found = await verifyFile(Buffer.from(await file.arrayBuffer()));
  return Response.json({
    ok: true,
    found: found ? { number: found.number, holderName: found.holderName } : null,
  });
}
