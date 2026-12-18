import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { deliverInvoice, deliverPending } from '@/lib/academy/invoices/deliver';

/**
 * Send an invoice, or everything that is waiting.
 *
 * With an `id` it sends that one, and with `force` it sends it again even if
 * it already went out: that is the "Pošaljite ponovo" button, for the day a
 * buyer says the message never arrived. Without an `id` it walks the whole
 * queue, which is what the retry button on the SEF list does.
 *
 * Administrators and editors only, like everything else about money.
 */
export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.some((role) => role === 'admin' || role === 'editor')) {
    return new Response('Not found', { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    force?: unknown;
  } | null;
  const payload = await payloadClient();

  if (body?.id !== undefined && body.id !== null && body.id !== '') {
    const outcome = await deliverInvoice(payload, String(body.id), {
      force: body.force === true,
    });
    return Response.json({
      ...outcome,
      message: outcome.ok
        ? outcome.alreadySent
          ? 'Ova faktura je već poslata.'
          : outcome.how === 'sef'
            ? `Poslato u SEF${outcome.detail ? `, oznaka ${outcome.detail}` : ''}.`
            : `Poslato e-poštom na ${outcome.detail ?? ''}.`
        : `Nije poslato: ${outcome.reason}`,
    });
  }

  const result = await deliverPending(payload);
  return Response.json({
    ok: true,
    ...result,
    message: `Poslato: ${String(result.sent)}. Čeka SEF ključ: ${String(
      result.waiting,
    )}. Nije uspelo: ${String(result.failed)}.`,
  });
}

export const dynamic = 'force-dynamic';
