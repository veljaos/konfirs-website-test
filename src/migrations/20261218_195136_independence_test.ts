import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_calculators_kind" ADD VALUE 'test-samostalnosti';
  CREATE TABLE "calculators_criteria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "glossary_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "calculators" ADD COLUMN "fail_threshold" numeric DEFAULT 5;
  ALTER TABLE "calculators_criteria" ADD CONSTRAINT "calculators_criteria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "calculators_criteria_order_idx" ON "calculators_criteria" USING btree ("_order");
  CREATE INDEX "calculators_criteria_parent_id_idx" ON "calculators_criteria" USING btree ("_parent_id");
  CREATE INDEX "calculators_criteria_locale_idx" ON "calculators_criteria" USING btree ("_locale");
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "glossary_rels_calculators_id_idx" ON "glossary_rels" USING btree ("calculators_id");
  CREATE INDEX "_glossary_v_rels_calculators_id_idx" ON "_glossary_v_rels" USING btree ("calculators_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "calculators_criteria" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "calculators_criteria" CASCADE;
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_calculators_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_calculators_fk";
  
  ALTER TABLE "calculators" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_calculators_kind";
  CREATE TYPE "public"."enum_calculators_kind" AS ENUM('neto-bruto', 'pausalni-porez', 'troskovi-prve-godine', 'pdv-prag', 'isplati-li-se', 'kursna-lista');
  ALTER TABLE "calculators" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_calculators_kind" USING "kind"::"public"."enum_calculators_kind";
  DROP INDEX "glossary_rels_calculators_id_idx";
  DROP INDEX "_glossary_v_rels_calculators_id_idx";
  ALTER TABLE "glossary_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "calculators" DROP COLUMN "fail_threshold";`)
}
