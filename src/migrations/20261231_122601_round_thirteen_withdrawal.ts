import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_courses_treatment" AS ENUM('service', 'content');
  CREATE TYPE "public"."enum__courses_v_version_treatment" AS ENUM('service', 'content');
  CREATE TYPE "public"."enum_withdrawals_state" AS ENUM('unmatched', 'open', 'returned', 'nothing');
  CREATE TYPE "public"."enum_withdrawals_how" AS ENUM('site', 'email', 'post');
  CREATE TYPE "public"."enum_withdrawal_contract_kind" AS ENUM('preamble', 'title', 'number', 'article', 'subsection', 'text', 'point', 'numbered-sub', 'dash', 'plain', 'table', 'signature', 'signature-row', 'page');
  CREATE TYPE "public"."enum_withdrawal_form_kind" AS ENUM('preamble', 'title', 'number', 'article', 'subsection', 'text', 'point', 'numbered-sub', 'dash', 'plain', 'table', 'signature', 'signature-row', 'page');
  CREATE TYPE "public"."enum__withdrawal_v_version_contract_kind" AS ENUM('preamble', 'title', 'number', 'article', 'subsection', 'text', 'point', 'numbered-sub', 'dash', 'plain', 'table', 'signature', 'signature-row', 'page');
  CREATE TYPE "public"."enum__withdrawal_v_version_form_kind" AS ENUM('preamble', 'title', 'number', 'article', 'subsection', 'text', 'point', 'numbered-sub', 'dash', 'plain', 'table', 'signature', 'signature-row', 'page');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'purchases' BEFORE 'video-encode';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'purchases' BEFORE 'video-encode';
  CREATE TABLE "recording_views" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"by_id" integer,
  	"attempt_id" integer,
  	"stream" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "withdrawals" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"state" "enum_withdrawals_state" DEFAULT 'open',
  	"return_by" timestamp(3) with time zone,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"address" varchar,
  	"stated_at" timestamp(3) with time zone NOT NULL,
  	"how" "enum_withdrawals_how" DEFAULT 'site',
  	"number" varchar,
  	"order_id" integer,
  	"user_id" integer,
  	"reason" varchar,
  	"statement" varchar,
  	"explanation" varchar,
  	"calculated" numeric,
  	"amount" numeric,
  	"amount_reason" varchar,
  	"returned_on" timestamp(3) with time zone,
  	"fiscal_ref" varchar,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "withdrawal_contract" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_withdrawal_contract_kind" DEFAULT 'text' NOT NULL,
  	"text" varchar,
  	"role" varchar,
  	"when" varchar
  );
  
  CREATE TABLE "withdrawal_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_withdrawal_form_kind" DEFAULT 'text' NOT NULL,
  	"text" varchar,
  	"role" varchar,
  	"when" varchar
  );
  
  CREATE TABLE "withdrawal" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"days" numeric DEFAULT 14 NOT NULL,
  	"months" numeric DEFAULT 12 NOT NULL,
  	"return_days" numeric DEFAULT 14 NOT NULL,
  	"company_days" numeric DEFAULT 5,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "withdrawal_locales" (
  	"notice" varchar,
  	"button" varchar,
  	"consent_content" varchar,
  	"consent_service" varchar,
  	"consent_subscription" varchar,
  	"without_consent" varchar,
  	"page_lead" varchar,
  	"receipt" varchar,
  	"returned" varchar,
  	"company_terms" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_withdrawal_v_version_contract" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__withdrawal_v_version_contract_kind" DEFAULT 'text' NOT NULL,
  	"text" varchar,
  	"role" varchar,
  	"when" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_withdrawal_v_version_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__withdrawal_v_version_form_kind" DEFAULT 'text' NOT NULL,
  	"text" varchar,
  	"role" varchar,
  	"when" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_withdrawal_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_days" numeric DEFAULT 14 NOT NULL,
  	"version_months" numeric DEFAULT 12 NOT NULL,
  	"version_return_days" numeric DEFAULT 14 NOT NULL,
  	"version_company_days" numeric DEFAULT 5,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_withdrawal_v_locales" (
  	"version_notice" varchar,
  	"version_button" varchar,
  	"version_consent_content" varchar,
  	"version_consent_service" varchar,
  	"version_consent_subscription" varchar,
  	"version_without_consent" varchar,
  	"version_page_lead" varchar,
  	"version_receipt" varchar,
  	"version_returned" varchar,
  	"version_company_terms" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "academy" ALTER COLUMN "retention_days" SET DEFAULT 45;
  ALTER TABLE "_academy_v" ALTER COLUMN "version_retention_days" SET DEFAULT 45;
  ALTER TABLE "courses" ADD COLUMN "treatment" "enum_courses_treatment" DEFAULT 'service';
  ALTER TABLE "_courses_v" ADD COLUMN "version_treatment" "enum__courses_v_version_treatment" DEFAULT 'service';
  ALTER TABLE "orders" ADD COLUMN "right_applies" boolean DEFAULT false;
  ALTER TABLE "orders" ADD COLUMN "right_consent" boolean DEFAULT false;
  ALTER TABLE "orders" ADD COLUMN "right_consent_text" varchar;
  ALTER TABLE "orders" ADD COLUMN "right_consent_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "right_told_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "right_contract_sent_at" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "right_notice_text" varchar;
  ALTER TABLE "orders" ADD COLUMN "right_days" numeric;
  ALTER TABLE "orders" ADD COLUMN "right_months" numeric;
  ALTER TABLE "orders" ADD COLUMN "right_opens_on" timestamp(3) with time zone;
  ALTER TABLE "orders" ADD COLUMN "right_contract_problem" varchar;
  ALTER TABLE "orders" ADD COLUMN "right_contract_file_id" integer;
  ALTER TABLE "orders" ADD COLUMN "right_parts" jsonb;
  ALTER TABLE "instructors" ADD COLUMN "user_id" integer;
  ALTER TABLE "_instructors_v" ADD COLUMN "version_user_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "recording_views_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "withdrawals_id" integer;
  ALTER TABLE "academy" ADD COLUMN "signing_days" numeric DEFAULT 3;
  ALTER TABLE "_academy_v" ADD COLUMN "version_signing_days" numeric DEFAULT 3;
  ALTER TABLE "recording_views" ADD CONSTRAINT "recording_views_by_id_users_id_fk" FOREIGN KEY ("by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "recording_views" ADD CONSTRAINT "recording_views_attempt_id_test_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."test_attempts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "withdrawals" ADD CONSTRAINT "withdrawals_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "withdrawals" ADD CONSTRAINT "withdrawals_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "withdrawal_contract" ADD CONSTRAINT "withdrawal_contract_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."withdrawal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "withdrawal_form" ADD CONSTRAINT "withdrawal_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."withdrawal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "withdrawal_locales" ADD CONSTRAINT "withdrawal_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."withdrawal"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_withdrawal_v_version_contract" ADD CONSTRAINT "_withdrawal_v_version_contract_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_withdrawal_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_withdrawal_v_version_form" ADD CONSTRAINT "_withdrawal_v_version_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_withdrawal_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_withdrawal_v_locales" ADD CONSTRAINT "_withdrawal_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_withdrawal_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "recording_views_by_idx" ON "recording_views" USING btree ("by_id");
  CREATE INDEX "recording_views_attempt_idx" ON "recording_views" USING btree ("attempt_id");
  CREATE INDEX "recording_views_updated_at_idx" ON "recording_views" USING btree ("updated_at");
  CREATE INDEX "recording_views_created_at_idx" ON "recording_views" USING btree ("created_at");
  CREATE INDEX "withdrawals_state_idx" ON "withdrawals" USING btree ("state");
  CREATE INDEX "withdrawals_order_idx" ON "withdrawals" USING btree ("order_id");
  CREATE INDEX "withdrawals_user_idx" ON "withdrawals" USING btree ("user_id");
  CREATE INDEX "withdrawals_updated_at_idx" ON "withdrawals" USING btree ("updated_at");
  CREATE INDEX "withdrawals_created_at_idx" ON "withdrawals" USING btree ("created_at");
  CREATE INDEX "withdrawal_contract_order_idx" ON "withdrawal_contract" USING btree ("_order");
  CREATE INDEX "withdrawal_contract_parent_id_idx" ON "withdrawal_contract" USING btree ("_parent_id");
  CREATE INDEX "withdrawal_form_order_idx" ON "withdrawal_form" USING btree ("_order");
  CREATE INDEX "withdrawal_form_parent_id_idx" ON "withdrawal_form" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "withdrawal_locales_locale_parent_id_unique" ON "withdrawal_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "withdrawal_locales_parent_id_idx" ON "withdrawal_locales" USING btree ("_parent_id");
  CREATE INDEX "_withdrawal_v_version_contract_order_idx" ON "_withdrawal_v_version_contract" USING btree ("_order");
  CREATE INDEX "_withdrawal_v_version_contract_parent_id_idx" ON "_withdrawal_v_version_contract" USING btree ("_parent_id");
  CREATE INDEX "_withdrawal_v_version_form_order_idx" ON "_withdrawal_v_version_form" USING btree ("_order");
  CREATE INDEX "_withdrawal_v_version_form_parent_id_idx" ON "_withdrawal_v_version_form" USING btree ("_parent_id");
  CREATE INDEX "_withdrawal_v_created_at_idx" ON "_withdrawal_v" USING btree ("created_at");
  CREATE INDEX "_withdrawal_v_updated_at_idx" ON "_withdrawal_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_withdrawal_v_locales_locale_parent_id_unique" ON "_withdrawal_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_withdrawal_v_locales_parent_id_idx" ON "_withdrawal_v_locales" USING btree ("_parent_id");
  ALTER TABLE "orders" ADD CONSTRAINT "orders_right_contract_file_id_certificate_files_id_fk" FOREIGN KEY ("right_contract_file_id") REFERENCES "public"."certificate_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "instructors" ADD CONSTRAINT "instructors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_instructors_v" ADD CONSTRAINT "_instructors_v_version_user_id_users_id_fk" FOREIGN KEY ("version_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_recording_views_fk" FOREIGN KEY ("recording_views_id") REFERENCES "public"."recording_views"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_withdrawals_fk" FOREIGN KEY ("withdrawals_id") REFERENCES "public"."withdrawals"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "orders_right_right_contract_file_idx" ON "orders" USING btree ("right_contract_file_id");
  CREATE UNIQUE INDEX "instructors_user_idx" ON "instructors" USING btree ("user_id");
  CREATE INDEX "_instructors_v_version_version_user_idx" ON "_instructors_v" USING btree ("version_user_id");
  CREATE INDEX "payload_locked_documents_rels_recording_views_id_idx" ON "payload_locked_documents_rels" USING btree ("recording_views_id");
  CREATE INDEX "payload_locked_documents_rels_withdrawals_id_idx" ON "payload_locked_documents_rels" USING btree ("withdrawals_id");
  ALTER TABLE "academy_locales" DROP COLUMN "refund_terms";
  ALTER TABLE "_academy_v_locales" DROP COLUMN "version_refund_terms";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "recording_views" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "withdrawals" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "withdrawal_contract" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "withdrawal_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "withdrawal" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "withdrawal_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_withdrawal_v_version_contract" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_withdrawal_v_version_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_withdrawal_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_withdrawal_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "recording_views" CASCADE;
  DROP TABLE "withdrawals" CASCADE;
  DROP TABLE "withdrawal_contract" CASCADE;
  DROP TABLE "withdrawal_form" CASCADE;
  DROP TABLE "withdrawal" CASCADE;
  DROP TABLE "withdrawal_locales" CASCADE;
  DROP TABLE "_withdrawal_v_version_contract" CASCADE;
  DROP TABLE "_withdrawal_v_version_form" CASCADE;
  DROP TABLE "_withdrawal_v" CASCADE;
  DROP TABLE "_withdrawal_v_locales" CASCADE;
  ALTER TABLE "orders" DROP CONSTRAINT "orders_right_contract_file_id_certificate_files_id_fk";
  
  ALTER TABLE "instructors" DROP CONSTRAINT "instructors_user_id_users_id_fk";
  
  ALTER TABLE "_instructors_v" DROP CONSTRAINT "_instructors_v_version_user_id_users_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_recording_views_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_withdrawals_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "orders_right_right_contract_file_idx";
  DROP INDEX "instructors_user_idx";
  DROP INDEX "_instructors_v_version_version_user_idx";
  DROP INDEX "payload_locked_documents_rels_recording_views_id_idx";
  DROP INDEX "payload_locked_documents_rels_withdrawals_id_idx";
  ALTER TABLE "academy" ALTER COLUMN "retention_days" DROP DEFAULT;
  ALTER TABLE "_academy_v" ALTER COLUMN "version_retention_days" DROP DEFAULT;
  ALTER TABLE "academy_locales" ADD COLUMN "refund_terms" varchar;
  ALTER TABLE "_academy_v_locales" ADD COLUMN "version_refund_terms" varchar;
  ALTER TABLE "courses" DROP COLUMN "treatment";
  ALTER TABLE "_courses_v" DROP COLUMN "version_treatment";
  ALTER TABLE "orders" DROP COLUMN "right_applies";
  ALTER TABLE "orders" DROP COLUMN "right_consent";
  ALTER TABLE "orders" DROP COLUMN "right_consent_text";
  ALTER TABLE "orders" DROP COLUMN "right_consent_at";
  ALTER TABLE "orders" DROP COLUMN "right_told_at";
  ALTER TABLE "orders" DROP COLUMN "right_contract_sent_at";
  ALTER TABLE "orders" DROP COLUMN "right_notice_text";
  ALTER TABLE "orders" DROP COLUMN "right_days";
  ALTER TABLE "orders" DROP COLUMN "right_months";
  ALTER TABLE "orders" DROP COLUMN "right_opens_on";
  ALTER TABLE "orders" DROP COLUMN "right_contract_problem";
  ALTER TABLE "orders" DROP COLUMN "right_contract_file_id";
  ALTER TABLE "orders" DROP COLUMN "right_parts";
  ALTER TABLE "instructors" DROP COLUMN "user_id";
  ALTER TABLE "_instructors_v" DROP COLUMN "version_user_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "recording_views_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "withdrawals_id";
  ALTER TABLE "academy" DROP COLUMN "signing_days";
  ALTER TABLE "_academy_v" DROP COLUMN "version_signing_days";
  DROP TYPE "public"."enum_courses_treatment";
  DROP TYPE "public"."enum__courses_v_version_treatment";
  DROP TYPE "public"."enum_withdrawals_state";
  DROP TYPE "public"."enum_withdrawals_how";
  DROP TYPE "public"."enum_withdrawal_contract_kind";
  DROP TYPE "public"."enum_withdrawal_form_kind";
  DROP TYPE "public"."enum__withdrawal_v_version_contract_kind";
  DROP TYPE "public"."enum__withdrawal_v_version_form_kind";`)
}
