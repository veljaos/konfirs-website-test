import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { rebuild } from '@/lib/search/store';

/**
 * Read the whole index again from the content, now.
 *
 * Only the words: the vectors cost real CPU and are rebuilt by
 * `pnpm reindex`, which is a command somebody runs rather than a button
 * somebody might press twice.
 */
export async function POST(): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.some((role) => role === 'admin' || role === 'editor')) {
    return new Response('Not found', { status: 404 });
  }

  const written = await rebuild(await payloadClient());
  return Response.json({
    ok: written !== null,
    message:
      written === null
        ? 'Tabela za pretragu ne postoji. Pokrenite migracije.'
        : `U indeksu je ${String(written)} odeljaka.`,
  });
}

export const dynamic = 'force-dynamic';
