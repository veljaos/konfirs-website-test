import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_networks_network" AS ENUM('linkedin', 'youtube', 'instagram', 'github');
  CREATE TYPE "public"."enum__site_settings_v_version_networks_network" AS ENUM('linkedin', 'youtube', 'instagram', 'github');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'inquiry-retention' BEFORE 'program-waitlist';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'inquiry-retention' BEFORE 'program-waitlist';
  CREATE TABLE "authors_licenses_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "authors_qualifications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric
  );
  
  CREATE TABLE "authors_qualifications_locales" (
  	"name" varchar NOT NULL,
  	"issuer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_authors_v_version_licenses_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_authors_v_version_qualifications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_authors_v_version_qualifications_locales" (
  	"name" varchar NOT NULL,
  	"issuer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_settings_networks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" "enum_site_settings_networks_network" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_networks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"network" "enum__site_settings_v_version_networks_network" NOT NULL,
  	"url" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  -- Where the two lists were: one address once, and not the one the seed made
  -- up, because Konfirs has no page there.
  INSERT INTO "site_settings_networks" ("_order", "_parent_id", "id", "network", "url")
  SELECT row_number() OVER (ORDER BY one.url), (SELECT min("id") FROM "site_settings"), md5(one.url), one.network::"enum_site_settings_networks_network", one.url
  FROM (
    SELECT DISTINCT ON (url) url, network FROM (
      SELECT "url" AS url, "network"::text AS network FROM "site_settings_sites_social"
      UNION ALL
      SELECT "url", CASE WHEN "url" ILIKE '%linkedin.%' THEN 'linkedin' WHEN "url" ILIKE '%youtu%' THEN 'youtube' WHEN "url" ILIKE '%instagram.%' THEN 'instagram' WHEN "url" ILIKE '%github.%' THEN 'github' END FROM "search_engines_profiles"
    ) both_lists
    WHERE network IS NOT NULL AND url <> 'https://www.linkedin.com/company/konfirs'
  ) one
  WHERE EXISTS (SELECT 1 FROM "site_settings");
  -- The name of a licence gets a language of its own.
  INSERT INTO "authors_licenses_locales" ("name", "_locale", "_parent_id")
  SELECT "name", 'sr', "id" FROM "authors_licenses";
  INSERT INTO "_authors_v_version_licenses_locales" ("name", "_locale", "_parent_id")
  SELECT "name", 'sr', "id" FROM "_authors_v_version_licenses";
  ALTER TABLE "search_engines_profiles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_search_engines_v_version_profiles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_sites_social" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_version_sites_social" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "search_engines_profiles" CASCADE;
  DROP TABLE "_search_engines_v_version_profiles" CASCADE;
  DROP TABLE "site_settings_sites_social" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_social" CASCADE;
  ALTER TABLE "document_settings" ALTER COLUMN "free_without_account" SET DEFAULT 3;
  ALTER TABLE "document_settings_locales" ALTER COLUMN "locked_message" SET DEFAULT 'Besplatne dokumente za ovaj period ste iskoristili. Bez ograničenja ih prave pretplatnici Baze znanja i klijenti Konfirsa.';
  ALTER TABLE "_document_settings_v" ALTER COLUMN "version_free_without_account" SET DEFAULT 3;
  ALTER TABLE "_document_settings_v_locales" ALTER COLUMN "version_locked_message" SET DEFAULT 'Besplatne dokumente za ovaj period ste iskoristili. Bez ograničenja ih prave pretplatnici Baze znanja i klijenti Konfirsa.';
  ALTER TABLE "authors" ADD COLUMN "seo_noindex" boolean DEFAULT false;
  ALTER TABLE "authors" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "authors" ADD COLUMN "text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "authors" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "authors_locales" ADD COLUMN "seo_title" varchar;
  ALTER TABLE "authors_locales" ADD COLUMN "seo_description" varchar;
  ALTER TABLE "_authors_v" ADD COLUMN "version_seo_noindex" boolean DEFAULT false;
  ALTER TABLE "_authors_v" ADD COLUMN "version_seo_og_image_id" integer;
  ALTER TABLE "_authors_v" ADD COLUMN "version_text_changed_at" timestamp(3) with time zone;
  ALTER TABLE "_authors_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "_authors_v_locales" ADD COLUMN "version_seo_title" varchar;
  ALTER TABLE "_authors_v_locales" ADD COLUMN "version_seo_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "inquiry_months" numeric DEFAULT 3 NOT NULL;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_inquiry_months" numeric DEFAULT 3 NOT NULL;
  ALTER TABLE "billing_locales" ADD COLUMN "activity_name" varchar;
  ALTER TABLE "_billing_v_locales" ADD COLUMN "version_activity_name" varchar;
  ALTER TABLE "authors_licenses_locales" ADD CONSTRAINT "authors_licenses_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."authors_licenses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "authors_qualifications" ADD CONSTRAINT "authors_qualifications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "authors_qualifications_locales" ADD CONSTRAINT "authors_qualifications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."authors_qualifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_authors_v_version_licenses_locales" ADD CONSTRAINT "_authors_v_version_licenses_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_authors_v_version_licenses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_authors_v_version_qualifications" ADD CONSTRAINT "_authors_v_version_qualifications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_authors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_authors_v_version_qualifications_locales" ADD CONSTRAINT "_authors_v_version_qualifications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_authors_v_version_qualifications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_networks" ADD CONSTRAINT "site_settings_networks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_networks" ADD CONSTRAINT "_site_settings_v_version_networks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "authors_licenses_locales_locale_parent_id_unique" ON "authors_licenses_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "authors_licenses_locales_parent_id_idx" ON "authors_licenses_locales" USING btree ("_parent_id");
  CREATE INDEX "authors_qualifications_order_idx" ON "authors_qualifications" USING btree ("_order");
  CREATE INDEX "authors_qualifications_parent_id_idx" ON "authors_qualifications" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "authors_qualifications_locales_locale_parent_id_unique" ON "authors_qualifications_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "authors_qualifications_locales_parent_id_idx" ON "authors_qualifications_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_authors_v_version_licenses_locales_locale_parent_id_unique" ON "_authors_v_version_licenses_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_authors_v_version_licenses_locales_parent_id_idx" ON "_authors_v_version_licenses_locales" USING btree ("_parent_id");
  CREATE INDEX "_authors_v_version_qualifications_order_idx" ON "_authors_v_version_qualifications" USING btree ("_order");
  CREATE INDEX "_authors_v_version_qualifications_parent_id_idx" ON "_authors_v_version_qualifications" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_authors_v_version_qualifications_locales_locale_parent_id_u" ON "_authors_v_version_qualifications_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_authors_v_version_qualifications_locales_parent_id_idx" ON "_authors_v_version_qualifications_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_networks_order_idx" ON "site_settings_networks" USING btree ("_order");
  CREATE INDEX "site_settings_networks_parent_id_idx" ON "site_settings_networks" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_networks_order_idx" ON "_site_settings_v_version_networks" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_networks_parent_id_idx" ON "_site_settings_v_version_networks" USING btree ("_parent_id");
  ALTER TABLE "authors" ADD CONSTRAINT "authors_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_authors_v" ADD CONSTRAINT "_authors_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "authors_seo_seo_og_image_idx" ON "authors" USING btree ("seo_og_image_id");
  CREATE INDEX "_authors_v_version_seo_version_seo_og_image_idx" ON "_authors_v" USING btree ("version_seo_og_image_id");
  ALTER TABLE "authors_licenses" DROP COLUMN "name";
  ALTER TABLE "_authors_v_version_licenses" DROP COLUMN "name";
  DROP TYPE "public"."enum_site_settings_sites_social_network";
  DROP TYPE "public"."enum__site_settings_v_version_sites_social_network";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_site_settings_sites_social_network" AS ENUM('linkedin', 'github', 'youtube');
  CREATE TYPE "public"."enum__site_settings_v_version_sites_social_network" AS ENUM('linkedin', 'github', 'youtube');
  CREATE TABLE "search_engines_profiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "_search_engines_v_version_profiles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "site_settings_sites_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" "enum_site_settings_sites_social_network" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_sites_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"network" "enum__site_settings_v_version_sites_social_network" NOT NULL,
  	"url" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  ALTER TABLE "authors_licenses_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "authors_qualifications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "authors_qualifications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_authors_v_version_licenses_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_authors_v_version_qualifications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_authors_v_version_qualifications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_networks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_site_settings_v_version_networks" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "authors_licenses_locales" CASCADE;
  DROP TABLE "authors_qualifications" CASCADE;
  DROP TABLE "authors_qualifications_locales" CASCADE;
  DROP TABLE "_authors_v_version_licenses_locales" CASCADE;
  DROP TABLE "_authors_v_version_qualifications" CASCADE;
  DROP TABLE "_authors_v_version_qualifications_locales" CASCADE;
  DROP TABLE "site_settings_networks" CASCADE;
  DROP TABLE "_site_settings_v_version_networks" CASCADE;
  ALTER TABLE "authors" DROP CONSTRAINT "authors_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "_authors_v" DROP CONSTRAINT "_authors_v_version_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'program-waitlist', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'program-waitlist', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "authors_seo_seo_og_image_idx";
  DROP INDEX "_authors_v_version_seo_version_seo_og_image_idx";
  ALTER TABLE "document_settings" ALTER COLUMN "free_without_account" SET DEFAULT 1;
  ALTER TABLE "document_settings_locales" ALTER COLUMN "locked_message" SET DEFAULT 'Za sledeće dokumente potrebna je pretplata.';
  ALTER TABLE "_document_settings_v" ALTER COLUMN "version_free_without_account" SET DEFAULT 1;
  ALTER TABLE "_document_settings_v_locales" ALTER COLUMN "version_locked_message" SET DEFAULT 'Za sledeće dokumente potrebna je pretplata.';
  ALTER TABLE "authors_licenses" ADD COLUMN "name" varchar NOT NULL;
  ALTER TABLE "_authors_v_version_licenses" ADD COLUMN "name" varchar NOT NULL;
  ALTER TABLE "search_engines_profiles" ADD CONSTRAINT "search_engines_profiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."search_engines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_search_engines_v_version_profiles" ADD CONSTRAINT "_search_engines_v_version_profiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_search_engines_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_social" ADD CONSTRAINT "site_settings_sites_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_social" ADD CONSTRAINT "_site_settings_v_version_sites_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "search_engines_profiles_order_idx" ON "search_engines_profiles" USING btree ("_order");
  CREATE INDEX "search_engines_profiles_parent_id_idx" ON "search_engines_profiles" USING btree ("_parent_id");
  CREATE INDEX "_search_engines_v_version_profiles_order_idx" ON "_search_engines_v_version_profiles" USING btree ("_order");
  CREATE INDEX "_search_engines_v_version_profiles_parent_id_idx" ON "_search_engines_v_version_profiles" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sites_social_order_idx" ON "site_settings_sites_social" USING btree ("_order");
  CREATE INDEX "site_settings_sites_social_parent_id_idx" ON "site_settings_sites_social" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_social_order_idx" ON "_site_settings_v_version_sites_social" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_social_parent_id_idx" ON "_site_settings_v_version_sites_social" USING btree ("_parent_id");
  ALTER TABLE "authors" DROP COLUMN "seo_noindex";
  ALTER TABLE "authors" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "authors" DROP COLUMN "text_changed_at";
  ALTER TABLE "authors" DROP COLUMN "english_from";
  ALTER TABLE "authors_locales" DROP COLUMN "seo_title";
  ALTER TABLE "authors_locales" DROP COLUMN "seo_description";
  ALTER TABLE "_authors_v" DROP COLUMN "version_seo_noindex";
  ALTER TABLE "_authors_v" DROP COLUMN "version_seo_og_image_id";
  ALTER TABLE "_authors_v" DROP COLUMN "version_text_changed_at";
  ALTER TABLE "_authors_v" DROP COLUMN "version_english_from";
  ALTER TABLE "_authors_v_locales" DROP COLUMN "version_seo_title";
  ALTER TABLE "_authors_v_locales" DROP COLUMN "version_seo_description";
  ALTER TABLE "site_settings" DROP COLUMN "inquiry_months";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_inquiry_months";
  ALTER TABLE "billing_locales" DROP COLUMN "activity_name";
  ALTER TABLE "_billing_v_locales" DROP COLUMN "version_activity_name";
  DROP TYPE "public"."enum_site_settings_networks_network";
  DROP TYPE "public"."enum__site_settings_v_version_networks_network";`)
}
