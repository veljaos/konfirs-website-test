import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_documents_engine_fields_kind" ADD VALUE 'year' BEFORE 'number';
  ALTER TYPE "public"."enum_documents_engine_checks_kind" ADD VALUE 'workdays';
  ALTER TYPE "public"."enum__documents_v_version_engine_fields_kind" ADD VALUE 'year' BEFORE 'number';
  ALTER TYPE "public"."enum__documents_v_version_engine_checks_kind" ADD VALUE 'workdays';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum_documents_engine_fields_kind";
  CREATE TYPE "public"."enum_documents_engine_fields_kind" AS ENUM('text', 'textarea', 'date', 'number', 'amount', 'select');
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::"public"."enum_documents_engine_fields_kind";
  ALTER TABLE "documents_engine_fields" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_documents_engine_fields_kind" USING "kind"::"public"."enum_documents_engine_fields_kind";
  ALTER TABLE "documents_engine_checks" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "documents_engine_checks" ALTER COLUMN "kind" SET DEFAULT 'after'::text;
  DROP TYPE "public"."enum_documents_engine_checks_kind";
  CREATE TYPE "public"."enum_documents_engine_checks_kind" AS ENUM('before', 'after', 'less', 'more');
  ALTER TABLE "documents_engine_checks" ALTER COLUMN "kind" SET DEFAULT 'after'::"public"."enum_documents_engine_checks_kind";
  ALTER TABLE "documents_engine_checks" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_documents_engine_checks_kind" USING "kind"::"public"."enum_documents_engine_checks_kind";
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::text;
  DROP TYPE "public"."enum__documents_v_version_engine_fields_kind";
  CREATE TYPE "public"."enum__documents_v_version_engine_fields_kind" AS ENUM('text', 'textarea', 'date', 'number', 'amount', 'select');
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DEFAULT 'text'::"public"."enum__documents_v_version_engine_fields_kind";
  ALTER TABLE "_documents_v_version_engine_fields" ALTER COLUMN "kind" SET DATA TYPE "public"."enum__documents_v_version_engine_fields_kind" USING "kind"::"public"."enum__documents_v_version_engine_fields_kind";
  ALTER TABLE "_documents_v_version_engine_checks" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "_documents_v_version_engine_checks" ALTER COLUMN "kind" SET DEFAULT 'after'::text;
  DROP TYPE "public"."enum__documents_v_version_engine_checks_kind";
  CREATE TYPE "public"."enum__documents_v_version_engine_checks_kind" AS ENUM('before', 'after', 'less', 'more');
  ALTER TABLE "_documents_v_version_engine_checks" ALTER COLUMN "kind" SET DEFAULT 'after'::"public"."enum__documents_v_version_engine_checks_kind";
  ALTER TABLE "_documents_v_version_engine_checks" ALTER COLUMN "kind" SET DATA TYPE "public"."enum__documents_v_version_engine_checks_kind" USING "kind"::"public"."enum__documents_v_version_engine_checks_kind";`)
}
