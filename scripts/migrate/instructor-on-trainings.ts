import type { Payload } from 'payload';
import { VELJKO } from '@/lib/people';

/**
 * One-time: the trainings that exist get their predavač.
 *
 * The seed creates and never overwrites, which is right, and it means the
 * two sample trainings seeded before the field existed have nobody teaching
 * them. This attaches Veljko, creating the row if the seed has not run since
 * the collection was added.
 *
 * Safe to run twice: a training that already has a predavač is left alone.
 */
export async function instructorOnTrainings(payload: Payload): Promise<void> {
  const found = await payload.find({
    collection: 'instructors',
    where: { name: { equals: VELJKO.name } },
    limit: 1,
    overrideAccess: true,
  });

  const instructor =
    found.docs[0] ??
    (await payload.create({
      collection: 'instructors',
      data: {
        name: VELJKO.name,
        title: VELJKO.accountant,
        bio: '[PLACEHOLDER] Dve rečenice o predavaču, za stranu obuke: šta radi i zašto baš on drži ovu obuku.',
      } as never,
      overrideAccess: true,
    }));

  const courses = await payload.find({
    collection: 'courses',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  for (const course of courses.docs as unknown as Record<string, unknown>[]) {
    if (course.instructor) continue;
    await payload.update({
      collection: 'courses',
      id: course.id as string | number,
      data: { instructor: instructor.id } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.log(`  predavač je upisan na obuku „${String(course.title ?? course.id)}”`);
  }
}
