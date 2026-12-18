import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_program_list_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_program_list_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_programs_brand" AS ENUM('konfirs', 'liro');
  CREATE TYPE "public"."enum_programs_licence_kind" AS ENUM('open-source', 'free', 'commercial');
  CREATE TYPE "public"."enum_programs_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__programs_v_version_brand" AS ENUM('konfirs', 'liro');
  CREATE TYPE "public"."enum__programs_v_version_licence_kind" AS ENUM('open-source', 'free', 'commercial');
  CREATE TYPE "public"."enum__programs_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__programs_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_releases_files_platform" AS ENUM('windows', 'macos', 'linux');
  CREATE TYPE "public"."enum_releases_files_architecture" AS ENUM('x64', 'arm64', 'universal');
  CREATE TYPE "public"."enum_releases_files_format" AS ENUM('exe', 'msi', 'dmg', 'appimage', 'deb', 'rpm', 'zip');
  CREATE TYPE "public"."enum_releases_channel" AS ENUM('stable', 'beta');
  ALTER TYPE "public"."enum_pages_blocks_form_form_kind" ADD VALUE 'likvidacija' BEFORE 'contact';
  ALTER TYPE "public"."enum_pages_blocks_form_form_kind" ADD VALUE 'licenca' BEFORE 'contact';
  ALTER TYPE "public"."enum__pages_v_blocks_form_form_kind" ADD VALUE 'likvidacija' BEFORE 'contact';
  ALTER TYPE "public"."enum__pages_v_blocks_form_form_kind" ADD VALUE 'licenca' BEFORE 'contact';
  ALTER TYPE "public"."enum_leads_kind" ADD VALUE 'likvidacija' BEFORE 'contact';
  ALTER TYPE "public"."enum_leads_kind" ADD VALUE 'licenca' BEFORE 'contact';
  CREATE TABLE "pages_blocks_program_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"spacing" "enum_pages_blocks_program_list_spacing" DEFAULT 'normal',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_program_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"spacing" "enum__pages_v_blocks_program_list_spacing" DEFAULT 'normal',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "programs_screenshots" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "programs_screenshots_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "programs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"slug" varchar,
  	"brand" "enum_programs_brand" DEFAULT 'liro',
  	"logo_id" integer,
  	"licence_kind" "enum_programs_licence_kind" DEFAULT 'free',
  	"spdx" varchar,
  	"source_url" varchar,
  	"docs_url" varchar,
  	"changelog_url" varchar,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_programs_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "programs_locales" (
  	"summary" varchar,
  	"description" jsonb,
  	"requirements" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_programs_v_version_screenshots" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_version_screenshots_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_programs_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_brand" "enum__programs_v_version_brand" DEFAULT 'liro',
  	"version_logo_id" integer,
  	"version_licence_kind" "enum__programs_v_version_licence_kind" DEFAULT 'free',
  	"version_spdx" varchar,
  	"version_source_url" varchar,
  	"version_docs_url" varchar,
  	"version_changelog_url" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__programs_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__programs_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_programs_v_locales" (
  	"version_summary" varchar,
  	"version_description" jsonb,
  	"version_requirements" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "releases_files" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_releases_files_platform" NOT NULL,
  	"architecture" "enum_releases_files_architecture" DEFAULT 'x64' NOT NULL,
  	"format" "enum_releases_files_format" NOT NULL,
  	"file_id" integer,
  	"url" varchar,
  	"sha256" varchar,
  	"bytes" numeric,
  	"code_signed" boolean DEFAULT false,
  	"downloads" numeric DEFAULT 0
  );
  
  CREATE TABLE "releases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"program_id" integer NOT NULL,
  	"version" varchar NOT NULL,
  	"released_on" timestamp(3) with time zone NOT NULL,
  	"channel" "enum_releases_channel" DEFAULT 'stable' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "releases_locales" (
  	"notes" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "program_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "releases_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "program_files_id" integer;
  ALTER TABLE "pages_blocks_program_list" ADD CONSTRAINT "pages_blocks_program_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_program_list" ADD CONSTRAINT "_pages_v_blocks_program_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_screenshots" ADD CONSTRAINT "programs_screenshots_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programs_screenshots" ADD CONSTRAINT "programs_screenshots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_screenshots_locales" ADD CONSTRAINT "programs_screenshots_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs_screenshots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs" ADD CONSTRAINT "programs_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programs_locales" ADD CONSTRAINT "programs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_screenshots" ADD CONSTRAINT "_programs_v_version_screenshots_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v_version_screenshots" ADD CONSTRAINT "_programs_v_version_screenshots_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_screenshots_locales" ADD CONSTRAINT "_programs_v_version_screenshots_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v_version_screenshots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_parent_id_programs_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v_locales" ADD CONSTRAINT "_programs_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "releases_files" ADD CONSTRAINT "releases_files_file_id_program_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."program_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "releases_files" ADD CONSTRAINT "releases_files_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."releases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "releases" ADD CONSTRAINT "releases_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."programs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "releases_locales" ADD CONSTRAINT "releases_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."releases"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_program_list_order_idx" ON "pages_blocks_program_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_program_list_parent_id_idx" ON "pages_blocks_program_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_program_list_path_idx" ON "pages_blocks_program_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_program_list_locale_idx" ON "pages_blocks_program_list" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_program_list_order_idx" ON "_pages_v_blocks_program_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_program_list_parent_id_idx" ON "_pages_v_blocks_program_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_program_list_path_idx" ON "_pages_v_blocks_program_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_program_list_locale_idx" ON "_pages_v_blocks_program_list" USING btree ("_locale");
  CREATE INDEX "programs_screenshots_order_idx" ON "programs_screenshots" USING btree ("_order");
  CREATE INDEX "programs_screenshots_parent_id_idx" ON "programs_screenshots" USING btree ("_parent_id");
  CREATE INDEX "programs_screenshots_image_idx" ON "programs_screenshots" USING btree ("image_id");
  CREATE UNIQUE INDEX "programs_screenshots_locales_locale_parent_id_unique" ON "programs_screenshots_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "programs_screenshots_locales_parent_id_idx" ON "programs_screenshots_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "programs_slug_idx" ON "programs" USING btree ("slug");
  CREATE INDEX "programs_logo_idx" ON "programs" USING btree ("logo_id");
  CREATE INDEX "programs_updated_at_idx" ON "programs" USING btree ("updated_at");
  CREATE INDEX "programs_created_at_idx" ON "programs" USING btree ("created_at");
  CREATE INDEX "programs__status_idx" ON "programs" USING btree ("_status");
  CREATE UNIQUE INDEX "programs_locales_locale_parent_id_unique" ON "programs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "programs_locales_parent_id_idx" ON "programs_locales" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_screenshots_order_idx" ON "_programs_v_version_screenshots" USING btree ("_order");
  CREATE INDEX "_programs_v_version_screenshots_parent_id_idx" ON "_programs_v_version_screenshots" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_screenshots_image_idx" ON "_programs_v_version_screenshots" USING btree ("image_id");
  CREATE UNIQUE INDEX "_programs_v_version_screenshots_locales_locale_parent_id_uni" ON "_programs_v_version_screenshots_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_programs_v_version_screenshots_locales_parent_id_idx" ON "_programs_v_version_screenshots_locales" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_parent_idx" ON "_programs_v" USING btree ("parent_id");
  CREATE INDEX "_programs_v_version_version_slug_idx" ON "_programs_v" USING btree ("version_slug");
  CREATE INDEX "_programs_v_version_version_logo_idx" ON "_programs_v" USING btree ("version_logo_id");
  CREATE INDEX "_programs_v_version_version_updated_at_idx" ON "_programs_v" USING btree ("version_updated_at");
  CREATE INDEX "_programs_v_version_version_created_at_idx" ON "_programs_v" USING btree ("version_created_at");
  CREATE INDEX "_programs_v_version_version__status_idx" ON "_programs_v" USING btree ("version__status");
  CREATE INDEX "_programs_v_created_at_idx" ON "_programs_v" USING btree ("created_at");
  CREATE INDEX "_programs_v_updated_at_idx" ON "_programs_v" USING btree ("updated_at");
  CREATE INDEX "_programs_v_snapshot_idx" ON "_programs_v" USING btree ("snapshot");
  CREATE INDEX "_programs_v_published_locale_idx" ON "_programs_v" USING btree ("published_locale");
  CREATE INDEX "_programs_v_latest_idx" ON "_programs_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_programs_v_locales_locale_parent_id_unique" ON "_programs_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_programs_v_locales_parent_id_idx" ON "_programs_v_locales" USING btree ("_parent_id");
  CREATE INDEX "releases_files_order_idx" ON "releases_files" USING btree ("_order");
  CREATE INDEX "releases_files_parent_id_idx" ON "releases_files" USING btree ("_parent_id");
  CREATE INDEX "releases_files_file_idx" ON "releases_files" USING btree ("file_id");
  CREATE INDEX "releases_program_idx" ON "releases" USING btree ("program_id");
  CREATE INDEX "releases_updated_at_idx" ON "releases" USING btree ("updated_at");
  CREATE INDEX "releases_created_at_idx" ON "releases" USING btree ("created_at");
  CREATE UNIQUE INDEX "releases_locales_locale_parent_id_unique" ON "releases_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "releases_locales_parent_id_idx" ON "releases_locales" USING btree ("_parent_id");
  CREATE INDEX "program_files_updated_at_idx" ON "program_files" USING btree ("updated_at");
  CREATE INDEX "program_files_created_at_idx" ON "program_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "program_files_filename_idx" ON "program_files" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_releases_fk" FOREIGN KEY ("releases_id") REFERENCES "public"."releases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_program_files_fk" FOREIGN KEY ("program_files_id") REFERENCES "public"."program_files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_programs_id_idx" ON "payload_locked_documents_rels" USING btree ("programs_id");
  CREATE INDEX "payload_locked_documents_rels_releases_id_idx" ON "payload_locked_documents_rels" USING btree ("releases_id");
  CREATE INDEX "payload_locked_documents_rels_program_files_id_idx" ON "payload_locked_documents_rels" USING btree ("program_files_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_program_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_program_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_screenshots" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_screenshots_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_screenshots" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_screenshots_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "releases_files" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "releases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "releases_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "program_files" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_program_list" CASCADE;
  DROP TABLE "_pages_v_blocks_program_list" CASCADE;
  DROP TABLE "programs_screenshots" CASCADE;
  DROP TABLE "programs_screenshots_locales" CASCADE;
  DROP TABLE "programs" CASCADE;
  DROP TABLE "programs_locales" CASCADE;
  DROP TABLE "_programs_v_version_screenshots" CASCADE;
  DROP TABLE "_programs_v_version_screenshots_locales" CASCADE;
  DROP TABLE "_programs_v" CASCADE;
  DROP TABLE "_programs_v_locales" CASCADE;
  DROP TABLE "releases_files" CASCADE;
  DROP TABLE "releases" CASCADE;
  DROP TABLE "releases_locales" CASCADE;
  DROP TABLE "program_files" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_programs_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_releases_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_program_files_fk";
  
  ALTER TABLE "pages_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_blocks_form_form_kind";
  CREATE TYPE "public"."enum_pages_blocks_form_form_kind" AS ENUM('intake', 'prelazak', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  ALTER TABLE "pages_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE "public"."enum_pages_blocks_form_form_kind" USING "form_kind"::"public"."enum_pages_blocks_form_form_kind";
  ALTER TABLE "_pages_v_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_blocks_form_form_kind";
  CREATE TYPE "public"."enum__pages_v_blocks_form_form_kind" AS ENUM('intake', 'prelazak', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  ALTER TABLE "_pages_v_blocks_form" ALTER COLUMN "form_kind" SET DATA TYPE "public"."enum__pages_v_blocks_form_form_kind" USING "form_kind"::"public"."enum__pages_v_blocks_form_form_kind";
  ALTER TABLE "leads" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_leads_kind";
  CREATE TYPE "public"."enum_leads_kind" AS ENUM('intake', 'prelazak', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  ALTER TABLE "leads" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_leads_kind" USING "kind"::"public"."enum_leads_kind";
  DROP INDEX "payload_locked_documents_rels_programs_id_idx";
  DROP INDEX "payload_locked_documents_rels_releases_id_idx";
  DROP INDEX "payload_locked_documents_rels_program_files_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "programs_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "releases_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "program_files_id";
  DROP TYPE "public"."enum_pages_blocks_program_list_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_program_list_spacing";
  DROP TYPE "public"."enum_programs_brand";
  DROP TYPE "public"."enum_programs_licence_kind";
  DROP TYPE "public"."enum_programs_status";
  DROP TYPE "public"."enum__programs_v_version_brand";
  DROP TYPE "public"."enum__programs_v_version_licence_kind";
  DROP TYPE "public"."enum__programs_v_version_status";
  DROP TYPE "public"."enum__programs_v_published_locale";
  DROP TYPE "public"."enum_releases_files_platform";
  DROP TYPE "public"."enum_releases_files_architecture";
  DROP TYPE "public"."enum_releases_files_format";
  DROP TYPE "public"."enum_releases_channel";`)
}
