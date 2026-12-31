import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_statutory_figures_severance_views_sources_side" AS ENUM('gross', 'net');
  CREATE TYPE "public"."enum__statutory_figures_v_version_severance_views_sources_side" AS ENUM('gross', 'net');
  CREATE TABLE "statutory_figures_severance_views_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"side" "enum_statutory_figures_severance_views_sources_side" NOT NULL,
  	"checked" boolean DEFAULT false,
  	"url" varchar,
  	"note" varchar
  );
  
  CREATE TABLE "statutory_figures_severance_views_sources_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "statutory_figures_locales" (
  	"severance_views_heading" varchar,
  	"severance_views_closing" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_statutory_figures_v_version_severance_views_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"side" "enum__statutory_figures_v_version_severance_views_sources_side" NOT NULL,
  	"checked" boolean DEFAULT false,
  	"url" varchar,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_statutory_figures_v_version_severance_views_sources_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_statutory_figures_v_locales" (
  	"version_severance_views_heading" varchar,
  	"version_severance_views_closing" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "statutory_figures" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_statutory_figures_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "statutory_figures_severance_views_sources" ADD CONSTRAINT "statutory_figures_severance_views_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."statutory_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "statutory_figures_severance_views_sources_locales" ADD CONSTRAINT "statutory_figures_severance_views_sources_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."statutory_figures_severance_views_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "statutory_figures_locales" ADD CONSTRAINT "statutory_figures_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."statutory_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_statutory_figures_v_version_severance_views_sources" ADD CONSTRAINT "_statutory_figures_v_version_severance_views_source_3382b961_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_statutory_figures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_statutory_figures_v_version_severance_views_sources_locales" ADD CONSTRAINT "_statutory_figures_v_version_severance_views_sources_loca_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_statutory_figures_v_version_severance_views_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_statutory_figures_v_locales" ADD CONSTRAINT "_statutory_figures_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_statutory_figures_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "statutory_figures_severance_views_sources_order_idx" ON "statutory_figures_severance_views_sources" USING btree ("_order");
  CREATE INDEX "statutory_figures_severance_views_sources_parent_id_idx" ON "statutory_figures_severance_views_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "statutory_figures_severance_views_sources_locales_locale_par" ON "statutory_figures_severance_views_sources_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "statutory_figures_severance_views_sources_locales_parent_idx" ON "statutory_figures_severance_views_sources_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "statutory_figures_locales_locale_parent_id_unique" ON "statutory_figures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "statutory_figures_locales_parent_id_idx" ON "statutory_figures_locales" USING btree ("_parent_id");
  CREATE INDEX "_statutory_figures_v_version_severance_views_sources_order_idx" ON "_statutory_figures_v_version_severance_views_sources" USING btree ("_order");
  CREATE INDEX "_statutory_figures_v_version_severance_views_sourc_948acda9_idx" ON "_statutory_figures_v_version_severance_views_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_statutory_figures_v_version_severance_views_sources_local_1" ON "_statutory_figures_v_version_severance_views_sources_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_statutory_figures_v_version_severance_views_sources_loc_idx" ON "_statutory_figures_v_version_severance_views_sources_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_statutory_figures_v_locales_locale_parent_id_unique" ON "_statutory_figures_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_statutory_figures_v_locales_parent_id_idx" ON "_statutory_figures_v_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "statutory_figures_severance_views_sources" CASCADE;
  DROP TABLE "statutory_figures_severance_views_sources_locales" CASCADE;
  DROP TABLE "statutory_figures_locales" CASCADE;
  DROP TABLE "_statutory_figures_v_version_severance_views_sources" CASCADE;
  DROP TABLE "_statutory_figures_v_version_severance_views_sources_locales" CASCADE;
  DROP TABLE "_statutory_figures_v_locales" CASCADE;
  ALTER TABLE "statutory_figures" DROP COLUMN "english_from";
  ALTER TABLE "_statutory_figures_v" DROP COLUMN "version_english_from";
  DROP TYPE "public"."enum_statutory_figures_severance_views_sources_side";
  DROP TYPE "public"."enum__statutory_figures_v_version_severance_views_sources_side";`)
}
