import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

/**
 * The passages and their vectors: the semantic half of the search.
 *
 * Written by hand rather than generated, because Payload has no vector field
 * and this is not a collection: the rows are derived from the content, they
 * are rewritten whole by `pnpm reindex`, and nobody edits them.
 *
 * 1024 dimensions is bge-m3's dense vector. The number is also in
 * `lib/search/embed.ts`; if the model is ever changed, both move together or
 * every query silently returns nothing.
 *
 * The index is HNSW with cosine distance, which is what the vectors are
 * normalised for. It is built on an empty table, so it costs nothing here
 * and keeps itself up to date as rows arrive.
 *
 * It lives in a schema of its own, `search`, and not in `public`. Payload
 * runs drizzle's push in development, which makes the database match the
 * collections and drops what is not in them: a hand-written table in
 * `public` is deleted the next time anybody starts the development server,
 * and the search then silently has no vectors. A separate schema is outside
 * what push manages, so the table survives.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    -- pgvector may already be installed, and installing it is an
    -- administrator's job rather than the application's: the role the
    -- application runs as usually may not. So it is created when it can be
    -- and demanded when it cannot, with a sentence that says what to do.
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        BEGIN
          CREATE EXTENSION vector;
        EXCEPTION WHEN insufficient_privilege THEN
          RAISE EXCEPTION 'pgvector nije instaliran u ovoj bazi. Pokrenite, kao superkorisnik: CREATE EXTENSION vector;';
        END;
      END IF;
    END $$;

    CREATE SCHEMA IF NOT EXISTS "search";

    CREATE TABLE IF NOT EXISTS "search"."chunks" (
      "id" bigserial PRIMARY KEY,
      "document_id" varchar NOT NULL,
      "collection" varchar NOT NULL,
      "site" varchar NOT NULL,
      "locale" varchar NOT NULL,
      "title" varchar NOT NULL,
      "path" varchar NOT NULL,
      "access" varchar NOT NULL DEFAULT 'public',
      "position" integer NOT NULL DEFAULT 0,
      "text" text NOT NULL,
      "vector" vector(1024) NOT NULL,
      "updated_at" timestamptz NOT NULL DEFAULT now()
    );

    CREATE UNIQUE INDEX IF NOT EXISTS "chunks_document_position_idx"
      ON "search"."chunks" ("document_id", "position");
    CREATE INDEX IF NOT EXISTS "chunks_site_locale_idx"
      ON "search"."chunks" ("site", "locale");
    CREATE INDEX IF NOT EXISTS "chunks_vector_idx"
      ON "search"."chunks" USING hnsw ("vector" vector_cosine_ops);
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "search"."chunks";`);
}
