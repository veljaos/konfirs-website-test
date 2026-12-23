import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_programs_state" AS ENUM('preparing', 'available');
  CREATE TYPE "public"."enum__programs_v_version_state" AS ENUM('preparing', 'available');
  CREATE TYPE "public"."enum_program_waitlist_locale" AS ENUM('sr', 'en');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'program-waitlist' BEFORE 'video-encode';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'program-waitlist' BEFORE 'video-encode';
  CREATE TABLE "program_waitlist" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"program_id" integer NOT NULL,
  	"locale" "enum_program_waitlist_locale" DEFAULT 'sr' NOT NULL,
  	"token" varchar NOT NULL,
  	"confirmed_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "programs" ADD COLUMN "state" "enum_programs_state" DEFAULT 'preparing';
  ALTER TABLE "_programs_v" ADD COLUMN "version_state" "enum__programs_v_version_state" DEFAULT 'preparing';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "program_waitlist_id" integer;
  ALTER TABLE "program_waitlist" ADD CONSTRAINT "program_waitlist_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "program_waitlist_email_idx" ON "program_waitlist" USING btree ("email");
  CREATE INDEX "program_waitlist_program_idx" ON "program_waitlist" USING btree ("program_id");
  CREATE INDEX "program_waitlist_confirmed_at_idx" ON "program_waitlist" USING btree ("confirmed_at");
  CREATE INDEX "program_waitlist_updated_at_idx" ON "program_waitlist" USING btree ("updated_at");
  CREATE INDEX "program_waitlist_created_at_idx" ON "program_waitlist" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_program_waitlist_fk" FOREIGN KEY ("program_waitlist_id") REFERENCES "public"."program_waitlist"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_program_waitlist_id_idx" ON "payload_locked_documents_rels" USING btree ("program_waitlist_id");
  -- What was on the site before could be downloaded or asked for. The two
  -- programs that are still being made are the exception.
  UPDATE "programs" SET "state" = 'available' WHERE "slug" NOT IN ('liro-bridge', 'kpdv');
  UPDATE "_programs_v" SET "version_state" = 'available' WHERE "version_slug" NOT IN ('liro-bridge', 'kpdv');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "program_waitlist" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "program_waitlist" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_program_waitlist_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'video-encode');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'video-encode');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "payload_locked_documents_rels_program_waitlist_id_idx";
  ALTER TABLE "programs" DROP COLUMN "state";
  ALTER TABLE "_programs_v" DROP COLUMN "version_state";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "program_waitlist_id";
  DROP TYPE "public"."enum_programs_state";
  DROP TYPE "public"."enum__programs_v_version_state";
  DROP TYPE "public"."enum_program_waitlist_locale";`)
}
