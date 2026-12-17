import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_search_questions_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TABLE "search_questions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ask" varchar NOT NULL,
  	"expect" varchar NOT NULL,
  	"site" "enum_search_questions_site" DEFAULT 'www' NOT NULL,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "search_questions_id" integer;
  CREATE INDEX "search_questions_site_idx" ON "search_questions" USING btree ("site");
  CREATE INDEX "search_questions_updated_at_idx" ON "search_questions" USING btree ("updated_at");
  CREATE INDEX "search_questions_created_at_idx" ON "search_questions" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_questions_fk" FOREIGN KEY ("search_questions_id") REFERENCES "public"."search_questions"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_search_questions_id_idx" ON "payload_locked_documents_rels" USING btree ("search_questions_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "search_questions" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "search_questions" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_questions_fk";
  
  DROP INDEX "payload_locked_documents_rels_search_questions_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "search_questions_id";
  DROP TYPE "public"."enum_search_questions_site";`)
}
