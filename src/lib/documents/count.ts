import { sql } from '@payloadcms/db-postgres';
import type { Payload } from 'payload';

/**
 * One more download.
 *
 * Written as one statement and not through the collection: a document keeps
 * versions, and a version for every download would bury the ones somebody
 * wrote. The newest version carries the number too, because that is what the
 * admin opens and saves back.
 */
export async function countDownload(payload: Payload, id: number): Promise<void> {
  const { drizzle } = payload.db as unknown as {
    drizzle: { execute: (query: unknown) => Promise<unknown> };
  };
  try {
    await drizzle.execute(
      sql`update documents set download_count = coalesce(download_count, 0) + 1 where id = ${id}`,
    );
    await drizzle.execute(
      sql`update _documents_v set version_download_count = coalesce(version_download_count, 0) + 1
          where parent_id = ${id} and latest`,
    );
  } catch (error) {
    // The file has been made and is on its way; the number can wait.
    payload.logger.error({ err: error }, 'download not counted');
  }
}
