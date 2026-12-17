import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { issueDueFinals } from '@/lib/academy/invoices/finals';

/**
 * Issue the final invoices that are due, now.
 *
 * A job does this every morning. This is the same work on demand, for the
 * two times that matters: the server was down when the job should have run,
 * and somebody wants to see what it would do before trusting it. A `day` in
 * the body asks for the invoices that were due as of that day.
 *
 * Administrators and editors only, like everything else about money.
 */
export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.some((role) => role === 'admin' || role === 'editor')) {
    return new Response('Not found', { status: 404 });
  }

  // "As of" a day, so a run that was missed can be caught up without
  // pretending today is the day the training was held.
  const body = (await request.json().catch(() => null)) as { day?: unknown } | null;
  const day =
    typeof body?.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.day) ? body.day : undefined;

  const payload = await payloadClient();
  const result = await issueDueFinals(payload, day);
  return Response.json({
    ok: true,
    ...result,
    message: `Izdato konačnih faktura: ${String(result.issued)}. Preskočeno: ${String(
      result.skipped,
    )}. Nije uspelo: ${String(result.failed)}.`,
  });
}

export const dynamic = 'force-dynamic';
