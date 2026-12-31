import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_guided_forms_steps_questions_choices_icon" AS ENUM('sunset', 'briefcase', 'minimize', 'calendar', 'clock', 'building', 'store', 'users', 'user', 'file-text', 'folder', 'laptop', 'landmark', 'banknote', 'truck', 'package', 'handshake', 'graduation-cap', 'plug', 'scale', 'heart', 'message', 'shield', 'check', 'x', 'help');
  CREATE TYPE "public"."enum_guided_forms_steps_questions_kind" AS ENUM('one', 'many', 'counts', 'text', 'long', 'files');
  CREATE TYPE "public"."enum_guided_forms_kind" AS ENUM('likvidacija', 'predaja', 'saradnja', 'licenca', 'contact', 'one-question', 'cfo', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question');
  CREATE TYPE "public"."enum__guided_forms_v_version_steps_questions_choices_icon" AS ENUM('sunset', 'briefcase', 'minimize', 'calendar', 'clock', 'building', 'store', 'users', 'user', 'file-text', 'folder', 'laptop', 'landmark', 'banknote', 'truck', 'package', 'handshake', 'graduation-cap', 'plug', 'scale', 'heart', 'message', 'shield', 'check', 'x', 'help');
  CREATE TYPE "public"."enum__guided_forms_v_version_steps_questions_kind" AS ENUM('one', 'many', 'counts', 'text', 'long', 'files');
  CREATE TYPE "public"."enum__guided_forms_v_version_kind" AS ENUM('likvidacija', 'predaja', 'saradnja', 'licenca', 'contact', 'one-question', 'cfo', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question');
  ALTER TYPE "public"."enum_pages_blocks_form_form_kind" ADD VALUE 'predaja' BEFORE 'licenca';
  ALTER TYPE "public"."enum_pages_blocks_form_form_kind" ADD VALUE 'saradnja' BEFORE 'licenca';
  ALTER TYPE "public"."enum__pages_v_blocks_form_form_kind" ADD VALUE 'predaja' BEFORE 'licenca';
  ALTER TYPE "public"."enum__pages_v_blocks_form_form_kind" ADD VALUE 'saradnja' BEFORE 'licenca';
  ALTER TYPE "public"."enum_leads_kind" ADD VALUE 'predaja' BEFORE 'licenca';
  ALTER TYPE "public"."enum_leads_kind" ADD VALUE 'saradnja' BEFORE 'licenca';
  CREATE TABLE "guided_forms_steps_questions_choices" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_guided_forms_steps_questions_choices_icon",
  	"key" varchar
  );
  
  CREATE TABLE "guided_forms_steps_questions_choices_locales" (
  	"label" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "guided_forms_steps_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_guided_forms_steps_questions_kind" DEFAULT 'one' NOT NULL,
  	"required" boolean DEFAULT false,
  	"depends_on" varchar,
  	"depends_value" varchar,
  	"key" varchar
  );
  
  CREATE TABLE "guided_forms_steps_questions_locales" (
  	"text" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "guided_forms_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "guided_forms_steps_locales" (
  	"title" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "guided_forms_done_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "guided_forms_done_steps_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "guided_forms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"kind" "enum_guided_forms_kind" NOT NULL,
  	"active" boolean DEFAULT true,
  	"mail_subject" varchar,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "guided_forms_locales" (
  	"note" varchar,
  	"company_label" varchar,
  	"done_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_guided_forms_v_version_steps_questions_choices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__guided_forms_v_version_steps_questions_choices_icon",
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guided_forms_v_version_steps_questions_choices_locales" (
  	"label" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_guided_forms_v_version_steps_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__guided_forms_v_version_steps_questions_kind" DEFAULT 'one' NOT NULL,
  	"required" boolean DEFAULT false,
  	"depends_on" varchar,
  	"depends_value" varchar,
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guided_forms_v_version_steps_questions_locales" (
  	"text" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_guided_forms_v_version_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guided_forms_v_version_steps_locales" (
  	"title" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_guided_forms_v_version_done_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_guided_forms_v_version_done_steps_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_guided_forms_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_kind" "enum__guided_forms_v_version_kind" NOT NULL,
  	"version_active" boolean DEFAULT true,
  	"version_mail_subject" varchar,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_guided_forms_v_locales" (
  	"version_note" varchar,
  	"version_company_label" varchar,
  	"version_done_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "guided_forms_id" integer;
  ALTER TABLE "guided_forms_steps_questions_choices" ADD CONSTRAINT "guided_forms_steps_questions_choices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms_steps_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_steps_questions_choices_locales" ADD CONSTRAINT "guided_forms_steps_questions_choices_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms_steps_questions_choices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_steps_questions" ADD CONSTRAINT "guided_forms_steps_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_steps_questions_locales" ADD CONSTRAINT "guided_forms_steps_questions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms_steps_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_steps" ADD CONSTRAINT "guided_forms_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_steps_locales" ADD CONSTRAINT "guided_forms_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_done_steps" ADD CONSTRAINT "guided_forms_done_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_done_steps_locales" ADD CONSTRAINT "guided_forms_done_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms_done_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guided_forms_locales" ADD CONSTRAINT "guided_forms_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guided_forms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_steps_questions_choices" ADD CONSTRAINT "_guided_forms_v_version_steps_questions_choices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v_version_steps_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_steps_questions_choices_locales" ADD CONSTRAINT "_guided_forms_v_version_steps_questions_choices_locales_p_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v_version_steps_questions_choices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_steps_questions" ADD CONSTRAINT "_guided_forms_v_version_steps_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v_version_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_steps_questions_locales" ADD CONSTRAINT "_guided_forms_v_version_steps_questions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v_version_steps_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_steps" ADD CONSTRAINT "_guided_forms_v_version_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_steps_locales" ADD CONSTRAINT "_guided_forms_v_version_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v_version_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_done_steps" ADD CONSTRAINT "_guided_forms_v_version_done_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_version_done_steps_locales" ADD CONSTRAINT "_guided_forms_v_version_done_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v_version_done_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guided_forms_v" ADD CONSTRAINT "_guided_forms_v_parent_id_guided_forms_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."guided_forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_guided_forms_v_locales" ADD CONSTRAINT "_guided_forms_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guided_forms_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "guided_forms_steps_questions_choices_order_idx" ON "guided_forms_steps_questions_choices" USING btree ("_order");
  CREATE INDEX "guided_forms_steps_questions_choices_parent_id_idx" ON "guided_forms_steps_questions_choices" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "guided_forms_steps_questions_choices_locales_locale_parent_i" ON "guided_forms_steps_questions_choices_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "guided_forms_steps_questions_choices_locales_parent_id_idx" ON "guided_forms_steps_questions_choices_locales" USING btree ("_parent_id");
  CREATE INDEX "guided_forms_steps_questions_order_idx" ON "guided_forms_steps_questions" USING btree ("_order");
  CREATE INDEX "guided_forms_steps_questions_parent_id_idx" ON "guided_forms_steps_questions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "guided_forms_steps_questions_locales_locale_parent_id_unique" ON "guided_forms_steps_questions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "guided_forms_steps_questions_locales_parent_id_idx" ON "guided_forms_steps_questions_locales" USING btree ("_parent_id");
  CREATE INDEX "guided_forms_steps_order_idx" ON "guided_forms_steps" USING btree ("_order");
  CREATE INDEX "guided_forms_steps_parent_id_idx" ON "guided_forms_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "guided_forms_steps_locales_locale_parent_id_unique" ON "guided_forms_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "guided_forms_steps_locales_parent_id_idx" ON "guided_forms_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "guided_forms_done_steps_order_idx" ON "guided_forms_done_steps" USING btree ("_order");
  CREATE INDEX "guided_forms_done_steps_parent_id_idx" ON "guided_forms_done_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "guided_forms_done_steps_locales_locale_parent_id_unique" ON "guided_forms_done_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "guided_forms_done_steps_locales_parent_id_idx" ON "guided_forms_done_steps_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "guided_forms_kind_idx" ON "guided_forms" USING btree ("kind");
  CREATE INDEX "guided_forms_updated_at_idx" ON "guided_forms" USING btree ("updated_at");
  CREATE INDEX "guided_forms_created_at_idx" ON "guided_forms" USING btree ("created_at");
  CREATE UNIQUE INDEX "guided_forms_locales_locale_parent_id_unique" ON "guided_forms_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "guided_forms_locales_parent_id_idx" ON "guided_forms_locales" USING btree ("_parent_id");
  CREATE INDEX "_guided_forms_v_version_steps_questions_choices_order_idx" ON "_guided_forms_v_version_steps_questions_choices" USING btree ("_order");
  CREATE INDEX "_guided_forms_v_version_steps_questions_choices_parent_id_idx" ON "_guided_forms_v_version_steps_questions_choices" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_guided_forms_v_version_steps_questions_choices_locales_loca" ON "_guided_forms_v_version_steps_questions_choices_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_guided_forms_v_version_steps_questions_choices_locales__idx" ON "_guided_forms_v_version_steps_questions_choices_locales" USING btree ("_parent_id");
  CREATE INDEX "_guided_forms_v_version_steps_questions_order_idx" ON "_guided_forms_v_version_steps_questions" USING btree ("_order");
  CREATE INDEX "_guided_forms_v_version_steps_questions_parent_id_idx" ON "_guided_forms_v_version_steps_questions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_guided_forms_v_version_steps_questions_locales_locale_paren" ON "_guided_forms_v_version_steps_questions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_guided_forms_v_version_steps_questions_locales_parent_i_idx" ON "_guided_forms_v_version_steps_questions_locales" USING btree ("_parent_id");
  CREATE INDEX "_guided_forms_v_version_steps_order_idx" ON "_guided_forms_v_version_steps" USING btree ("_order");
  CREATE INDEX "_guided_forms_v_version_steps_parent_id_idx" ON "_guided_forms_v_version_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_guided_forms_v_version_steps_locales_locale_parent_id_uniqu" ON "_guided_forms_v_version_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_guided_forms_v_version_steps_locales_parent_id_idx" ON "_guided_forms_v_version_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "_guided_forms_v_version_done_steps_order_idx" ON "_guided_forms_v_version_done_steps" USING btree ("_order");
  CREATE INDEX "_guided_forms_v_version_done_steps_parent_id_idx" ON "_guided_forms_v_version_done_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_guided_forms_v_version_done_steps_locales_locale_parent_id_" ON "_guided_forms_v_version_done_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_guided_forms_v_version_done_steps_locales_parent_id_idx" ON "_guided_forms_v_version_done_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "_guided_forms_v_parent_idx" ON "_guided_forms_v" USING btree ("parent_id");
  CREATE INDEX "_guided_forms_v_version_version_kind_idx" ON "_guided_forms_v" USING btree ("version_kind");
  CREATE INDEX "_guided_forms_v_version_version_updated_at_idx" ON "_guided_forms_v" USING btree ("version_updated_at");
  CREATE INDEX "_guided_forms_v_version_version_created_at_idx" ON "_guided_forms_v" USING btree ("version_created_at");
  CREATE INDEX "_guided_forms_v_created_at_idx" ON "_guided_forms_v" USING btree ("created_at");
  CREATE INDEX "_guided_forms_v_updated_at_idx" ON "_guided_forms_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_guided_forms_v_locales_locale_parent_id_unique" ON "_guided_forms_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_guided_forms_v_locales_parent_id_idx" ON "_guided_forms_v_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_guided_forms_fk" FOREIGN KEY ("guided_forms_id") REFERENCES "public"."guided_forms"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_guided_forms_id_idx" ON "payload_locked_documents_rels" USING btree ("guided_forms_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "guided_forms_steps_questions_choices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_steps_questions_choices_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_steps_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_steps_questions_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_steps_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_done_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_done_steps_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "guided_forms_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_steps_questions_choices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_steps_questions_choices_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_steps_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_steps_questions_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_steps_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_done_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_version_done_steps_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_guided_forms_v_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "guided_forms_steps_questions_choices" CASCADE;
  DROP TABLE "guided_forms_steps_questions_choices_locales" CASCADE;
  DROP TABLE "guided_forms_steps_questions" CASCADE;
  DROP TABLE "guided_forms_steps_questions_locales" CASCADE;
  DROP TABLE "guided_forms_steps" CASCADE;
  DROP TABLE "guided_forms_steps_locales" CASCADE;
  DROP TABLE "guided_forms_done_steps" CASCADE;
  DROP TABLE "guided_forms_done_steps_locales" CASCADE;
  DROP TABLE "guided_forms" CASCADE;
  DROP TABLE "guided_forms_locales" CASCADE;
  DROP TABLE "_guided_forms_v_version_steps_questions_choices" CASCADE;
  DROP TABLE "_guided_forms_v_version_steps_questions_choices_locales" CASCADE;
  DROP TABLE "_guided_forms_v_version_steps_questions" CASCADE;
  DROP TABLE "_guided_forms_v_version_steps_questions_locales" CASCADE;
  DROP TABLE "_guided_forms_v_version_steps" CASCADE;
  DROP TABLE "_guided_forms_v_version_steps_locales" CASCADE;
  DROP TABLE "_guided_forms_v_version_done_steps" CASCADE;
  DROP TABLE "_guided_forms_v_version_done_steps_locales" CASCADE;
  DROP TABLE "_guided_forms_v" CASCADE;
  DROP TABLE "_guided_forms_v_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_guided_forms_fk";
  
  ALTER TABLE "pages_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_blocks_form_form_kind";
  CREATE TYPE "public"."enum_pages_blocks_form_form_kind" AS ENUM('intake', 'prelazak', 'likvidacija', 'licenca', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  ALTER TABLE "pages_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE "public"."enum_pages_blocks_form_form_kind" USING "form_kind"::"public"."enum_pages_blocks_form_form_kind";
  ALTER TABLE "_pages_v_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_blocks_form_form_kind";
  CREATE TYPE "public"."enum__pages_v_blocks_form_form_kind" AS ENUM('intake', 'prelazak', 'likvidacija', 'licenca', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  ALTER TABLE "_pages_v_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE "public"."enum__pages_v_blocks_form_form_kind" USING "form_kind"::"public"."enum__pages_v_blocks_form_form_kind";
  ALTER TABLE "leads" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_leads_kind";
  CREATE TYPE "public"."enum_leads_kind" AS ENUM('intake', 'prelazak', 'likvidacija', 'licenca', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  ALTER TABLE "leads" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_leads_kind" USING "kind"::"public"."enum_leads_kind";
  DROP INDEX "payload_locked_documents_rels_guided_forms_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "guided_forms_id";
  DROP TYPE "public"."enum_guided_forms_steps_questions_choices_icon";
  DROP TYPE "public"."enum_guided_forms_steps_questions_kind";
  DROP TYPE "public"."enum_guided_forms_kind";
  DROP TYPE "public"."enum__guided_forms_v_version_steps_questions_choices_icon";
  DROP TYPE "public"."enum__guided_forms_v_version_steps_questions_kind";
  DROP TYPE "public"."enum__guided_forms_v_version_kind";`)
}
