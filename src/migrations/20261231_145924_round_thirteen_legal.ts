import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_complaints_state" AS ENUM('received', 'answered', 'refused', 'closed');
  CREATE TYPE "public"."enum_complaints_how" AS ENUM('site', 'email', 'post', 'spoken');
  CREATE TYPE "public"."enum_complaints_demand" AS ENUM('fix', 'again', 'less', 'money', 'other');
  CREATE TYPE "public"."enum_complaints_decision" AS ENUM('accepted', 'partly', 'refused');
  CREATE TYPE "public"."enum_complaints_reply" AS ENUM('agrees', 'disagrees');
  CREATE TYPE "public"."enum_legal_texts_document" AS ENUM('opsta-pravila-poslovanja', 'uslovi', 'obrada-podataka-o-licnosti', 'kolacici', 'podaci-o-firmi', 'reklamacije', 'pravo-na-odustanak', 'uslovi-obuka', 'uslovi-obuka-za-firme', 'pravila-ispita', 'nadzirani-ispit', 'sertifikati-i-provera', 'pretplata-na-bazu-znanja', 'licenca-za-programe', 'uslovi-liro-business-apps', 'obrada-podataka-liro', 'uslovi-partnerstva');
  CREATE TYPE "public"."enum_legal_texts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__legal_texts_v_version_document" AS ENUM('opsta-pravila-poslovanja', 'uslovi', 'obrada-podataka-o-licnosti', 'kolacici', 'podaci-o-firmi', 'reklamacije', 'pravo-na-odustanak', 'uslovi-obuka', 'uslovi-obuka-za-firme', 'pravila-ispita', 'nadzirani-ispit', 'sertifikati-i-provera', 'pretplata-na-bazu-znanja', 'licenca-za-programe', 'uslovi-liro-business-apps', 'obrada-podataka-liro', 'uslovi-partnerstva');
  CREATE TYPE "public"."enum__legal_texts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__legal_texts_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_firm_documents_kind" AS ENUM('ugovor-o-racunovodstvu', 'obrada-podataka-klijent', 'ponuda-i-nalog', 'poverljivost', 'predaja-kancelarije', 'saglasnost-izjava', 'saglasnost-fotografija', 'evidencija-radnji-obrade', 'procena-uticaja', 'povreda-podataka', 'spisak-obradjivaca');
  CREATE TYPE "public"."enum_firm_documents_state" AS ENUM('draft', 'confirmed', 'signed', 'ended');
  CREATE TYPE "public"."enum__firm_documents_v_version_kind" AS ENUM('ugovor-o-racunovodstvu', 'obrada-podataka-klijent', 'ponuda-i-nalog', 'poverljivost', 'predaja-kancelarije', 'saglasnost-izjava', 'saglasnost-fotografija', 'evidencija-radnji-obrade', 'procena-uticaja', 'povreda-podataka', 'spisak-obradjivaca');
  CREATE TYPE "public"."enum__firm_documents_v_version_state" AS ENUM('draft', 'confirmed', 'signed', 'ended');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'legal-texts' BEFORE 'inquiry-retention';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'legal-texts' BEFORE 'inquiry-retention';
  ALTER TYPE "public"."enum_todo_kinds_kind" ADD VALUE 'complaint' BEFORE 'question';
  ALTER TYPE "public"."enum__todo_v_version_kinds_kind" ADD VALUE 'complaint' BEFORE 'question';
  CREATE TABLE "test_attempts_proctoring_accepted_texts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"document" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"version_id" integer,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "users_accepted_texts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"document" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"version_id" integer,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "leads_accepted_texts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"document" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"version_id" integer,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "orders_accepted_texts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"document" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"version_id" integer,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "complaints" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"state" "enum_complaints_state" DEFAULT 'received',
  	"answer_by" timestamp(3) with time zone,
  	"solve_by" timestamp(3) with time zone,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"received_at" timestamp(3) with time zone NOT NULL,
  	"how" "enum_complaints_how" DEFAULT 'email',
  	"order_number" varchar,
  	"order_id" integer,
  	"user_id" integer,
  	"what" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"demand" "enum_complaints_demand" NOT NULL,
  	"confirmed_at" timestamp(3) with time zone,
  	"decision" "enum_complaints_decision",
  	"answer" varchar,
  	"proposal" varchar,
  	"promised_by" timestamp(3) with time zone,
  	"send_answer" boolean DEFAULT false,
  	"answered_at" timestamp(3) with time zone,
  	"answer_waits" boolean,
  	"reply" "enum_complaints_reply",
  	"replied_at" timestamp(3) with time zone,
  	"extended_to" timestamp(3) with time zone,
  	"extension_agreed_at" timestamp(3) with time zone,
  	"solution" varchar,
  	"solved_at" timestamp(3) with time zone,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "legal_texts_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "legal_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"document" "enum_legal_texts_document",
  	"title" varchar,
  	"lead" varchar,
  	"changes" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"checked_on" timestamp(3) with time zone,
  	"placeholder_note" varchar,
  	"values" jsonb,
  	"review_by" timestamp(3) with time zone,
  	"law_changed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_legal_texts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_legal_texts_v_version_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_legal_texts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_document" "enum__legal_texts_v_version_document",
  	"version_title" varchar,
  	"version_lead" varchar,
  	"version_changes" varchar,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_checked_on" timestamp(3) with time zone,
  	"version_placeholder_note" varchar,
  	"version_values" jsonb,
  	"version_review_by" timestamp(3) with time zone,
  	"version_law_changed" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__legal_texts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__legal_texts_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "firm_documents_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"source" varchar
  );
  
  CREATE TABLE "firm_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_firm_documents_kind" NOT NULL,
  	"title" varchar NOT NULL,
  	"party" varchar,
  	"lead" varchar,
  	"signatures" varchar,
  	"state" "enum_firm_documents_state" DEFAULT 'draft' NOT NULL,
  	"valid_from" timestamp(3) with time zone,
  	"checked_on" timestamp(3) with time zone,
  	"placeholder_note" varchar,
  	"review_by" timestamp(3) with time zone,
  	"law_changed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_firm_documents_v_version_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_firm_documents_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_kind" "enum__firm_documents_v_version_kind" NOT NULL,
  	"version_title" varchar NOT NULL,
  	"version_party" varchar,
  	"version_lead" varchar,
  	"version_signatures" varchar,
  	"version_state" "enum__firm_documents_v_version_state" DEFAULT 'draft' NOT NULL,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_checked_on" timestamp(3) with time zone,
  	"version_placeholder_note" varchar,
  	"version_review_by" timestamp(3) with time zone,
  	"version_law_changed" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "legal_version" numeric;
  ALTER TABLE "_pages_v" ADD COLUMN "version_legal_version" numeric;
  ALTER TABLE "enrolments" ADD COLUMN "unwatched" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "complaints_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "legal_texts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "firm_documents_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "search_months" numeric DEFAULT 12;
  ALTER TABLE "site_settings" ADD COLUMN "event_months" numeric DEFAULT 12;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_search_months" numeric DEFAULT 12;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_event_months" numeric DEFAULT 12;
  ALTER TABLE "withdrawal" ADD COLUMN "complaint_months" numeric DEFAULT 24;
  ALTER TABLE "_withdrawal_v" ADD COLUMN "version_complaint_months" numeric DEFAULT 24;
  ALTER TABLE "test_attempts_proctoring_accepted_texts" ADD CONSTRAINT "test_attempts_proctoring_accepted_texts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."test_attempts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "test_attempts_proctoring_accepted_texts" ADD CONSTRAINT "test_attempts_proctoring_accepted_texts_version_id__adaa1dd9_fk" FOREIGN KEY ("version_id") REFERENCES "public"."legal_texts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_accepted_texts" ADD CONSTRAINT "users_accepted_texts_version_id_legal_texts_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."legal_texts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_accepted_texts" ADD CONSTRAINT "users_accepted_texts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leads_accepted_texts" ADD CONSTRAINT "leads_accepted_texts_version_id_legal_texts_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."legal_texts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leads_accepted_texts" ADD CONSTRAINT "leads_accepted_texts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_accepted_texts" ADD CONSTRAINT "orders_accepted_texts_version_id_legal_texts_id_fk" FOREIGN KEY ("version_id") REFERENCES "public"."legal_texts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_accepted_texts" ADD CONSTRAINT "orders_accepted_texts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "complaints" ADD CONSTRAINT "complaints_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "complaints" ADD CONSTRAINT "complaints_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "legal_texts_articles" ADD CONSTRAINT "legal_texts_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_legal_texts_v_version_articles" ADD CONSTRAINT "_legal_texts_v_version_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_legal_texts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_legal_texts_v" ADD CONSTRAINT "_legal_texts_v_parent_id_legal_texts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."legal_texts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "firm_documents_articles" ADD CONSTRAINT "firm_documents_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."firm_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_firm_documents_v_version_articles" ADD CONSTRAINT "_firm_documents_v_version_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_firm_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_firm_documents_v" ADD CONSTRAINT "_firm_documents_v_parent_id_firm_documents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."firm_documents"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "test_attempts_proctoring_accepted_texts_order_idx" ON "test_attempts_proctoring_accepted_texts" USING btree ("_order");
  CREATE INDEX "test_attempts_proctoring_accepted_texts_parent_id_idx" ON "test_attempts_proctoring_accepted_texts" USING btree ("_parent_id");
  CREATE INDEX "test_attempts_proctoring_accepted_texts_version_idx" ON "test_attempts_proctoring_accepted_texts" USING btree ("version_id");
  CREATE INDEX "users_accepted_texts_order_idx" ON "users_accepted_texts" USING btree ("_order");
  CREATE INDEX "users_accepted_texts_parent_id_idx" ON "users_accepted_texts" USING btree ("_parent_id");
  CREATE INDEX "users_accepted_texts_version_idx" ON "users_accepted_texts" USING btree ("version_id");
  CREATE INDEX "leads_accepted_texts_order_idx" ON "leads_accepted_texts" USING btree ("_order");
  CREATE INDEX "leads_accepted_texts_parent_id_idx" ON "leads_accepted_texts" USING btree ("_parent_id");
  CREATE INDEX "leads_accepted_texts_version_idx" ON "leads_accepted_texts" USING btree ("version_id");
  CREATE INDEX "orders_accepted_texts_order_idx" ON "orders_accepted_texts" USING btree ("_order");
  CREATE INDEX "orders_accepted_texts_parent_id_idx" ON "orders_accepted_texts" USING btree ("_parent_id");
  CREATE INDEX "orders_accepted_texts_version_idx" ON "orders_accepted_texts" USING btree ("version_id");
  CREATE UNIQUE INDEX "complaints_number_idx" ON "complaints" USING btree ("number");
  CREATE INDEX "complaints_state_idx" ON "complaints" USING btree ("state");
  CREATE INDEX "complaints_order_idx" ON "complaints" USING btree ("order_id");
  CREATE INDEX "complaints_user_idx" ON "complaints" USING btree ("user_id");
  CREATE INDEX "complaints_updated_at_idx" ON "complaints" USING btree ("updated_at");
  CREATE INDEX "complaints_created_at_idx" ON "complaints" USING btree ("created_at");
  CREATE INDEX "legal_texts_articles_order_idx" ON "legal_texts_articles" USING btree ("_order");
  CREATE INDEX "legal_texts_articles_parent_id_idx" ON "legal_texts_articles" USING btree ("_parent_id");
  CREATE INDEX "legal_texts_document_idx" ON "legal_texts" USING btree ("document");
  CREATE INDEX "legal_texts_valid_from_idx" ON "legal_texts" USING btree ("valid_from");
  CREATE INDEX "legal_texts_review_by_idx" ON "legal_texts" USING btree ("review_by");
  CREATE INDEX "legal_texts_updated_at_idx" ON "legal_texts" USING btree ("updated_at");
  CREATE INDEX "legal_texts_created_at_idx" ON "legal_texts" USING btree ("created_at");
  CREATE INDEX "legal_texts__status_idx" ON "legal_texts" USING btree ("_status");
  CREATE INDEX "_legal_texts_v_version_articles_order_idx" ON "_legal_texts_v_version_articles" USING btree ("_order");
  CREATE INDEX "_legal_texts_v_version_articles_parent_id_idx" ON "_legal_texts_v_version_articles" USING btree ("_parent_id");
  CREATE INDEX "_legal_texts_v_parent_idx" ON "_legal_texts_v" USING btree ("parent_id");
  CREATE INDEX "_legal_texts_v_version_version_document_idx" ON "_legal_texts_v" USING btree ("version_document");
  CREATE INDEX "_legal_texts_v_version_version_valid_from_idx" ON "_legal_texts_v" USING btree ("version_valid_from");
  CREATE INDEX "_legal_texts_v_version_version_review_by_idx" ON "_legal_texts_v" USING btree ("version_review_by");
  CREATE INDEX "_legal_texts_v_version_version_updated_at_idx" ON "_legal_texts_v" USING btree ("version_updated_at");
  CREATE INDEX "_legal_texts_v_version_version_created_at_idx" ON "_legal_texts_v" USING btree ("version_created_at");
  CREATE INDEX "_legal_texts_v_version_version__status_idx" ON "_legal_texts_v" USING btree ("version__status");
  CREATE INDEX "_legal_texts_v_created_at_idx" ON "_legal_texts_v" USING btree ("created_at");
  CREATE INDEX "_legal_texts_v_updated_at_idx" ON "_legal_texts_v" USING btree ("updated_at");
  CREATE INDEX "_legal_texts_v_snapshot_idx" ON "_legal_texts_v" USING btree ("snapshot");
  CREATE INDEX "_legal_texts_v_published_locale_idx" ON "_legal_texts_v" USING btree ("published_locale");
  CREATE INDEX "_legal_texts_v_latest_idx" ON "_legal_texts_v" USING btree ("latest");
  CREATE INDEX "firm_documents_articles_order_idx" ON "firm_documents_articles" USING btree ("_order");
  CREATE INDEX "firm_documents_articles_parent_id_idx" ON "firm_documents_articles" USING btree ("_parent_id");
  CREATE INDEX "firm_documents_kind_idx" ON "firm_documents" USING btree ("kind");
  CREATE INDEX "firm_documents_state_idx" ON "firm_documents" USING btree ("state");
  CREATE INDEX "firm_documents_review_by_idx" ON "firm_documents" USING btree ("review_by");
  CREATE INDEX "firm_documents_updated_at_idx" ON "firm_documents" USING btree ("updated_at");
  CREATE INDEX "firm_documents_created_at_idx" ON "firm_documents" USING btree ("created_at");
  CREATE INDEX "_firm_documents_v_version_articles_order_idx" ON "_firm_documents_v_version_articles" USING btree ("_order");
  CREATE INDEX "_firm_documents_v_version_articles_parent_id_idx" ON "_firm_documents_v_version_articles" USING btree ("_parent_id");
  CREATE INDEX "_firm_documents_v_parent_idx" ON "_firm_documents_v" USING btree ("parent_id");
  CREATE INDEX "_firm_documents_v_version_version_kind_idx" ON "_firm_documents_v" USING btree ("version_kind");
  CREATE INDEX "_firm_documents_v_version_version_state_idx" ON "_firm_documents_v" USING btree ("version_state");
  CREATE INDEX "_firm_documents_v_version_version_review_by_idx" ON "_firm_documents_v" USING btree ("version_review_by");
  CREATE INDEX "_firm_documents_v_version_version_updated_at_idx" ON "_firm_documents_v" USING btree ("version_updated_at");
  CREATE INDEX "_firm_documents_v_version_version_created_at_idx" ON "_firm_documents_v" USING btree ("version_created_at");
  CREATE INDEX "_firm_documents_v_created_at_idx" ON "_firm_documents_v" USING btree ("created_at");
  CREATE INDEX "_firm_documents_v_updated_at_idx" ON "_firm_documents_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_complaints_fk" FOREIGN KEY ("complaints_id") REFERENCES "public"."complaints"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_texts_fk" FOREIGN KEY ("legal_texts_id") REFERENCES "public"."legal_texts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_firm_documents_fk" FOREIGN KEY ("firm_documents_id") REFERENCES "public"."firm_documents"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_legal_version_idx" ON "pages" USING btree ("legal_version");
  CREATE INDEX "_pages_v_version_version_legal_version_idx" ON "_pages_v" USING btree ("version_legal_version");
  CREATE INDEX "payload_locked_documents_rels_complaints_id_idx" ON "payload_locked_documents_rels" USING btree ("complaints_id");
  CREATE INDEX "payload_locked_documents_rels_legal_texts_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_texts_id");
  CREATE INDEX "payload_locked_documents_rels_firm_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("firm_documents_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "test_attempts_proctoring_accepted_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "users_accepted_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "leads_accepted_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_accepted_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "complaints" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "legal_texts_articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "legal_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_legal_texts_v_version_articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_legal_texts_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "firm_documents_articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "firm_documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_firm_documents_v_version_articles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_firm_documents_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "test_attempts_proctoring_accepted_texts" CASCADE;
  DROP TABLE "users_accepted_texts" CASCADE;
  DROP TABLE "leads_accepted_texts" CASCADE;
  DROP TABLE "orders_accepted_texts" CASCADE;
  DROP TABLE "complaints" CASCADE;
  DROP TABLE "legal_texts_articles" CASCADE;
  DROP TABLE "legal_texts" CASCADE;
  DROP TABLE "_legal_texts_v_version_articles" CASCADE;
  DROP TABLE "_legal_texts_v" CASCADE;
  DROP TABLE "firm_documents_articles" CASCADE;
  DROP TABLE "firm_documents" CASCADE;
  DROP TABLE "_firm_documents_v_version_articles" CASCADE;
  DROP TABLE "_firm_documents_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_complaints_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_legal_texts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_firm_documents_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'purchases', 'reminders', 'academy-mail', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'purchases', 'reminders', 'academy-mail', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  ALTER TABLE "todo_kinds" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_todo_kinds_kind";
  CREATE TYPE "public"."enum_todo_kinds_kind" AS ENUM('inquiry', 'certificate', 'recording', 'withdrawal', 'question', 'payment', 'receipt', 'ending', 'unread', 'figures', 'review', 'job', 'mail', 'backup', 'own');
  ALTER TABLE "todo_kinds" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_todo_kinds_kind" USING "kind"::"public"."enum_todo_kinds_kind";
  ALTER TABLE "_todo_v_version_kinds" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum__todo_v_version_kinds_kind";
  CREATE TYPE "public"."enum__todo_v_version_kinds_kind" AS ENUM('inquiry', 'certificate', 'recording', 'withdrawal', 'question', 'payment', 'receipt', 'ending', 'unread', 'figures', 'review', 'job', 'mail', 'backup', 'own');
  ALTER TABLE "_todo_v_version_kinds" ALTER COLUMN "kind" SET DATA TYPE "public"."enum__todo_v_version_kinds_kind" USING "kind"::"public"."enum__todo_v_version_kinds_kind";
  DROP INDEX "pages_legal_version_idx";
  DROP INDEX "_pages_v_version_version_legal_version_idx";
  DROP INDEX "payload_locked_documents_rels_complaints_id_idx";
  DROP INDEX "payload_locked_documents_rels_legal_texts_id_idx";
  DROP INDEX "payload_locked_documents_rels_firm_documents_id_idx";
  ALTER TABLE "pages" DROP COLUMN "legal_version";
  ALTER TABLE "_pages_v" DROP COLUMN "version_legal_version";
  ALTER TABLE "enrolments" DROP COLUMN "unwatched";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "complaints_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "legal_texts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "firm_documents_id";
  ALTER TABLE "site_settings" DROP COLUMN "search_months";
  ALTER TABLE "site_settings" DROP COLUMN "event_months";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_search_months";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_event_months";
  ALTER TABLE "withdrawal" DROP COLUMN "complaint_months";
  ALTER TABLE "_withdrawal_v" DROP COLUMN "version_complaint_months";
  DROP TYPE "public"."enum_complaints_state";
  DROP TYPE "public"."enum_complaints_how";
  DROP TYPE "public"."enum_complaints_demand";
  DROP TYPE "public"."enum_complaints_decision";
  DROP TYPE "public"."enum_complaints_reply";
  DROP TYPE "public"."enum_legal_texts_document";
  DROP TYPE "public"."enum_legal_texts_status";
  DROP TYPE "public"."enum__legal_texts_v_version_document";
  DROP TYPE "public"."enum__legal_texts_v_version_status";
  DROP TYPE "public"."enum__legal_texts_v_published_locale";
  DROP TYPE "public"."enum_firm_documents_kind";
  DROP TYPE "public"."enum_firm_documents_state";
  DROP TYPE "public"."enum__firm_documents_v_version_kind";
  DROP TYPE "public"."enum__firm_documents_v_version_state";`)
}
