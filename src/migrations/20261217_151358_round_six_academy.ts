import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_blocks_hero_band_composition" ADD VALUE 'lesson';
  ALTER TYPE "public"."enum__pages_v_blocks_hero_band_composition" ADD VALUE 'lesson';
  CREATE TABLE "pages_blocks_certificate_showcase_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_certificate_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_certificate_showcase_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_certificate_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_certificate_showcase_points" ADD CONSTRAINT "pages_blocks_certificate_showcase_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_certificate_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_certificate_showcase" ADD CONSTRAINT "pages_blocks_certificate_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_certificate_showcase_points" ADD CONSTRAINT "_pages_v_blocks_certificate_showcase_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_certificate_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_certificate_showcase" ADD CONSTRAINT "_pages_v_blocks_certificate_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_certificate_showcase_points_order_idx" ON "pages_blocks_certificate_showcase_points" USING btree ("_order");
  CREATE INDEX "pages_blocks_certificate_showcase_points_parent_id_idx" ON "pages_blocks_certificate_showcase_points" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_certificate_showcase_points_locale_idx" ON "pages_blocks_certificate_showcase_points" USING btree ("_locale");
  CREATE INDEX "pages_blocks_certificate_showcase_order_idx" ON "pages_blocks_certificate_showcase" USING btree ("_order");
  CREATE INDEX "pages_blocks_certificate_showcase_parent_id_idx" ON "pages_blocks_certificate_showcase" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_certificate_showcase_path_idx" ON "pages_blocks_certificate_showcase" USING btree ("_path");
  CREATE INDEX "pages_blocks_certificate_showcase_locale_idx" ON "pages_blocks_certificate_showcase" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_points_order_idx" ON "_pages_v_blocks_certificate_showcase_points" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_points_parent_id_idx" ON "_pages_v_blocks_certificate_showcase_points" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_points_locale_idx" ON "_pages_v_blocks_certificate_showcase_points" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_order_idx" ON "_pages_v_blocks_certificate_showcase" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_parent_id_idx" ON "_pages_v_blocks_certificate_showcase" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_path_idx" ON "_pages_v_blocks_certificate_showcase" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_certificate_showcase_locale_idx" ON "_pages_v_blocks_certificate_showcase" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_certificate_showcase_points" CASCADE;
  DROP TABLE "pages_blocks_certificate_showcase" CASCADE;
  DROP TABLE "_pages_v_blocks_certificate_showcase_points" CASCADE;
  DROP TABLE "_pages_v_blocks_certificate_showcase" CASCADE;
  ALTER TABLE "pages_blocks_hero_band" ALTER COLUMN "composition" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_hero_band" ALTER COLUMN "composition" SET DEFAULT 'none'::text;
  DROP TYPE "public"."enum_pages_blocks_hero_band_composition";
  CREATE TYPE "public"."enum_pages_blocks_hero_band_composition" AS ENUM('none', 'balance');
  ALTER TABLE "pages_blocks_hero_band" ALTER COLUMN "composition" SET DEFAULT 'none'::"public"."enum_pages_blocks_hero_band_composition";
  ALTER TABLE "pages_blocks_hero_band" ALTER COLUMN "composition" SET DATA TYPE "public"."enum_pages_blocks_hero_band_composition" USING "composition"::"public"."enum_pages_blocks_hero_band_composition";
  ALTER TABLE "_pages_v_blocks_hero_band" ALTER COLUMN "composition" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_hero_band" ALTER COLUMN "composition" SET DEFAULT 'none'::text;
  DROP TYPE "public"."enum__pages_v_blocks_hero_band_composition";
  CREATE TYPE "public"."enum__pages_v_blocks_hero_band_composition" AS ENUM('none', 'balance');
  ALTER TABLE "_pages_v_blocks_hero_band" ALTER COLUMN "composition" SET DEFAULT 'none'::"public"."enum__pages_v_blocks_hero_band_composition";
  ALTER TABLE "_pages_v_blocks_hero_band" ALTER COLUMN "composition" SET DATA TYPE "public"."enum__pages_v_blocks_hero_band_composition" USING "composition"::"public"."enum__pages_v_blocks_hero_band_composition";`)
}
