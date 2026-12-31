import type { CollectionAfterChangeHook } from 'payload';
import { deliver } from '@/lib/email/transport';
import { waitlistEmail } from '@/lib/email/templates';
import { siteOrigin } from '@/lib/site';

/**
 * When a training is published, the people who asked to be told are told.
 *
 * The list is the `academy-interest` leads, which is the form that has been
 * on the Akademija home since the first round ("Javite mi kada počne"). A
 * lead is written to once: `academyNotifiedAt` is set as the message goes
 * out, so republishing a training does not send it again.
 *
 * Nothing here can break a publish: a mail server that is down must not stop
 * Veljko from putting a course out.
 */
export const notifyWaitlist: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  try {
    const now = doc as Record<string, unknown>;
    const before = previousDoc as Record<string, unknown> | undefined;
    if (now._status !== 'published' || now.comingSoon === true || now.sample === true) return doc;
    // A training can stand published as one that is coming; it has started
    // for those waiting only when that is taken off.
    if (before?._status === 'published' && before.comingSoon !== true) return doc;

    const leads = await req.payload.find({
      collection: 'leads',
      where: {
        and: [
          { kind: { equals: 'academy-interest' } },
          {
            or: [{ academyNotifiedAt: { exists: false } }, { academyNotifiedAt: { equals: null } }],
          },
        ],
      },
      limit: 500,
      depth: 0,
      overrideAccess: true,
    });

    if (!leads.docs.length) return doc;

    const url = `${siteOrigin('akademija')}/kursevi/${String(now.slug ?? '')}`;
    const message = waitlistEmail({ title: String(now.title ?? ''), url });
    const at = new Date().toISOString();

    for (const lead of leads.docs as Array<{ id: number | string; email?: string }>) {
      if (!lead.email) continue;
      await deliver({
        to: lead.email,
        subject: message.subject,
        html: message.html,
        text: message.text,
      });
      await req.payload.update({
        collection: 'leads',
        id: lead.id,
        data: { academyNotifiedAt: at } as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
    }
  } catch (error) {
    console.warn(
      '[akademija] the waitlist was not told:',
      error instanceof Error ? error.message : error,
    );
  }
  return doc;
};
