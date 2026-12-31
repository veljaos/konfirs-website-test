import type { Payload } from 'payload';

/**
 * Changes of text run after every change of shape.
 *
 * A data migration reads content through Payload, and Payload asks the
 * database for every column the code knows today. So a data migration from
 * round seven, run on a database that has not yet been given round eleven's
 * columns, stops the deploy: on a fresh database that is every one of them,
 * and on an old one it is every one that comes before the newest column.
 *
 * So a data migration does not work where it stands in the list. It says
 * what it wants done, and the last file in `src/migrations` does all of it,
 * in order, once the shape is complete. A database that ran one of them in
 * an earlier deploy does not run it again, because Payload never calls it.
 *
 * If a deploy stops half way, the ones already called are remembered by
 * Payload as done. `pnpm migrate:data` runs the whole list by hand, and is
 * safe to run at any time.
 */
type Step = { name: string; run: (payload: Payload) => Promise<void> };

const waiting: Step[] = [];

/**
 * `before` is for a step that fills what every page needs in order to be
 * saved at all: it goes ahead of the texts of earlier rounds, which on an old
 * database are still waiting.
 */
export function atTheEnd(name: string, run: Step['run'], { before = false } = {}): void {
  if (before) waiting.unshift({ name, run });
  else waiting.push({ name, run });
}

export async function runWaiting(payload: Payload): Promise<void> {
  for (let step = waiting.shift(); step; step = waiting.shift()) {
    payload.logger.info(`Tekst: ${step.name}`);
    await step.run(payload);
  }
}
