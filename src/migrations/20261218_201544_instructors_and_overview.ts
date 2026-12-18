import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_deadline_profile" AS ENUM('pausalac', 'preduzetnik-knjige', 'doo', 'employer', 'vat');
  CREATE TABLE "pages_blocks_quiet_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_quiet_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "instructors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "instructors_locales" (
  	"slug" varchar NOT NULL,
  	"title" varchar,
  	"bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "courses" ADD COLUMN "instructor_id" integer;
  ALTER TABLE "_courses_v" ADD COLUMN "version_instructor_id" integer;
  ALTER TABLE "users" ADD COLUMN "show_deadlines" boolean DEFAULT true;
  ALTER TABLE "users" ADD COLUMN "deadline_profile" "enum_users_deadline_profile";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "instructors_id" integer;
  ALTER TABLE "academy_locales" ADD COLUMN "signing_note" varchar;
  ALTER TABLE "pages_blocks_quiet_banner" ADD CONSTRAINT "pages_blocks_quiet_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_quiet_banner" ADD CONSTRAINT "_pages_v_blocks_quiet_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "instructors" ADD CONSTRAINT "instructors_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "instructors_locales" ADD CONSTRAINT "instructors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."instructors"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_quiet_banner_order_idx" ON "pages_blocks_quiet_banner" USING btree ("_order");
  CREATE INDEX "pages_blocks_quiet_banner_parent_id_idx" ON "pages_blocks_quiet_banner" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quiet_banner_path_idx" ON "pages_blocks_quiet_banner" USING btree ("_path");
  CREATE INDEX "pages_blocks_quiet_banner_locale_idx" ON "pages_blocks_quiet_banner" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_quiet_banner_order_idx" ON "_pages_v_blocks_quiet_banner" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quiet_banner_parent_id_idx" ON "_pages_v_blocks_quiet_banner" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quiet_banner_path_idx" ON "_pages_v_blocks_quiet_banner" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_quiet_banner_locale_idx" ON "_pages_v_blocks_quiet_banner" USING btree ("_locale");
  CREATE INDEX "instructors_photo_idx" ON "instructors" USING btree ("photo_id");
  CREATE INDEX "instructors_updated_at_idx" ON "instructors" USING btree ("updated_at");
  CREATE INDEX "instructors_created_at_idx" ON "instructors" USING btree ("created_at");
  CREATE INDEX "instructors_slug_idx" ON "instructors_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "instructors_locales_locale_parent_id_unique" ON "instructors_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "instructors_locales_parent_id_idx" ON "instructors_locales" USING btree ("_parent_id");
  ALTER TABLE "courses" ADD CONSTRAINT "courses_instructor_id_instructors_id_fk" FOREIGN KEY ("instructor_id") REFERENCES "public"."instructors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_instructor_id_instructors_id_fk" FOREIGN KEY ("version_instructor_id") REFERENCES "public"."instructors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_instructors_fk" FOREIGN KEY ("instructors_id") REFERENCES "public"."instructors"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "courses_instructor_idx" ON "courses" USING btree ("instructor_id");
  CREATE INDEX "_courses_v_version_version_instructor_idx" ON "_courses_v" USING btree ("version_instructor_id");
  CREATE INDEX "payload_locked_documents_rels_instructors_id_idx" ON "payload_locked_documents_rels" USING btree ("instructors_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_quiet_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_quiet_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "instructors" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "instructors_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_quiet_banner" CASCADE;
  DROP TABLE "_pages_v_blocks_quiet_banner" CASCADE;
  DROP TABLE "instructors" CASCADE;
  DROP TABLE "instructors_locales" CASCADE;
  ALTER TABLE "courses" DROP CONSTRAINT "courses_instructor_id_instructors_id_fk";
  
  ALTER TABLE "_courses_v" DROP CONSTRAINT "_courses_v_version_instructor_id_instructors_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_instructors_fk";
  
  DROP INDEX "courses_instructor_idx";
  DROP INDEX "_courses_v_version_version_instructor_idx";
  DROP INDEX "payload_locked_documents_rels_instructors_id_idx";
  ALTER TABLE "courses" DROP COLUMN "instructor_id";
  ALTER TABLE "_courses_v" DROP COLUMN "version_instructor_id";
  ALTER TABLE "users" DROP COLUMN "show_deadlines";
  ALTER TABLE "users" DROP COLUMN "deadline_profile";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "instructors_id";
  ALTER TABLE "academy_locales" DROP COLUMN "signing_note";
  DROP TYPE "public"."enum_users_deadline_profile";`)
}
