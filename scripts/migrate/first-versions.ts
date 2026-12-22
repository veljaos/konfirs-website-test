import type { Payload } from 'payload';
import { KEEPS_HISTORY } from '../../src/payload/history';

/**
 * What stands today, written down as the first version.
 *
 * Payload keeps the state after each change, not the one before it. On a
 * database that is older than the history, the first new price would then
 * have nothing under it to go back to. So every document that keeps its
 * versions and has none gets one, saved exactly as it is.
 */
export async function firstVersions(payload: Payload): Promise<void> {
  const context = { skipRevalidate: true };
  let written = 0;

  for (const collection of KEEPS_HISTORY) {
    const { docs } = await payload.find({
      collection: collection as never,
      limit: 0,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    });
    for (const { id } of docs as { id: number }[]) {
      const { totalDocs } = await payload.countVersions({
        collection: collection as never,
        where: { parent: { equals: id } },
        overrideAccess: true,
      });
      if (totalDocs) continue;
      try {
        await payload.update({
          collection: collection as never,
          id,
          data: {} as never,
          depth: 0,
          overrideAccess: true,
          context,
        });
        written += 1;
      } catch (error) {
        // An old row that would not pass today's checks. It is left as it
        // is, and named, because nothing else is wrong with it.
        console.warn(`  ${collection} ${String(id)}: bez prve verzije, ${String(error)}`);
      }
    }
  }

  for (const { slug } of payload.config.globals) {
    if (slug.startsWith('payload-')) continue;
    const { totalDocs } = await payload.countGlobalVersions({
      global: slug as never,
      overrideAccess: true,
    });
    if (totalDocs) continue;
    await payload.updateGlobal({
      slug: slug as never,
      data: {} as never,
      depth: 0,
      overrideAccess: true,
      context,
    });
    written += 1;
  }

  console.log(
    written
      ? `  Zapisano početno stanje za ${String(written)} dokumenata i podešavanja.`
      : '  Sve već ima bar jednu verziju.',
  );
}
