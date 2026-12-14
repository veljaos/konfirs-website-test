import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { matchPayment } from '@/lib/academy/invoices/payments';
import { readCsv, readXlsx, type StatementMapping } from '@/lib/academy/invoices/import';

/**
 * Payments, from the admin.
 *
 * Two ways in and one way through: a payment entered by hand and a payment
 * read out of a statement both become a row, and both are matched by the
 * same code. Nothing here guesses: a payment that does not match waits for
 * a person.
 */

function say(result: Awaited<ReturnType<typeof matchPayment>>): string {
  if (result.ok) {
    const how = result.by === 'reference' ? 'the reference' : 'the amount and the PIB';
    return result.invoice
      ? `Matched by ${how}. Advance invoice ${result.invoice} issued and the e-mail sent.`
      : `Matched by ${how}.`;
  }
  switch (result.reason) {
    case 'no-match':
      return 'Nothing matches this payment. It stays in the queue.';
    case 'already-paid':
      return 'That order was already paid. The payment is linked to it, and nothing else happened.';
    case 'partial':
      return `That is less than the order's amount (${result.detail ?? ''}). A person decides what to do.`;
    case 'excess':
      return `That is more than the order's amount (${result.detail ?? ''}). A person decides what to do.`;
    default:
      return 'That did not work.';
  }
}

export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.some((role) => role === 'admin' || role === 'editor')) {
    return new Response('Not found', { status: 404 });
  }

  const payload = await payloadClient();
  const type = request.headers.get('content-type') ?? '';

  // A statement file: read it with the account's saved mapping, write a row
  // per line, and try to match each one.
  if (type.includes('multipart/form-data')) {
    const form = await request.formData();
    const file = form.get('file');
    const accountId = Number(form.get('account'));
    if (!(file instanceof File) || !Number.isInteger(accountId)) {
      return Response.json(
        { ok: false, message: 'A file and an account, please.' },
        { status: 400 },
      );
    }

    const account = (await payload
      .findByID({ collection: 'bankAccounts', id: accountId, depth: 0, overrideAccess: true })
      .catch(() => null)) as { statementMapping?: StatementMapping } | null;
    if (!account) return Response.json({ ok: false, message: 'No such account.' }, { status: 404 });

    const mapping = account.statementMapping ?? {};
    const bytes = Buffer.from(await file.arrayBuffer());
    const rows = file.name.toLowerCase().endsWith('.xlsx')
      ? await readXlsx(bytes, mapping)
      : readCsv(bytes.toString('utf8'), mapping);

    const batch = `${new Date().toISOString()}-${file.name}`;
    let written = 0;
    let matched = 0;

    for (const row of rows) {
      if (!row.amount || !row.receivedOn) continue;
      const created = await payload.create({
        collection: 'payments',
        data: {
          receivedOn: row.receivedOn,
          amount: row.amount,
          payerName: row.payerName,
          payerAccount: row.payerAccount,
          model: row.model ?? '97',
          reference: row.reference,
          purpose: row.purpose,
          status: 'unmatched',
          importBatch: batch,
        } as never,
        overrideAccess: true,
      });
      written += 1;
      const outcome = await matchPayment(Number(created.id));
      if (outcome.ok) matched += 1;
    }

    await payload.create({
      collection: 'paymentImports',
      data: { batch, account: accountId, rows: written, matched } as never,
      overrideAccess: true,
    });

    return Response.json({
      ok: true,
      message: `${String(written)} payments read, ${String(matched)} matched.`,
      rows: written,
      matched,
    });
  }

  const body = (await request.json().catch(() => null)) as {
    action?: string;
    payment?: unknown;
  } | null;
  const paymentId = Number(body?.payment);
  if (!Number.isInteger(paymentId)) {
    return Response.json({ ok: false, message: 'Which payment?' }, { status: 400 });
  }

  if (body?.action === 'ignore') {
    await payload.update({
      collection: 'payments',
      id: paymentId,
      data: { status: 'ignored' },
      overrideAccess: true,
    });
    return Response.json({ ok: true, message: 'Marked as not ours.' });
  }

  if (body?.action === 'match') {
    const result = await matchPayment(paymentId);
    return Response.json({ ok: result.ok, message: say(result) });
  }

  return Response.json({ ok: false, message: 'Unknown action.' }, { status: 400 });
}

export const dynamic = 'force-dynamic';
