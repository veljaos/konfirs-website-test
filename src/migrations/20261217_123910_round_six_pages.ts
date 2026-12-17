import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_band_composition" AS ENUM('none', 'balance');
  CREATE TYPE "public"."enum_pages_blocks_price_list_extras_items_availability_state" AS ENUM('included', 'available', 'no');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_band_composition" AS ENUM('none', 'balance');
  CREATE TYPE "public"."enum__pages_v_blocks_price_list_extras_items_availability_state" AS ENUM('included', 'available', 'no');
  ALTER TYPE "public"."enum_pages_blocks_calculator_variant" ADD VALUE 'feature' BEFORE 'linked';
  ALTER TYPE "public"."enum__pages_v_blocks_calculator_variant" ADD VALUE 'feature' BEFORE 'linked';
  CREATE TABLE "pages_blocks_process_line_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"when" varchar,
  	"title" varchar,
  	"you_give" varchar,
  	"we_do" varchar
  );
  
  CREATE TABLE "pages_blocks_process_line" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"cost" varchar,
  	"note" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_price_list_extras_items_availability" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan" varchar,
  	"state" "enum_pages_blocks_price_list_extras_items_availability_state" DEFAULT 'available'
  );
  
  CREATE TABLE "pages_blocks_calculator_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"link_label" varchar,
  	"link_href" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_process_line_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"when" varchar,
  	"title" varchar,
  	"you_give" varchar,
  	"we_do" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_process_line" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"cost" varchar,
  	"note" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_extras_items_availability" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"plan" varchar,
  	"state" "enum__pages_v_blocks_price_list_extras_items_availability_state" DEFAULT 'available',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_calculator_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"link_label" varchar,
  	"link_href" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "pages_blocks_hero_band" ADD COLUMN "composition" "enum_pages_blocks_hero_band_composition" DEFAULT 'none';
  ALTER TABLE "pages_blocks_hero_band" ADD COLUMN "composition_sheet_id" integer;
  ALTER TABLE "pages_blocks_hero_band" ADD COLUMN "composition_card_id" integer;
  ALTER TABLE "pages_blocks_hero_band" ADD COLUMN "composition_alt" varchar;
  ALTER TABLE "pages_blocks_value_cards_items" ADD COLUMN "link_label" varchar;
  ALTER TABLE "pages_blocks_value_cards_items" ADD COLUMN "link_href" varchar;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD COLUMN "composition" "enum__pages_v_blocks_hero_band_composition" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_hero_band" ADD COLUMN "composition_sheet_id" integer;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD COLUMN "composition_card_id" integer;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD COLUMN "composition_alt" varchar;
  ALTER TABLE "_pages_v_blocks_value_cards_items" ADD COLUMN "link_label" varchar;
  ALTER TABLE "_pages_v_blocks_value_cards_items" ADD COLUMN "link_href" varchar;
  ALTER TABLE "pages_blocks_process_line_steps" ADD CONSTRAINT "pages_blocks_process_line_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_process_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_process_line" ADD CONSTRAINT "pages_blocks_process_line_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_extras_items_availability" ADD CONSTRAINT "pages_blocks_price_list_extras_items_availability_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_extras_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_calculator_questions" ADD CONSTRAINT "pages_blocks_calculator_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_calculator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_process_line_steps" ADD CONSTRAINT "_pages_v_blocks_process_line_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_process_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_process_line" ADD CONSTRAINT "_pages_v_blocks_process_line_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items_availability" ADD CONSTRAINT "_pages_v_blocks_price_list_extras_items_availabilit_4d53e0bb_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_extras_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_calculator_questions" ADD CONSTRAINT "_pages_v_blocks_calculator_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_calculator"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_process_line_steps_order_idx" ON "pages_blocks_process_line_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_process_line_steps_parent_id_idx" ON "pages_blocks_process_line_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_process_line_steps_locale_idx" ON "pages_blocks_process_line_steps" USING btree ("_locale");
  CREATE INDEX "pages_blocks_process_line_order_idx" ON "pages_blocks_process_line" USING btree ("_order");
  CREATE INDEX "pages_blocks_process_line_parent_id_idx" ON "pages_blocks_process_line" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_process_line_path_idx" ON "pages_blocks_process_line" USING btree ("_path");
  CREATE INDEX "pages_blocks_process_line_locale_idx" ON "pages_blocks_process_line" USING btree ("_locale");
  CREATE INDEX "pages_blocks_price_list_extras_items_availability_order_idx" ON "pages_blocks_price_list_extras_items_availability" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_extras_items_availability_parent_id_idx" ON "pages_blocks_price_list_extras_items_availability" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_extras_items_availability_locale_idx" ON "pages_blocks_price_list_extras_items_availability" USING btree ("_locale");
  CREATE INDEX "pages_blocks_calculator_questions_order_idx" ON "pages_blocks_calculator_questions" USING btree ("_order");
  CREATE INDEX "pages_blocks_calculator_questions_parent_id_idx" ON "pages_blocks_calculator_questions" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_calculator_questions_locale_idx" ON "pages_blocks_calculator_questions" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_process_line_steps_order_idx" ON "_pages_v_blocks_process_line_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_process_line_steps_parent_id_idx" ON "_pages_v_blocks_process_line_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_process_line_steps_locale_idx" ON "_pages_v_blocks_process_line_steps" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_process_line_order_idx" ON "_pages_v_blocks_process_line" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_process_line_parent_id_idx" ON "_pages_v_blocks_process_line" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_process_line_path_idx" ON "_pages_v_blocks_process_line" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_process_line_locale_idx" ON "_pages_v_blocks_process_line" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_availability_order_idx" ON "_pages_v_blocks_price_list_extras_items_availability" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_availabili_c9f4b21f_idx" ON "_pages_v_blocks_price_list_extras_items_availability" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_availability_locale_idx" ON "_pages_v_blocks_price_list_extras_items_availability" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_calculator_questions_order_idx" ON "_pages_v_blocks_calculator_questions" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_calculator_questions_parent_id_idx" ON "_pages_v_blocks_calculator_questions" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_questions_locale_idx" ON "_pages_v_blocks_calculator_questions" USING btree ("_locale");
  ALTER TABLE "pages_blocks_hero_band" ADD CONSTRAINT "pages_blocks_hero_band_composition_sheet_id_media_id_fk" FOREIGN KEY ("composition_sheet_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_band" ADD CONSTRAINT "pages_blocks_hero_band_composition_card_id_media_id_fk" FOREIGN KEY ("composition_card_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD CONSTRAINT "_pages_v_blocks_hero_band_composition_sheet_id_media_id_fk" FOREIGN KEY ("composition_sheet_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD CONSTRAINT "_pages_v_blocks_hero_band_composition_card_id_media_id_fk" FOREIGN KEY ("composition_card_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_band_composition_sheet_idx" ON "pages_blocks_hero_band" USING btree ("composition_sheet_id");
  CREATE INDEX "pages_blocks_hero_band_composition_card_idx" ON "pages_blocks_hero_band" USING btree ("composition_card_id");
  CREATE INDEX "_pages_v_blocks_hero_band_composition_sheet_idx" ON "_pages_v_blocks_hero_band" USING btree ("composition_sheet_id");
  CREATE INDEX "_pages_v_blocks_hero_band_composition_card_idx" ON "_pages_v_blocks_hero_band" USING btree ("composition_card_id");
  ALTER TABLE "calculator_parameters_years" DROP COLUMN "formation_seal_and_bank";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_process_line_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_process_line" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_price_list_extras_items_availability" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_calculator_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_process_line_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_process_line" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items_availability" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_calculator_questions" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_process_line_steps" CASCADE;
  DROP TABLE "pages_blocks_process_line" CASCADE;
  DROP TABLE "pages_blocks_price_list_extras_items_availability" CASCADE;
  DROP TABLE "pages_blocks_calculator_questions" CASCADE;
  DROP TABLE "_pages_v_blocks_process_line_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_process_line" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_extras_items_availability" CASCADE;
  DROP TABLE "_pages_v_blocks_calculator_questions" CASCADE;
  ALTER TABLE "pages_blocks_hero_band" DROP CONSTRAINT "pages_blocks_hero_band_composition_sheet_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_hero_band" DROP CONSTRAINT "pages_blocks_hero_band_composition_card_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_band" DROP CONSTRAINT "_pages_v_blocks_hero_band_composition_sheet_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_band" DROP CONSTRAINT "_pages_v_blocks_hero_band_composition_card_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_calculator" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_calculator" ALTER COLUMN "variant" SET DEFAULT 'embedded'::text;
  DROP TYPE "public"."enum_pages_blocks_calculator_variant";
  CREATE TYPE "public"."enum_pages_blocks_calculator_variant" AS ENUM('embedded', 'linked');
  ALTER TABLE "pages_blocks_calculator" ALTER COLUMN "variant" SET DEFAULT 'embedded'::"public"."enum_pages_blocks_calculator_variant";
  ALTER TABLE "pages_blocks_calculator" ALTER COLUMN "variant" SET DATA TYPE "public"."enum_pages_blocks_calculator_variant" USING "variant"::"public"."enum_pages_blocks_calculator_variant";
  ALTER TABLE "_pages_v_blocks_calculator" ALTER COLUMN "variant" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_calculator" ALTER COLUMN "variant" SET DEFAULT 'embedded'::text;
  DROP TYPE "public"."enum__pages_v_blocks_calculator_variant";
  CREATE TYPE "public"."enum__pages_v_blocks_calculator_variant" AS ENUM('embedded', 'linked');
  ALTER TABLE "_pages_v_blocks_calculator" ALTER COLUMN "variant" SET DEFAULT 'embedded'::"public"."enum__pages_v_blocks_calculator_variant";
  ALTER TABLE "_pages_v_blocks_calculator" ALTER COLUMN "variant" SET DATA TYPE "public"."enum__pages_v_blocks_calculator_variant" USING "variant"::"public"."enum__pages_v_blocks_calculator_variant";
  DROP INDEX "pages_blocks_hero_band_composition_sheet_idx";
  DROP INDEX "pages_blocks_hero_band_composition_card_idx";
  DROP INDEX "_pages_v_blocks_hero_band_composition_sheet_idx";
  DROP INDEX "_pages_v_blocks_hero_band_composition_card_idx";
  ALTER TABLE "calculator_parameters_years" ADD COLUMN "formation_seal_and_bank" numeric;
  ALTER TABLE "pages_blocks_hero_band" DROP COLUMN "composition";
  ALTER TABLE "pages_blocks_hero_band" DROP COLUMN "composition_sheet_id";
  ALTER TABLE "pages_blocks_hero_band" DROP COLUMN "composition_card_id";
  ALTER TABLE "pages_blocks_hero_band" DROP COLUMN "composition_alt";
  ALTER TABLE "pages_blocks_value_cards_items" DROP COLUMN "link_label";
  ALTER TABLE "pages_blocks_value_cards_items" DROP COLUMN "link_href";
  ALTER TABLE "_pages_v_blocks_hero_band" DROP COLUMN "composition";
  ALTER TABLE "_pages_v_blocks_hero_band" DROP COLUMN "composition_sheet_id";
  ALTER TABLE "_pages_v_blocks_hero_band" DROP COLUMN "composition_card_id";
  ALTER TABLE "_pages_v_blocks_hero_band" DROP COLUMN "composition_alt";
  ALTER TABLE "_pages_v_blocks_value_cards_items" DROP COLUMN "link_label";
  ALTER TABLE "_pages_v_blocks_value_cards_items" DROP COLUMN "link_href";
  DROP TYPE "public"."enum_pages_blocks_hero_band_composition";
  DROP TYPE "public"."enum_pages_blocks_price_list_extras_items_availability_state";
  DROP TYPE "public"."enum__pages_v_blocks_hero_band_composition";
  DROP TYPE "public"."enum__pages_v_blocks_price_list_extras_items_availability_state";`)
}
