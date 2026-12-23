import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_documents_engine_checks_kind" AS ENUM('before', 'after', 'less', 'more');
  CREATE TYPE "public"."enum_documents_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__documents_v_version_engine_checks_kind" AS ENUM('before', 'after', 'less', 'more');
  CREATE TYPE "public"."enum__documents_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__documents_v_published_locale" AS ENUM('sr', 'en');
  ALTER TYPE "public"."enum_documents_engine_fields_kind" ADD VALUE 'amount';
  ALTER TYPE "public"."enum_documents_engine_fields_kind" ADD VALUE 'select';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'number' BEFORE 'text';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'article' BEFORE 'text';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'subsection' BEFORE 'text';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'numbered-sub' BEFORE 'dash';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'table' BEFORE 'signature';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'signature-row';
  ALTER TYPE "public"."enum_documents_engine_body_kind" ADD VALUE 'page';
  ALTER TYPE "public"."enum__documents_v_version_engine_fields_kind" ADD VALUE 'amount';
  ALTER TYPE "public"."enum__documents_v_version_engine_fields_kind" ADD VALUE 'select';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'number' BEFORE 'text';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'article' BEFORE 'text';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'subsection' BEFORE 'text';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'numbered-sub' BEFORE 'dash';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'table' BEFORE 'signature';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'signature-row';
  ALTER TYPE "public"."enum__documents_v_version_engine_body_kind" ADD VALUE 'page';
  CREATE TABLE "documents_engine_checks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"field" varchar,
  	"kind" "enum_documents_engine_checks_kind" DEFAULT 'after',
  	"against" varchar,
  	"when" varchar
  );
  
  CREATE TABLE "documents_engine_checks_locales" (
  	"message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_documents_v_version_engine_checks" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"field" varchar,
  	"kind" "enum__documents_v_version_engine_checks_kind" DEFAULT 'after',
  	"against" varchar,
  	"when" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_documents_v_version_engine_checks_locales" (
  	"message" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "documents_tags_locales" ALTER COLUMN "tag" DROP NOT NULL;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" DROP NOT NULL;
  ALTER TABLE "documents_engine_fields_locales" ALTER COLUMN "label" DROP NOT NULL;
  ALTER TABLE "documents_engine_body" ALTER COLUMN "kind" DROP NOT NULL;
  ALTER TABLE "documents_engine_body_locales" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "documents_keywords" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "documents_questions" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "documents" ALTER COLUMN "site" DROP NOT NULL;
  ALTER TABLE "documents" ALTER COLUMN "access" DROP NOT NULL;
  ALTER TABLE "documents_locales" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "documents_locales" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "documents_locales" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_tags_locales" ALTER COLUMN "tag" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_engine_fields_locales" ALTER COLUMN "label" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_engine_body" ALTER COLUMN "kind" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_engine_body_locales" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_keywords" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "_documents_v_version_questions" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "_documents_v" ALTER COLUMN "version_site" DROP NOT NULL;
  ALTER TABLE "_documents_v" ALTER COLUMN "version_access" DROP NOT NULL;
  ALTER TABLE "_documents_v_locales" ALTER COLUMN "version_title" DROP NOT NULL;
  ALTER TABLE "_documents_v_locales" ALTER COLUMN "version_slug" DROP NOT NULL;
  ALTER TABLE "_documents_v_locales" ALTER COLUMN "version_description" DROP NOT NULL;
  ALTER TABLE "documents_engine_fields" ADD COLUMN "options" varchar;
  ALTER TABLE "documents_engine_fields" ADD COLUMN "when" varchar;
  ALTER TABLE "documents_engine_fields_locales" ADD COLUMN "group" varchar;
  ALTER TABLE "documents_engine_body" ADD COLUMN "when" varchar;
  ALTER TABLE "documents" ADD COLUMN "engine_company" boolean DEFAULT false;
  ALTER TABLE "documents" ADD COLUMN "_status" "enum_documents_status" DEFAULT 'draft';
  ALTER TABLE "_documents_v_version_engine_fields" ADD COLUMN "options" varchar;
  ALTER TABLE "_documents_v_version_engine_fields" ADD COLUMN "when" varchar;
  ALTER TABLE "_documents_v_version_engine_fields_locales" ADD COLUMN "group" varchar;
  ALTER TABLE "_documents_v_version_engine_body" ADD COLUMN "when" varchar;
  ALTER TABLE "_documents_v" ADD COLUMN "version_engine_company" boolean DEFAULT false;
  ALTER TABLE "_documents_v" ADD COLUMN "version__status" "enum__documents_v_version_status" DEFAULT 'draft';
  ALTER TABLE "_documents_v" ADD COLUMN "snapshot" boolean;
  ALTER TABLE "_documents_v" ADD COLUMN "published_locale" "enum__documents_v_published_locale";
  ALTER TABLE "_documents_v" ADD COLUMN "latest" boolean;
  ALTER TABLE "documents_engine_checks" ADD CONSTRAINT "documents_engine_checks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_engine_checks_locales" ADD CONSTRAINT "documents_engine_checks_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents_engine_checks"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_engine_checks" ADD CONSTRAINT "_documents_v_version_engine_checks_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_engine_checks_locales" ADD CONSTRAINT "_documents_v_version_engine_checks_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v_version_engine_checks"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "documents_engine_checks_order_idx" ON "documents_engine_checks" USING btree ("_order");
  CREATE INDEX "documents_engine_checks_parent_id_idx" ON "documents_engine_checks" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "documents_engine_checks_locales_locale_parent_id_unique" ON "documents_engine_checks_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documents_engine_checks_locales_parent_id_idx" ON "documents_engine_checks_locales" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_engine_checks_order_idx" ON "_documents_v_version_engine_checks" USING btree ("_order");
  CREATE INDEX "_documents_v_version_engine_checks_parent_id_idx" ON "_documents_v_version_engine_checks" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_documents_v_version_engine_checks_locales_locale_parent_id_" ON "_documents_v_version_engine_checks_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_documents_v_version_engine_checks_locales_parent_id_idx" ON "_documents_v_version_engine_checks_locales" USING btree ("_parent_id");
  CREATE INDEX "documents__status_idx" ON "documents" USING btree ("_status");
  CREATE INDEX "_documents_v_version_version__status_idx" ON "_documents_v" USING btree ("version__status");
  CREATE INDEX "_documents_v_snapshot_idx" ON "_documents_v" USING btree ("snapshot");
  CREATE INDEX "_documents_v_published_locale_idx" ON "_documents_v" USING btree ("published_locale");
  CREATE INDEX "_documents_v_latest_idx" ON "_documents_v" USING btree ("latest");`)

  // Every document was on the site before there were drafts, and stays on it.
  // The newest version of each is marked as such: the admin's list reads
  // versions, and a document without a newest one would not be in it.
  await db.execute(sql`
  UPDATE "documents" SET "_status" = 'published';
  UPDATE "_documents_v" SET "version__status" = 'published';
  UPDATE "_documents_v" SET "latest" = true WHERE "id" IN (
    SELECT DISTINCT ON ("parent_id") "id" FROM "_documents_v"
    ORDER BY "parent_id", "updated_at" DESC, "id" DESC
  );`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "documents_engine_checks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents_engine_checks_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_documents_v_version_engine_checks" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_documents_v_version_engine_checks_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "documents_engine_checks" CASCADE;
  DROP TABLE "documents_engine_checks_locales" CASCADE;
  DROP TABLE "_documents_v_version_engine_checks" CASCADE;
  DROP TABLE "_documents_v_version_engine_checks_locales" CASCADE;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum_documents_engine_fields_kind";
  CREATE TYPE "public"."enum_documents_engine_fields_kind" AS ENUM('text', 'textarea', 'date', 'number');
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::"public"."enum_documents_engine_fields_kind";
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_documents_engine_fields_kind" USING "kind"::"public"."enum_documents_engine_fields_kind";
  ALTER TABLE "documents_engine_body" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "documents_engine_body" ALTER COLUMN "kind" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum_documents_engine_body_kind";
  CREATE TYPE "public"."enum_documents_engine_body_kind" AS ENUM('preamble', 'title', 'text', 'point', 'dash', 'plain', 'signature');
  ALTER TABLE "documents_engine_body" ALTER COLUMN "kind" SET DEFAULT 'text'::"public"."enum_documents_engine_body_kind";
  ALTER TABLE "documents_engine_body" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_documents_engine_body_kind" USING "kind"::"public"."enum_documents_engine_body_kind";
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum__documents_v_version_engine_fields_kind";
  CREATE TYPE "public"."enum__documents_v_version_engine_fields_kind" AS ENUM('text', 'textarea', 'date', 'number');
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::"public"."enum__documents_v_version_engine_fields_kind";
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DATA TYPE "public"."enum__documents_v_version_engine_fields_kind" USING "kind"::"public"."enum__documents_v_version_engine_fields_kind";
  ALTER TABLE "_documents_v_version_engine_body" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "_documents_v_version_engine_body" ALTER COLUMN "kind" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum__documents_v_version_engine_body_kind";
  CREATE TYPE "public"."enum__documents_v_version_engine_body_kind" AS ENUM('preamble', 'title', 'text', 'point', 'dash', 'plain', 'signature');
  ALTER TABLE "_documents_v_version_engine_body" ALTER COLUMN "kind" SET DEFAULT 'text'::"public"."enum__documents_v_version_engine_body_kind";
  ALTER TABLE "_documents_v_version_engine_body" ALTER COLUMN "kind" SET DATA TYPE "public"."enum__documents_v_version_engine_body_kind" USING "kind"::"public"."enum__documents_v_version_engine_body_kind";
  DROP INDEX "documents__status_idx";
  DROP INDEX "_documents_v_version_version__status_idx";
  DROP INDEX "_documents_v_snapshot_idx";
  DROP INDEX "_documents_v_published_locale_idx";
  DROP INDEX "_documents_v_latest_idx";
  ALTER TABLE "documents_tags_locales" ALTER COLUMN "tag" SET NOT NULL;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET NOT NULL;
  ALTER TABLE "documents_engine_fields_locales" ALTER COLUMN "label" SET NOT NULL;
  ALTER TABLE "documents_engine_body" ALTER COLUMN "kind" SET NOT NULL;
  ALTER TABLE "documents_engine_body_locales" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "documents_keywords" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "documents_questions" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "documents" ALTER COLUMN "site" SET NOT NULL;
  ALTER TABLE "documents" ALTER COLUMN "access" SET NOT NULL;
  ALTER TABLE "documents_locales" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "documents_locales" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "documents_locales" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "_documents_v_version_tags_locales" ALTER COLUMN "tag" SET NOT NULL;
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "name" SET NOT NULL;
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET NOT NULL;
  ALTER TABLE "_documents_v_version_engine_fields_locales" ALTER COLUMN "label" SET NOT NULL;
  ALTER TABLE "_documents_v_version_engine_body" ALTER COLUMN "kind" SET NOT NULL;
  ALTER TABLE "_documents_v_version_engine_body_locales" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "_documents_v_version_keywords" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "_documents_v_version_questions" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "_documents_v" ALTER COLUMN "version_site" SET NOT NULL;
  ALTER TABLE "_documents_v" ALTER COLUMN "version_access" SET NOT NULL;
  ALTER TABLE "_documents_v_locales" ALTER COLUMN "version_title" SET NOT NULL;
  ALTER TABLE "_documents_v_locales" ALTER COLUMN "version_slug" SET NOT NULL;
  ALTER TABLE "_documents_v_locales" ALTER COLUMN "version_description" SET NOT NULL;
  ALTER TABLE "documents_engine_fields" DROP COLUMN "options";
  ALTER TABLE "documents_engine_fields" DROP COLUMN "when";
  ALTER TABLE "documents_engine_fields_locales" DROP COLUMN "group";
  ALTER TABLE "documents_engine_body" DROP COLUMN "when";
  ALTER TABLE "documents" DROP COLUMN "engine_company";
  ALTER TABLE "documents" DROP COLUMN "_status";
  ALTER TABLE "_documents_v_version_engine_fields" DROP COLUMN "options";
  ALTER TABLE "_documents_v_version_engine_fields" DROP COLUMN "when";
  ALTER TABLE "_documents_v_version_engine_fields_locales" DROP COLUMN "group";
  ALTER TABLE "_documents_v_version_engine_body" DROP COLUMN "when";
  ALTER TABLE "_documents_v" DROP COLUMN "version_engine_company";
  ALTER TABLE "_documents_v" DROP COLUMN "version__status";
  ALTER TABLE "_documents_v" DROP COLUMN "snapshot";
  ALTER TABLE "_documents_v" DROP COLUMN "published_locale";
  ALTER TABLE "_documents_v" DROP COLUMN "latest";
  DROP TYPE "public"."enum_documents_engine_checks_kind";
  DROP TYPE "public"."enum_documents_status";
  DROP TYPE "public"."enum__documents_v_version_engine_checks_kind";
  DROP TYPE "public"."enum__documents_v_version_status";
  DROP TYPE "public"."enum__documents_v_published_locale";`)
}
