import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres';

/**
 * The search by words, in this database.
 *
 * `search.pages` is what every page says, a row per page and language, and
 * each server process reads it into memory. The stamp goes up with every
 * change, which is how the other processes notice. It is in the schema
 * `search` for the same reason the vectors are: the rows are derived, and
 * Payload's development push drops hand-written tables from `public`.
 *
 * `no_answer` marks the questions we have no text about.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE SCHEMA IF NOT EXISTS "search";
    CREATE SEQUENCE IF NOT EXISTS "search"."pages_stamp_seq";
    CREATE TABLE IF NOT EXISTS "search"."pages" (
      "page" varchar PRIMARY KEY,
      "collection" varchar NOT NULL,
      "locale" varchar NOT NULL,
      "documents" jsonb NOT NULL,
      "stamp" bigint NOT NULL DEFAULT nextval('"search"."pages_stamp_seq"')
    );
    CREATE INDEX IF NOT EXISTS "pages_stamp_idx" ON "search"."pages" ("stamp");
    CREATE INDEX IF NOT EXISTS "pages_collection_idx" ON "search"."pages" ("collection");

    ALTER TABLE "search_queries" ADD COLUMN "no_answer" boolean DEFAULT false;
    CREATE INDEX "search_queries_no_answer_idx" ON "search_queries" USING btree ("no_answer");`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX "search_queries_no_answer_idx";
    ALTER TABLE "search_queries" DROP COLUMN "no_answer";
    DROP TABLE IF EXISTS "search"."pages";
    DROP SEQUENCE IF EXISTS "search"."pages_stamp_seq";`);
}
