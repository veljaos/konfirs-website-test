import type { CollectionAfterChangeHook } from 'payload';
import { deliver } from '@/lib/email/transport';
import { lessonAnswerEmail } from '@/lib/email/templates';
import { siteOrigin } from '@/lib/site';
import { refId } from '@/lib/payload/ids';

/**
 * Answering a question e-mails the learner, once.
 *
 * `notified` is what makes it once: editing an answer afterwards corrects
 * what is shown under the lesson without sending a second message. Nothing
 * here can break a save.
 */
export const notifyAnswer: CollectionAfterChangeHook = async ({ doc, req }) => {
  try {
    const row = doc as Record<string, unknown>;
    const answer = typeof row.answer === 'string' ? row.answer.trim() : '';
    if (!answer || row.notified === true) return doc;

    const learner = (await req.payload
      .findByID({ collection: 'users', id: refId(row.user), depth: 0, overrideAccess: true })
      .catch(() => null)) as { email?: string } | null;
    const lesson = (await req.payload
      .findByID({ collection: 'lessons', id: refId(row.lesson), depth: 1, overrideAccess: true })
      .catch(() => null)) as Record<string, unknown> | null;
    if (!learner?.email || !lesson) return doc;

    const course = (typeof lesson.course === 'object' ? lesson.course : null) as Record<
      string,
      unknown
    > | null;
    const message = lessonAnswerEmail({
      lessonTitle: String(lesson.title ?? ''),
      question: String(row.question ?? ''),
      answer,
      url: `${siteOrigin('akademija')}/kursevi/${String(course?.slug ?? '')}/${String(lesson.slug ?? '')}`,
    });

    await deliver({
      to: learner.email,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });

    await req.payload.update({
      collection: 'lessonQuestions',
      id: row.id as number,
      data: { notified: true, answeredAt: new Date().toISOString() } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } catch (error) {
    console.warn(
      '[akademija] the answer was not sent:',
      error instanceof Error ? error.message : error,
    );
  }
  return doc;
};
