import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_redirects_source" AS ENUM('typed', 'moved');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'index-now';
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'schedulePublish';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'index-now';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'schedulePublish';
  CREATE TABLE "search_engines_profiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "search_engines" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"google_code" varchar,
  	"bing_code" varchar,
  	"index_now" boolean DEFAULT false,
  	"index_now_key" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_search_engines_v_version_profiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_search_engines_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_google_code" varchar,
  	"version_bing_code" varchar,
  	"version_index_now" boolean DEFAULT false,
  	"version_index_now_key" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_route_words" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"path" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_route_words_locales" (
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_sites_route_words" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"path" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sites_route_words_locales" (
  	"title" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_pages_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "categories" ADD COLUMN "seo_noindex" boolean DEFAULT false;
  ALTER TABLE "categories" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "categories" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "categories_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "categories_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_seo_noindex" boolean DEFAULT false;
  ALTER TABLE "_categories_v" ADD COLUMN "version_seo_og_image_id" integer;
  ALTER TABLE "_categories_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_categories_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_categories_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "series" ADD COLUMN "seo_noindex" boolean DEFAULT false;
  ALTER TABLE "series" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "series" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "series_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "series_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_series_v" ADD COLUMN "version_seo_noindex" boolean DEFAULT false;
  ALTER TABLE "_series_v" ADD COLUMN "version_seo_og_image_id" integer;
  ALTER TABLE "_series_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_series_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_series_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "programs" ADD COLUMN "seo_noindex" boolean DEFAULT false;
  ALTER TABLE "programs" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "programs" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "programs_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "programs_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_programs_v" ADD COLUMN "version_seo_noindex" boolean DEFAULT false;
  ALTER TABLE "_programs_v" ADD COLUMN "version_seo_og_image_id" integer;
  ALTER TABLE "_programs_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_programs_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_programs_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "industries" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_industries_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "glossary" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_glossary_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "case_studies" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "documents" ADD COLUMN "seo_noindex" boolean DEFAULT false;
  ALTER TABLE "documents" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "documents" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "documents_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "documents_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_documents_v" ADD COLUMN "version_seo_noindex" boolean DEFAULT false;
  ALTER TABLE "_documents_v" ADD COLUMN "version_seo_og_image_id" integer;
  ALTER TABLE "_documents_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_documents_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_documents_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "knowledge_base" ADD COLUMN "seo_noindex" boolean DEFAULT false;
  ALTER TABLE "knowledge_base" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "knowledge_base" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "knowledge_base_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "knowledge_base_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_knowledge_base_v" ADD COLUMN "version_seo_noindex" boolean DEFAULT false;
  ALTER TABLE "_knowledge_base_v" ADD COLUMN "version_seo_og_image_id" integer;
  ALTER TABLE "_knowledge_base_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_knowledge_base_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_knowledge_base_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "calculators" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_calculators_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "code_lists" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_code_lists_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "courses" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_courses_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "redirects" ADD COLUMN "source" "enum_redirects_source" DEFAULT 'typed';
  ALTER TABLE "search_engines_profiles" ADD CONSTRAINT "search_engines_profiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."search_engines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_search_engines_v_version_profiles" ADD CONSTRAINT "_search_engines_v_version_profiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_search_engines_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_route_words" ADD CONSTRAINT "site_settings_sites_route_words_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_route_words_locales" ADD CONSTRAINT "site_settings_sites_route_words_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites_route_words"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_route_words" ADD CONSTRAINT "_site_settings_v_version_sites_route_words_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_route_words_locales" ADD CONSTRAINT "_site_settings_v_version_sites_route_words_locales_parent_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites_route_words"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "search_engines_profiles_order_idx" ON "search_engines_profiles" USING btree ("_order");
  CREATE INDEX "search_engines_profiles_parent_id_idx" ON "search_engines_profiles" USING btree ("_parent_id");
  CREATE INDEX "_search_engines_v_version_profiles_order_idx" ON "_search_engines_v_version_profiles" USING btree ("_order");
  CREATE INDEX "_search_engines_v_version_profiles_parent_id_idx" ON "_search_engines_v_version_profiles" USING btree ("_parent_id");
  CREATE INDEX "_search_engines_v_created_at_idx" ON "_search_engines_v" USING btree ("created_at");
  CREATE INDEX "_search_engines_v_updated_at_idx" ON "_search_engines_v" USING btree ("updated_at");
  CREATE INDEX "site_settings_sites_route_words_order_idx" ON "site_settings_sites_route_words" USING btree ("_order");
  CREATE INDEX "site_settings_sites_route_words_parent_id_idx" ON "site_settings_sites_route_words" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_sites_route_words_locales_locale_parent_id_uni" ON "site_settings_sites_route_words_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_sites_route_words_locales_parent_id_idx" ON "site_settings_sites_route_words_locales" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_route_words_order_idx" ON "_site_settings_v_version_sites_route_words" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_route_words_parent_id_idx" ON "_site_settings_v_version_sites_route_words" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_settings_v_version_sites_route_words_locales_locale_pa" ON "_site_settings_v_version_sites_route_words_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_route_words_locales_paren_idx" ON "_site_settings_v_version_sites_route_words_locales" USING btree ("_parent_id");
  ALTER TABLE "categories" ADD CONSTRAINT "categories_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_categories_v" ADD CONSTRAINT "_categories_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "series" ADD CONSTRAINT "series_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_series_v" ADD CONSTRAINT "_series_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "programs" ADD CONSTRAINT "programs_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_programs_v" ADD CONSTRAINT "_programs_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documents" ADD CONSTRAINT "documents_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_documents_v" ADD CONSTRAINT "_documents_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "knowledge_base" ADD CONSTRAINT "knowledge_base_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v" ADD CONSTRAINT "_knowledge_base_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "categories_seo_seo_og_image_idx" ON "categories" USING btree ("seo_og_image_id");
  CREATE INDEX "_categories_v_version_seo_version_seo_og_image_idx" ON "_categories_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "series_seo_seo_og_image_idx" ON "series" USING btree ("seo_og_image_id");
  CREATE INDEX "_series_v_version_seo_version_seo_og_image_idx" ON "_series_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "programs_seo_seo_og_image_idx" ON "programs" USING btree ("seo_og_image_id");
  CREATE INDEX "_programs_v_version_seo_version_seo_og_image_idx" ON "_programs_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "documents_seo_seo_og_image_idx" ON "documents" USING btree ("seo_og_image_id");
  CREATE INDEX "_documents_v_version_seo_version_seo_og_image_idx" ON "_documents_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "knowledge_base_seo_seo_og_image_idx" ON "knowledge_base" USING btree ("seo_og_image_id");
  CREATE INDEX "_knowledge_base_v_version_seo_version_seo_og_image_idx" ON "_knowledge_base_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "redirects_to_idx" ON "redirects" USING btree ("to");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "search_engines_profiles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "search_engines" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_search_engines_v_version_profiles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_search_engines_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_sites_route_words" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_sites_route_words_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_version_sites_route_words" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_version_sites_route_words_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "search_engines_profiles" CASCADE;
  DROP TABLE "search_engines" CASCADE;
  DROP TABLE "_search_engines_v_version_profiles" CASCADE;
  DROP TABLE "_search_engines_v" CASCADE;
  DROP TABLE "site_settings_sites_route_words" CASCADE;
  DROP TABLE "site_settings_sites_route_words_locales" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_route_words" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_route_words_locales" CASCADE;
  ALTER TABLE "categories" DROP CONSTRAINT "categories_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "_categories_v" DROP CONSTRAINT "_categories_v_version_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "series" DROP CONSTRAINT "series_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "_series_v" DROP CONSTRAINT "_series_v_version_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "programs" DROP CONSTRAINT "programs_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "_programs_v" DROP CONSTRAINT "_programs_v_version_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "documents" DROP CONSTRAINT "documents_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "_documents_v" DROP CONSTRAINT "_documents_v_version_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "knowledge_base" DROP CONSTRAINT "knowledge_base_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "_knowledge_base_v" DROP CONSTRAINT "_knowledge_base_v_version_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'program-waitlist', 'video-encode');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'program-waitlist', 'video-encode');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "categories_seo_seo_og_image_idx";
  DROP INDEX "_categories_v_version_seo_version_seo_og_image_idx";
  DROP INDEX "series_seo_seo_og_image_idx";
  DROP INDEX "_series_v_version_seo_version_seo_og_image_idx";
  DROP INDEX "programs_seo_seo_og_image_idx";
  DROP INDEX "_programs_v_version_seo_version_seo_og_image_idx";
  DROP INDEX "documents_seo_seo_og_image_idx";
  DROP INDEX "_documents_v_version_seo_version_seo_og_image_idx";
  DROP INDEX "knowledge_base_seo_seo_og_image_idx";
  DROP INDEX "_knowledge_base_v_version_seo_version_seo_og_image_idx";
  DROP INDEX "redirects_to_idx";
  ALTER TABLE "pages" DROP COLUMN "text_changed_at";
  ALTER TABLE "_pages_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "posts" DROP COLUMN "text_changed_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "categories" DROP COLUMN "seo_noindex";
  ALTER TABLE "categories" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "categories" DROP COLUMN "text_changed_at";
  ALTER TABLE "categories_locales" DROP COLUMN "seo_title";
  ALTER TABLE "categories_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_categories_v" DROP COLUMN "version_seo_noindex";
  ALTER TABLE "_categories_v" DROP COLUMN "version_seo_og_image_id";
  ALTER TABLE "_categories_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "_categories_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_categories_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "series" DROP COLUMN "seo_noindex";
  ALTER TABLE "series" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "series" DROP COLUMN "text_changed_at";
  ALTER TABLE "series_locales" DROP COLUMN "seo_title";
  ALTER TABLE "series_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_series_v" DROP COLUMN "version_seo_noindex";
  ALTER TABLE "_series_v" DROP COLUMN "version_seo_og_image_id";
  ALTER TABLE "_series_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "_series_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_series_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "programs" DROP COLUMN "seo_noindex";
  ALTER TABLE "programs" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "programs" DROP COLUMN "text_changed_at";
  ALTER TABLE "programs_locales" DROP COLUMN "seo_title";
  ALTER TABLE "programs_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_programs_v" DROP COLUMN "version_seo_noindex";
  ALTER TABLE "_programs_v" DROP COLUMN "version_seo_og_image_id";
  ALTER TABLE "_programs_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "_programs_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_programs_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "industries" DROP COLUMN "text_changed_at";
  ALTER TABLE "_industries_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "glossary" DROP COLUMN "text_changed_at";
  ALTER TABLE "_glossary_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "case_studies" DROP COLUMN "text_changed_at";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "documents" DROP COLUMN "seo_noindex";
  ALTER TABLE "documents" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "documents" DROP COLUMN "text_changed_at";
  ALTER TABLE "documents_locales" DROP COLUMN "seo_title";
  ALTER TABLE "documents_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_documents_v" DROP COLUMN "version_seo_noindex";
  ALTER TABLE "_documents_v" DROP COLUMN "version_seo_og_image_id";
  ALTER TABLE "_documents_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "_documents_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_documents_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "knowledge_base" DROP COLUMN "seo_noindex";
  ALTER TABLE "knowledge_base" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "knowledge_base" DROP COLUMN "text_changed_at";
  ALTER TABLE "knowledge_base_locales" DROP COLUMN "seo_title";
  ALTER TABLE "knowledge_base_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_knowledge_base_v" DROP COLUMN "version_seo_noindex";
  ALTER TABLE "_knowledge_base_v" DROP COLUMN "version_seo_og_image_id";
  ALTER TABLE "_knowledge_base_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "_knowledge_base_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_knowledge_base_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "calculators" DROP COLUMN "text_changed_at";
  ALTER TABLE "_calculators_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "code_lists" DROP COLUMN "text_changed_at";
  ALTER TABLE "_code_lists_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "courses" DROP COLUMN "text_changed_at";
  ALTER TABLE "_courses_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "redirects" DROP COLUMN "source";
  DROP TYPE "public"."enum_redirects_source";`)
}
