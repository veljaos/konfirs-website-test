import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_tasks_repeat" AS ENUM('once', 'month', 'year');
  CREATE TYPE "public"."enum_todo_kinds_kind" AS ENUM('inquiry', 'certificate', 'recording', 'withdrawal', 'question', 'payment', 'receipt', 'ending', 'unread', 'figures', 'review', 'job', 'mail', 'backup', 'own');
  CREATE TYPE "public"."enum__todo_v_version_kinds_kind" AS ENUM('inquiry', 'certificate', 'recording', 'withdrawal', 'question', 'payment', 'receipt', 'ending', 'unread', 'figures', 'review', 'job', 'mail', 'backup', 'own');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'reminders' BEFORE 'video-encode';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'reminders' BEFORE 'video-encode';
  CREATE TABLE "tasks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"for_whom" varchar,
  	"due" timestamp(3) with time zone NOT NULL,
  	"repeat" "enum_tasks_repeat" DEFAULT 'once' NOT NULL,
  	"note" varchar,
  	"assigned_to_id" integer,
  	"done" boolean DEFAULT false,
  	"last_done_at" timestamp(3) with time zone,
  	"done_at" timestamp(3) with time zone,
  	"day_of_month" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "undelivered_mail" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"about" varchar,
  	"to" varchar,
  	"tag" varchar,
  	"error" varchar,
  	"times" numeric,
  	"resolved_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "todo_states" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"until" timestamp(3) with time zone,
  	"assigned_to_id" integer,
  	"closed" boolean DEFAULT false,
  	"mailed" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "todo_kinds" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_todo_kinds_kind" NOT NULL,
  	"show" boolean DEFAULT true,
  	"mail" boolean DEFAULT true,
  	"days" numeric,
  	"to" varchar
  );
  
  CREATE TABLE "todo" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"address" varchar DEFAULT 'office@konfirs.com' NOT NULL,
  	"time" varchar DEFAULT '08:00' NOT NULL,
  	"most" numeric DEFAULT 10 NOT NULL,
  	"morning" boolean DEFAULT true,
  	"at_once" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_todo_v_version_kinds" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__todo_v_version_kinds_kind" NOT NULL,
  	"show" boolean DEFAULT true,
  	"mail" boolean DEFAULT true,
  	"days" numeric,
  	"to" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_todo_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_address" varchar DEFAULT 'office@konfirs.com' NOT NULL,
  	"version_time" varchar DEFAULT '08:00' NOT NULL,
  	"version_most" numeric DEFAULT 10 NOT NULL,
  	"version_morning" boolean DEFAULT true,
  	"version_at_once" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "pages" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_pages_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "posts" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "_posts_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "glossary" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "glossary" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "_glossary_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_glossary_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "documents" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "documents" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "_documents_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_documents_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "knowledge_base" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "knowledge_base" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "_knowledge_base_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_knowledge_base_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "calculators" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "calculators" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "_calculators_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_calculators_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tasks_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "undelivered_mail_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "todo_states_id" integer;
  ALTER TABLE "calculator_parameters_years" ADD COLUMN "salary_minimum_wage" numeric;
  ALTER TABLE "_calculator_parameters_v_version_years" ADD COLUMN "salary_minimum_wage" numeric;
  ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "todo_states" ADD CONSTRAINT "todo_states_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "todo_kinds" ADD CONSTRAINT "todo_kinds_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."todo"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_todo_v_version_kinds" ADD CONSTRAINT "_todo_v_version_kinds_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_todo_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "tasks_assigned_to_idx" ON "tasks" USING btree ("assigned_to_id");
  CREATE INDEX "tasks_done_at_idx" ON "tasks" USING btree ("done_at");
  CREATE INDEX "tasks_updated_at_idx" ON "tasks" USING btree ("updated_at");
  CREATE INDEX "tasks_created_at_idx" ON "tasks" USING btree ("created_at");
  CREATE INDEX "undelivered_mail_to_idx" ON "undelivered_mail" USING btree ("to");
  CREATE INDEX "undelivered_mail_resolved_at_idx" ON "undelivered_mail" USING btree ("resolved_at");
  CREATE INDEX "undelivered_mail_updated_at_idx" ON "undelivered_mail" USING btree ("updated_at");
  CREATE INDEX "undelivered_mail_created_at_idx" ON "undelivered_mail" USING btree ("created_at");
  CREATE UNIQUE INDEX "todo_states_key_idx" ON "todo_states" USING btree ("key");
  CREATE INDEX "todo_states_assigned_to_idx" ON "todo_states" USING btree ("assigned_to_id");
  CREATE INDEX "todo_states_updated_at_idx" ON "todo_states" USING btree ("updated_at");
  CREATE INDEX "todo_states_created_at_idx" ON "todo_states" USING btree ("created_at");
  CREATE INDEX "todo_kinds_order_idx" ON "todo_kinds" USING btree ("_order");
  CREATE INDEX "todo_kinds_parent_id_idx" ON "todo_kinds" USING btree ("_parent_id");
  CREATE INDEX "_todo_v_version_kinds_order_idx" ON "_todo_v_version_kinds" USING btree ("_order");
  CREATE INDEX "_todo_v_version_kinds_parent_id_idx" ON "_todo_v_version_kinds" USING btree ("_parent_id");
  CREATE INDEX "_todo_v_created_at_idx" ON "_todo_v" USING btree ("created_at");
  CREATE INDEX "_todo_v_updated_at_idx" ON "_todo_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tasks_fk" FOREIGN KEY ("tasks_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_undelivered_mail_fk" FOREIGN KEY ("undelivered_mail_id") REFERENCES "public"."undelivered_mail"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_todo_states_fk" FOREIGN KEY ("todo_states_id") REFERENCES "public"."todo_states"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_review_by_idx" ON "pages" USING btree ("review_by");
  CREATE INDEX "_pages_v_version_version_review_by_idx" ON "_pages_v" USING btree ("version_review_by");
  CREATE INDEX "posts_review_by_idx" ON "posts" USING btree ("review_by");
  CREATE INDEX "_posts_v_version_version_review_by_idx" ON "_posts_v" USING btree ("version_review_by");
  CREATE INDEX "glossary_review_by_idx" ON "glossary" USING btree ("review_by");
  CREATE INDEX "_glossary_v_version_version_review_by_idx" ON "_glossary_v" USING btree ("version_review_by");
  CREATE INDEX "documents_review_by_idx" ON "documents" USING btree ("review_by");
  CREATE INDEX "_documents_v_version_version_review_by_idx" ON "_documents_v" USING btree ("version_review_by");
  CREATE INDEX "knowledge_base_review_by_idx" ON "knowledge_base" USING btree ("review_by");
  CREATE INDEX "_knowledge_base_v_version_version_review_by_idx" ON "_knowledge_base_v" USING btree ("version_review_by");
  CREATE INDEX "calculators_review_by_idx" ON "calculators" USING btree ("review_by");
  CREATE INDEX "_calculators_v_version_version_review_by_idx" ON "_calculators_v" USING btree ("version_review_by");
  CREATE INDEX "payload_locked_documents_rels_tasks_id_idx" ON "payload_locked_documents_rels" USING btree ("tasks_id");
  CREATE INDEX "payload_locked_documents_rels_undelivered_mail_id_idx" ON "payload_locked_documents_rels" USING btree ("undelivered_mail_id");
  CREATE INDEX "payload_locked_documents_rels_todo_states_id_idx" ON "payload_locked_documents_rels" USING btree ("todo_states_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tasks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "undelivered_mail" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "todo_states" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "todo_kinds" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "todo" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_todo_v_version_kinds" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_todo_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "tasks" CASCADE;
  DROP TABLE "undelivered_mail" CASCADE;
  DROP TABLE "todo_states" CASCADE;
  DROP TABLE "todo_kinds" CASCADE;
  DROP TABLE "todo" CASCADE;
  DROP TABLE "_todo_v_version_kinds" CASCADE;
  DROP TABLE "_todo_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tasks_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_undelivered_mail_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_todo_states_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'purchases', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'purchases', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "pages_review_by_idx";
  DROP INDEX "_pages_v_version_version_review_by_idx";
  DROP INDEX "posts_review_by_idx";
  DROP INDEX "_posts_v_version_version_review_by_idx";
  DROP INDEX "glossary_review_by_idx";
  DROP INDEX "_glossary_v_version_version_review_by_idx";
  DROP INDEX "documents_review_by_idx";
  DROP INDEX "_documents_v_version_version_review_by_idx";
  DROP INDEX "knowledge_base_review_by_idx";
  DROP INDEX "_knowledge_base_v_version_version_review_by_idx";
  DROP INDEX "calculators_review_by_idx";
  DROP INDEX "_calculators_v_version_version_review_by_idx";
  DROP INDEX "payload_locked_documents_rels_tasks_id_idx";
  DROP INDEX "payload_locked_documents_rels_undelivered_mail_id_idx";
  DROP INDEX "payload_locked_documents_rels_todo_states_id_idx";
  ALTER TABLE "pages" DROP COLUMN "review_by";
  ALTER TABLE "pages" DROP COLUMN "law_changed";
  ALTER TABLE "_pages_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_pages_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "posts" DROP COLUMN "review_by";
  ALTER TABLE "posts" DROP COLUMN "law_changed";
  ALTER TABLE "_posts_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_posts_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "glossary" DROP COLUMN "review_by";
  ALTER TABLE "glossary" DROP COLUMN "law_changed";
  ALTER TABLE "_glossary_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_glossary_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "documents" DROP COLUMN "review_by";
  ALTER TABLE "documents" DROP COLUMN "law_changed";
  ALTER TABLE "_documents_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_documents_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "knowledge_base" DROP COLUMN "review_by";
  ALTER TABLE "knowledge_base" DROP COLUMN "law_changed";
  ALTER TABLE "_knowledge_base_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_knowledge_base_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "calculators" DROP COLUMN "review_by";
  ALTER TABLE "calculators" DROP COLUMN "law_changed";
  ALTER TABLE "_calculators_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_calculators_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tasks_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "undelivered_mail_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "todo_states_id";
  ALTER TABLE "calculator_parameters_years" DROP COLUMN "salary_minimum_wage";
  ALTER TABLE "_calculator_parameters_v_version_years" DROP COLUMN "salary_minimum_wage";
  DROP TYPE "public"."enum_tasks_repeat";
  DROP TYPE "public"."enum_todo_kinds_kind";
  DROP TYPE "public"."enum__todo_v_version_kinds_kind";`)
}
