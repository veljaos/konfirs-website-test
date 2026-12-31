import { currentViewer } from '@/lib/auth/viewer';
import { renderInvoice } from '@/lib/commerce/folio';
import { buildEnvelope } from '@/lib/documents/envelope';
import { printedBlocks } from '@/lib/legal/print';
import { fillLegal } from '@/lib/legal/text';
import { legalValues } from '@/lib/legal/values';
import { payloadClient } from '@/lib/payload/client';
import { slugify } from '@/lib/slug';

/**
 * A legal text or a document of the firm, drawn for an administrator to read
 * on paper or sign. Nothing is kept: the row is the original.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ collection: string; id: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin')) return new Response('notFound', { status: 404 });
  const { collection, id } = await params;
  if ((collection !== 'legalTexts' && collection !== 'firmDocuments') || !/^\d+$/.test(id)) {
    return new Response('notFound', { status: 404 });
  }

  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection, id: Number(id), depth: 0, draft: true, overrideAccess: true })
    .catch(() => null)) as unknown as Record<string, unknown> | null;
  if (!row) return new Response('notFound', { status: 404 });

  const values =
    collection === 'legalTexts' && row._status === 'published' && row.values
      ? (row.values as Record<string, string>)
      : await legalValues(payload);
  const text = (value: unknown) =>
    typeof value === 'string' ? fillLegal(value, values).trim() : '';
  const title = text(row.title);
  const drawn = await renderInvoice(
    buildEnvelope(
      {
        type: 'contract.agreement',
        fields: [],
        body: printedBlocks({
          title,
          lead: text(row.lead),
          articles: (Array.isArray(row.articles)
            ? (row.articles as Record<string, unknown>[])
            : []
          ).map((one) => ({ heading: text(one.heading), text: text(one.text) })),
          signatures: text(row.signatures).split('\n').filter(Boolean),
        }),
        letterhead: false,
      },
      {},
      { show: true, line: [values.firma, title].filter(Boolean).join(', ') },
    ),
  );
  if (!drawn.ok) {
    return new Response(
      drawn.reason === 'not-configured'
        ? 'Liro Folio nije podešen, pa dokument ne može da se nacrta.'
        : `Liro Folio nije nacrtao dokument: ${drawn.detail ?? drawn.reason}`,
      { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } },
    );
  }
  return new Response(new Uint8Array(drawn.pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${slugify(title)}.pdf"`,
      'cache-control': 'private, no-store',
    },
  });
}
