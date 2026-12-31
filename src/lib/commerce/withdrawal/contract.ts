import type { BasePayload, Payload } from 'payload';
import { academySettings } from '@/lib/academy/settings';
import { fileOf } from '@/lib/academy/invoices/file';
import { billingDetails } from '@/lib/commerce/billing';
import { renderInvoice } from '@/lib/commerce/folio';
import { buildEnvelope } from '@/lib/documents/envelope';
import { deliver } from '@/lib/email/transport';
import { contractEmail } from '@/lib/email/templates';
import { refId, relationId } from '@/lib/payload/ids';
import { rightOf, wordsFor } from './purchase';
import { withdrawalSettings } from './settings';
import { PURCHASE_FIELDS } from './words';

type Row = Record<string, unknown>;

/**
 * The contract a private buyer gets: what was agreed, the notice about the
 * right to withdraw, the prescribed form, and what they ticked, word for word.
 *
 * It is what the law calls a durable medium, and access to a training waits
 * for it. So it is drawn once, kept, and tried again until the mail service
 * takes it; the reason it has not gone yet stands on the order.
 */
export async function sendContract(
  payload: BasePayload,
  orderId: number | string,
): Promise<{ ok: boolean; problem?: string }> {
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  if (!order) return { ok: false, problem: 'Porudžbine nema.' };
  const right = rightOf(order);
  if (!right.applies || right.contractSentAt) return { ok: true };

  const done = await draw(payload as Payload, order).catch((error: unknown) => ({
    problem: error instanceof Error ? error.message : 'Nije uspelo.',
  }));
  const problem = 'problem' in done ? done.problem : null;
  await payload.update({
    collection: 'orders',
    id: orderId,
    data: {
      right: {
        ...(order.right as Row),
        contractProblem: problem?.slice(0, 500) ?? null,
        ...('file' in done ? { contractFile: done.file } : {}),
        ...(problem ? {} : { contractSentAt: new Date().toISOString() }),
      },
    } as never,
    overrideAccess: true,
  });
  if (problem) {
    payload.logger.error(`The contract for order ${String(orderId)} did not go out: ${problem}`);
  }
  return problem ? { ok: false, problem } : { ok: true };
}

async function draw(
  payload: Payload,
  order: Row,
): Promise<{ problem: string; file?: number } | { file: number }> {
  const settings = await withdrawalSettings('sr', { payload });
  if (!settings.contract.length || !settings.notice) {
    return { problem: 'Ugovor ili obaveštenje o odustanku nisu upisani.' };
  }
  const user = (await payload.findByID({
    collection: 'users',
    id: refId(order.user),
    depth: 0,
    overrideAccess: true,
  })) as unknown as { email?: string };
  if (!user.email) return { problem: 'Kupac nema imejl adresu.' };

  const words = wordsFor({
    billing: await billingDetails(),
    sellerEmail: (await academySettings()).senderEmail,
    settings,
    order,
    buyerEmail: user.email,
  });
  const number = words.broj || String(order.id);
  const right = (order.right ?? {}) as Row;

  // Drawn before and not sent: the same paper goes, not a second one.
  const before = await fileOf(payload, { file: right.contractFile, number: `ugovor-${number}` });
  const rendered = before
    ? null
    : await renderInvoice(
        buildEnvelope(
          {
            type: 'contract.agreement',
            fields: [
              ...PURCHASE_FIELDS,
              { name: 'obavestenje', label: 'Obaveštenje', kind: 'textarea', required: false },
            ],
            body: [
              ...settings.contract,
              ...(settings.form.length
                ? [{ kind: 'page' as const, text: '' }, ...settings.form]
                : []),
            ],
            letterhead: false,
          },
          // The notice exactly as this buyer saw it, not as it reads today.
          { ...words, obavestenje: String(right.noticeText ?? '') },
          { show: true, line: `${words.prodavac}, ${words.prodavac_imejl}` },
        ),
      );
  if (rendered && !rendered.ok) {
    return {
      problem:
        rendered.reason === 'not-configured'
          ? 'Liro Folio nije podešen, pa ugovor ne može da se nacrta.'
          : `Liro Folio: ${rendered.detail ?? rendered.reason}`,
    };
  }

  const name = `ugovor-${number}.pdf`;
  let file = relationId(right.contractFile);
  if (rendered) {
    const made = await payload.create({
      collection: 'certificateFiles',
      data: { sha256: rendered.sha256 },
      file: {
        data: rendered.pdf,
        name,
        mimetype: 'application/pdf',
        size: rendered.pdf.byteLength,
      },
      overrideAccess: true,
    });
    file = made.id;
  }

  if (file === null) return { problem: 'Ugovor nije sačuvan.' };

  const message = contractEmail({
    number,
    title: words.sta,
    consent: words.saglasnost || null,
    opensOn: words.otvara_se || null,
    lastDay: words.poslednji_dan,
    page: `https://${words.strana}`,
  });
  const sent = await deliver({
    to: user.email,
    subject: message.subject,
    html: message.html,
    text: message.text,
    tag: 'ugovor',
    attachments: [{ filename: name, content: rendered?.pdf ?? before?.bytes ?? Buffer.alloc(0) }],
  });
  return sent.delivered
    ? { file }
    : { file, problem: `Pošta ga nije primila: ${sent.error ?? 'nepoznato'}` };
}
