import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_yearly_values_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_yearly_values_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_calculator_parameters_years_values_unit" AS ENUM('rsd', 'eur', 'percent', 'number');
  CREATE TYPE "public"."enum__calculator_parameters_v_version_years_values_unit" AS ENUM('rsd', 'eur', 'percent', 'number');
  CREATE TABLE "pages_blocks_yearly_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"value_group" varchar,
  	"note" varchar,
  	"spacing" "enum_pages_blocks_yearly_values_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_yearly_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"intro" varchar,
  	"value_group" varchar,
  	"note" varchar,
  	"spacing" "enum__pages_v_blocks_yearly_values_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "calculator_parameters_years_values" ADD COLUMN "unit" "enum_calculator_parameters_years_values_unit" DEFAULT 'rsd';
  ALTER TABLE "calculator_parameters_years_values" ADD COLUMN "valid_from" timestamp(3) with time zone;
  ALTER TABLE "calculator_parameters_years_values" ADD COLUMN "group" varchar;
  ALTER TABLE "calculator_parameters_years_values" ADD COLUMN "unread" boolean DEFAULT false;
  ALTER TABLE "calculator_parameters_years_values_locales" ADD COLUMN "per" varchar;
  ALTER TABLE "_calculator_parameters_v_version_years_values" ADD COLUMN "unit" "enum__calculator_parameters_v_version_years_values_unit" DEFAULT 'rsd';
  ALTER TABLE "_calculator_parameters_v_version_years_values" ADD COLUMN "valid_from" timestamp(3) with time zone;
  ALTER TABLE "_calculator_parameters_v_version_years_values" ADD COLUMN "group" varchar;
  ALTER TABLE "_calculator_parameters_v_version_years_values" ADD COLUMN "unread" boolean DEFAULT false;
  ALTER TABLE "_calculator_parameters_v_version_years_values_locales" ADD COLUMN "per" varchar;
  ALTER TABLE "deadlines_items" ADD COLUMN "source" varchar;
  ALTER TABLE "deadlines_items" ADD COLUMN "unread" boolean DEFAULT false;
  ALTER TABLE "_deadlines_v_version_items" ADD COLUMN "source" varchar;
  ALTER TABLE "_deadlines_v_version_items" ADD COLUMN "unread" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_yearly_values" ADD CONSTRAINT "pages_blocks_yearly_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_yearly_values" ADD CONSTRAINT "_pages_v_blocks_yearly_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_yearly_values_order_idx" ON "pages_blocks_yearly_values" USING btree ("_order");
  CREATE INDEX "pages_blocks_yearly_values_parent_id_idx" ON "pages_blocks_yearly_values" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_yearly_values_path_idx" ON "pages_blocks_yearly_values" USING btree ("_path");
  CREATE INDEX "pages_blocks_yearly_values_locale_idx" ON "pages_blocks_yearly_values" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_yearly_values_order_idx" ON "_pages_v_blocks_yearly_values" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_yearly_values_parent_id_idx" ON "_pages_v_blocks_yearly_values" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_yearly_values_path_idx" ON "_pages_v_blocks_yearly_values" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_yearly_values_locale_idx" ON "_pages_v_blocks_yearly_values" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_yearly_values" CASCADE;
  DROP TABLE "_pages_v_blocks_yearly_values" CASCADE;
  ALTER TABLE "calculator_parameters_years_values" DROP COLUMN "unit";
  ALTER TABLE "calculator_parameters_years_values" DROP COLUMN "valid_from";
  ALTER TABLE "calculator_parameters_years_values" DROP COLUMN "group";
  ALTER TABLE "calculator_parameters_years_values" DROP COLUMN "unread";
  ALTER TABLE "calculator_parameters_years_values_locales" DROP COLUMN "per";
  ALTER TABLE "_calculator_parameters_v_version_years_values" DROP COLUMN "unit";
  ALTER TABLE "_calculator_parameters_v_version_years_values" DROP COLUMN "valid_from";
  ALTER TABLE "_calculator_parameters_v_version_years_values" DROP COLUMN "group";
  ALTER TABLE "_calculator_parameters_v_version_years_values" DROP COLUMN "unread";
  ALTER TABLE "_calculator_parameters_v_version_years_values_locales" DROP COLUMN "per";
  ALTER TABLE "deadlines_items" DROP COLUMN "source";
  ALTER TABLE "deadlines_items" DROP COLUMN "unread";
  ALTER TABLE "_deadlines_v_version_items" DROP COLUMN "source";
  ALTER TABLE "_deadlines_v_version_items" DROP COLUMN "unread";
  DROP TYPE "public"."enum_pages_blocks_yearly_values_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_yearly_values_spacing";
  DROP TYPE "public"."enum_calculator_parameters_years_values_unit";
  DROP TYPE "public"."enum__calculator_parameters_v_version_years_values_unit";`)
}
