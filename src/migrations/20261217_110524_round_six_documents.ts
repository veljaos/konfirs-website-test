import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'final-invoices';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'final-invoices';
  ALTER TABLE "courses" ALTER COLUMN "document_kind" SET DATA TYPE text;
  -- A training that gave a Potvrda, or both documents, now gives a Sertifikat:
  -- the Potvrda is drawn on request and is no longer a property of a training.
  UPDATE "courses" SET "document_kind" = 'sertifikat'
    WHERE "document_kind" IN ('potvrda', 'both');
  UPDATE "_courses_v" SET "version_document_kind" = 'sertifikat'
    WHERE "version_document_kind" IN ('potvrda', 'both');
  ALTER TABLE "courses" ALTER COLUMN "document_kind" SET DEFAULT 'sertifikat'::text;
  DROP TYPE "public"."enum_courses_document_kind";
  CREATE TYPE "public"."enum_courses_document_kind" AS ENUM('none', 'sertifikat');
  ALTER TABLE "courses" ALTER COLUMN "document_kind" SET DEFAULT 'sertifikat'::"public"."enum_courses_document_kind";
  ALTER TABLE "courses" ALTER COLUMN "document_kind" SET DATA TYPE "public"."enum_courses_document_kind" USING "document_kind"::"public"."enum_courses_document_kind";
  ALTER TABLE "_courses_v" ALTER COLUMN "version_document_kind" SET DATA TYPE text;
  ALTER TABLE "_courses_v" ALTER COLUMN "version_document_kind" SET DEFAULT 'sertifikat'::text;
  DROP TYPE "public"."enum__courses_v_version_document_kind";
  CREATE TYPE "public"."enum__courses_v_version_document_kind" AS ENUM('none', 'sertifikat');
  ALTER TABLE "_courses_v" ALTER COLUMN "version_document_kind" SET DEFAULT 'sertifikat'::"public"."enum__courses_v_version_document_kind";
  ALTER TABLE "_courses_v" ALTER COLUMN "version_document_kind" SET DATA TYPE "public"."enum__courses_v_version_document_kind" USING "version_document_kind"::"public"."enum__courses_v_version_document_kind";
  ALTER TABLE "certificates" ADD COLUMN "requested_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "legacy_number" varchar;
  ALTER TABLE "academy" ADD COLUMN "fiscal_line" varchar DEFAULT 'Fiskalni račun šaljemo na ovu e-adresu.';
  ALTER TABLE "academy" ADD COLUMN "potvrda_numbered" boolean DEFAULT true;
  CREATE INDEX "certificates_requested_at_idx" ON "certificates" USING btree ("requested_at");
  CREATE INDEX "orders_legacy_number_idx" ON "orders" USING btree ("legacy_number");
  ALTER TABLE "courses" DROP COLUMN "require_signature";
  ALTER TABLE "_courses_v" DROP COLUMN "version_require_signature";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_courses_document_kind" ADD VALUE 'potvrda' BEFORE 'sertifikat';
  ALTER TYPE "public"."enum_courses_document_kind" ADD VALUE 'both';
  ALTER TYPE "public"."enum__courses_v_version_document_kind" ADD VALUE 'potvrda' BEFORE 'sertifikat';
  ALTER TYPE "public"."enum__courses_v_version_document_kind" ADD VALUE 'both';
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "certificates_requested_at_idx";
  DROP INDEX "orders_legacy_number_idx";
  ALTER TABLE "courses" ALTER COLUMN "document_kind" SET DEFAULT 'both';
  ALTER TABLE "_courses_v" ALTER COLUMN "version_document_kind" SET DEFAULT 'both';
  ALTER TABLE "courses" ADD COLUMN "require_signature" boolean DEFAULT true;
  ALTER TABLE "_courses_v" ADD COLUMN "version_require_signature" boolean DEFAULT true;
  ALTER TABLE "certificates" DROP COLUMN "requested_at";
  ALTER TABLE "orders" DROP COLUMN "legacy_number";
  ALTER TABLE "academy" DROP COLUMN "fiscal_line";
  ALTER TABLE "academy" DROP COLUMN "potvrda_numbered";`)
}
