import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_value_cards_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_step_line_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_faq_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_form_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_training_list_kind" AS ENUM('all', 'obuka', 'seminar', 'kurs');
  CREATE TYPE "public"."enum_pages_blocks_training_list_pricing" AS ENUM('all', 'free', 'paid');
  CREATE TYPE "public"."enum__pages_v_blocks_value_cards_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_step_line_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_form_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_training_list_kind" AS ENUM('all', 'obuka', 'seminar', 'kurs');
  CREATE TYPE "public"."enum__pages_v_blocks_training_list_pricing" AS ENUM('all', 'free', 'paid');
  CREATE TYPE "public"."enum_invoices_sent_how" AS ENUM('email', 'sef', 'rucno');
  CREATE TYPE "public"."enum_invoices_sef_status" AS ENUM('nije-potrebno', 'ceka', 'poslato', 'greska');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'pending-invoices';
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'search-retention';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'pending-invoices';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'search-retention';
  CREATE TABLE "pages_blocks_training_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"count" numeric DEFAULT 6,
  	"kind" "enum_pages_blocks_training_list_kind" DEFAULT 'all',
  	"pricing" "enum_pages_blocks_training_list_pricing" DEFAULT 'all',
  	"starting_soon" boolean DEFAULT false,
  	"more_label" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_training_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"count" numeric DEFAULT 6,
  	"kind" "enum__pages_v_blocks_training_list_kind" DEFAULT 'all',
  	"pricing" "enum__pages_v_blocks_training_list_pricing" DEFAULT 'all',
  	"starting_soon" boolean DEFAULT false,
  	"more_label" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "allowed_signers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sha256" varchar NOT NULL,
  	"holder" varchar NOT NULL,
  	"issuer" varchar,
  	"subject" varchar,
  	"not_before" timestamp(3) with time zone,
  	"not_after" timestamp(3) with time zone,
  	"active" boolean DEFAULT true,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "search_synonyms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"term" varchar NOT NULL,
  	"synonyms" varchar NOT NULL,
  	"both" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "search_queries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"query" varchar NOT NULL,
  	"normalized" varchar,
  	"results" numeric NOT NULL,
  	"site" varchar,
  	"locale" varchar,
  	"clicked_path" varchar,
  	"clicked_position" numeric,
  	"clicked_kind" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "search_pins" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"query" varchar NOT NULL,
  	"path" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"excerpt" varchar,
  	"site" varchar DEFAULT 'www',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "pages_blocks_value_cards" ADD COLUMN "spacing" "enum_pages_blocks_value_cards_spacing" DEFAULT 'normal';
  ALTER TABLE "pages_blocks_step_line" ADD COLUMN "spacing" "enum_pages_blocks_step_line_spacing" DEFAULT 'normal';
  ALTER TABLE "pages_blocks_faq" ADD COLUMN "spacing" "enum_pages_blocks_faq_spacing" DEFAULT 'normal';
  ALTER TABLE "pages_blocks_form" ADD COLUMN "spacing" "enum_pages_blocks_form_spacing" DEFAULT 'normal';
  ALTER TABLE "_pages_v_blocks_value_cards" ADD COLUMN "spacing" "enum__pages_v_blocks_value_cards_spacing" DEFAULT 'normal';
  ALTER TABLE "_pages_v_blocks_step_line" ADD COLUMN "spacing" "enum__pages_v_blocks_step_line_spacing" DEFAULT 'normal';
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN "spacing" "enum__pages_v_blocks_faq_spacing" DEFAULT 'normal';
  ALTER TABLE "_pages_v_blocks_form" ADD COLUMN "spacing" "enum__pages_v_blocks_form_spacing" DEFAULT 'normal';
  ALTER TABLE "certificates_versions" ADD COLUMN "signer_name" varchar;
  ALTER TABLE "certificates_versions" ADD COLUMN "signer_issuer" varchar;
  ALTER TABLE "certificates_versions" ADD COLUMN "timestamped" boolean DEFAULT false;
  ALTER TABLE "certificates_versions" ADD COLUMN "timestamp_trusted" boolean DEFAULT false;
  ALTER TABLE "invoices" ADD COLUMN "sent_how" "enum_invoices_sent_how";
  ALTER TABLE "invoices" ADD COLUMN "sent_to" varchar;
  ALTER TABLE "invoices" ADD COLUMN "sef_status" "enum_invoices_sef_status" DEFAULT 'nije-potrebno';
  ALTER TABLE "invoices" ADD COLUMN "sef_attempts" numeric DEFAULT 0;
  ALTER TABLE "invoices" ADD COLUMN "sef_last_error" varchar;
  ALTER TABLE "invoices" ADD COLUMN "sef_last_tried_at" timestamp(3) with time zone;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "allowed_signers_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "search_synonyms_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "search_queries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "search_pins_id" integer;
  ALTER TABLE "academy" ADD COLUMN "signature_box" boolean DEFAULT false;
  ALTER TABLE "document_settings" ADD COLUMN "footer_show" boolean DEFAULT true;
  ALTER TABLE "document_settings" ADD COLUMN "footer_line" varchar DEFAULT 'Napravljeno na konfirs.com';
  ALTER TABLE "pages_blocks_training_list" ADD CONSTRAINT "pages_blocks_training_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_training_list" ADD CONSTRAINT "_pages_v_blocks_training_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_training_list_order_idx" ON "pages_blocks_training_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_training_list_parent_id_idx" ON "pages_blocks_training_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_training_list_path_idx" ON "pages_blocks_training_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_training_list_locale_idx" ON "pages_blocks_training_list" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_training_list_order_idx" ON "_pages_v_blocks_training_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_training_list_parent_id_idx" ON "_pages_v_blocks_training_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_training_list_path_idx" ON "_pages_v_blocks_training_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_training_list_locale_idx" ON "_pages_v_blocks_training_list" USING btree ("_locale");
  CREATE UNIQUE INDEX "allowed_signers_sha256_idx" ON "allowed_signers" USING btree ("sha256");
  CREATE INDEX "allowed_signers_not_after_idx" ON "allowed_signers" USING btree ("not_after");
  CREATE INDEX "allowed_signers_updated_at_idx" ON "allowed_signers" USING btree ("updated_at");
  CREATE INDEX "allowed_signers_created_at_idx" ON "allowed_signers" USING btree ("created_at");
  CREATE INDEX "search_synonyms_term_idx" ON "search_synonyms" USING btree ("term");
  CREATE INDEX "search_synonyms_updated_at_idx" ON "search_synonyms" USING btree ("updated_at");
  CREATE INDEX "search_synonyms_created_at_idx" ON "search_synonyms" USING btree ("created_at");
  CREATE INDEX "search_queries_query_idx" ON "search_queries" USING btree ("query");
  CREATE INDEX "search_queries_normalized_idx" ON "search_queries" USING btree ("normalized");
  CREATE INDEX "search_queries_results_idx" ON "search_queries" USING btree ("results");
  CREATE INDEX "search_queries_updated_at_idx" ON "search_queries" USING btree ("updated_at");
  CREATE INDEX "search_queries_created_at_idx" ON "search_queries" USING btree ("created_at");
  CREATE INDEX "search_pins_query_idx" ON "search_pins" USING btree ("query");
  CREATE INDEX "search_pins_updated_at_idx" ON "search_pins" USING btree ("updated_at");
  CREATE INDEX "search_pins_created_at_idx" ON "search_pins" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_allowed_signers_fk" FOREIGN KEY ("allowed_signers_id") REFERENCES "public"."allowed_signers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_synonyms_fk" FOREIGN KEY ("search_synonyms_id") REFERENCES "public"."search_synonyms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_queries_fk" FOREIGN KEY ("search_queries_id") REFERENCES "public"."search_queries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_search_pins_fk" FOREIGN KEY ("search_pins_id") REFERENCES "public"."search_pins"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "invoices_sef_sef_status_idx" ON "invoices" USING btree ("sef_status");
  CREATE INDEX "payload_locked_documents_rels_allowed_signers_id_idx" ON "payload_locked_documents_rels" USING btree ("allowed_signers_id");
  CREATE INDEX "payload_locked_documents_rels_search_synonyms_id_idx" ON "payload_locked_documents_rels" USING btree ("search_synonyms_id");
  CREATE INDEX "payload_locked_documents_rels_search_queries_id_idx" ON "payload_locked_documents_rels" USING btree ("search_queries_id");
  CREATE INDEX "payload_locked_documents_rels_search_pins_id_idx" ON "payload_locked_documents_rels" USING btree ("search_pins_id");
  ALTER TABLE "documents" DROP COLUMN "engine_number";
  ALTER TABLE "academy" DROP COLUMN "signer_subject";
  ALTER TABLE "academy" DROP COLUMN "signer_serial";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_training_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_training_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "allowed_signers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_synonyms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_queries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_pins" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_training_list" CASCADE;
  DROP TABLE "_pages_v_blocks_training_list" CASCADE;
  DROP TABLE "allowed_signers" CASCADE;
  DROP TABLE "search_synonyms" CASCADE;
  DROP TABLE "search_queries" CASCADE;
  DROP TABLE "search_pins" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_allowed_signers_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_synonyms_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_queries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_search_pins_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "invoices_sef_sef_status_idx";
  DROP INDEX "payload_locked_documents_rels_allowed_signers_id_idx";
  DROP INDEX "payload_locked_documents_rels_search_synonyms_id_idx";
  DROP INDEX "payload_locked_documents_rels_search_queries_id_idx";
  DROP INDEX "payload_locked_documents_rels_search_pins_id_idx";
  ALTER TABLE "documents" ADD COLUMN "engine_number" varchar;
  ALTER TABLE "academy" ADD COLUMN "signer_subject" varchar;
  ALTER TABLE "academy" ADD COLUMN "signer_serial" varchar;
  ALTER TABLE "pages_blocks_value_cards" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_step_line" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_form" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_value_cards" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_step_line" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_form" DROP COLUMN "spacing";
  ALTER TABLE "certificates_versions" DROP COLUMN "signer_name";
  ALTER TABLE "certificates_versions" DROP COLUMN "signer_issuer";
  ALTER TABLE "certificates_versions" DROP COLUMN "timestamped";
  ALTER TABLE "certificates_versions" DROP COLUMN "timestamp_trusted";
  ALTER TABLE "invoices" DROP COLUMN "sent_how";
  ALTER TABLE "invoices" DROP COLUMN "sent_to";
  ALTER TABLE "invoices" DROP COLUMN "sef_status";
  ALTER TABLE "invoices" DROP COLUMN "sef_attempts";
  ALTER TABLE "invoices" DROP COLUMN "sef_last_error";
  ALTER TABLE "invoices" DROP COLUMN "sef_last_tried_at";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "allowed_signers_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "search_synonyms_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "search_queries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "search_pins_id";
  ALTER TABLE "academy" DROP COLUMN "signature_box";
  ALTER TABLE "document_settings" DROP COLUMN "footer_show";
  ALTER TABLE "document_settings" DROP COLUMN "footer_line";
  DROP TYPE "public"."enum_pages_blocks_value_cards_spacing";
  DROP TYPE "public"."enum_pages_blocks_step_line_spacing";
  DROP TYPE "public"."enum_pages_blocks_faq_spacing";
  DROP TYPE "public"."enum_pages_blocks_form_spacing";
  DROP TYPE "public"."enum_pages_blocks_training_list_kind";
  DROP TYPE "public"."enum_pages_blocks_training_list_pricing";
  DROP TYPE "public"."enum__pages_v_blocks_value_cards_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_step_line_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_faq_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_form_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_training_list_kind";
  DROP TYPE "public"."enum__pages_v_blocks_training_list_pricing";
  DROP TYPE "public"."enum_invoices_sent_how";
  DROP TYPE "public"."enum_invoices_sef_status";`)
}
