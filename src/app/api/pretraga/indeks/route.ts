import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { buildDocuments } from '@/lib/search/documents';
import { meiliConfigured, replaceAll, SEEDED_SYNONYMS, synonymsFrom } from '@/lib/search/meili';

/**
 * Rebuild the lexical index, now.
 *
 * Only the lexical half: the vectors cost real CPU and are rebuilt by
 * `pnpm reindex`, which is a command somebody runs rather than a button
 * somebody might press twice.
 */
export async function POST(): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.some((role) => role === 'admin' || role === 'editor')) {
    return new Response('Not found', { status: 404 });
  }
  if (!meiliConfigured()) {
    return Response.json({ ok: false, message: 'MEILI_HOST nije podešen.' });
  }

  const payload = await payloadClient();
  const documents = await buildDocuments(payload);
  const rows = (
    await payload
      .find({
        collection: 'searchSynonyms' as never,
        limit: 500,
        depth: 0,
        overrideAccess: true,
        pagination: false,
      })
      .catch(() => null)
  )?.docs as { term?: unknown; synonyms?: unknown; both?: unknown }[] | undefined;

  const written = await replaceAll(documents, rows?.length ? synonymsFrom(rows) : SEEDED_SYNONYMS);
  return Response.json({
    ok: written !== null,
    message:
      written === null
        ? 'Nema ključa za pisanje u indeks.'
        : `U indeksu je ${String(written)} odeljaka.`,
  });
}

export const dynamic = 'force-dynamic';
