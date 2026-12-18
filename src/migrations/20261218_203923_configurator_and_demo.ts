import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_touch_demo" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_touch_demo" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "calculators_quick_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"amount" numeric NOT NULL
  );
  
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "configurator" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "configurator" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_touch_demo" ADD CONSTRAINT "pages_blocks_touch_demo_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_touch_demo" ADD CONSTRAINT "_pages_v_blocks_touch_demo_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_quick_amounts" ADD CONSTRAINT "calculators_quick_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_touch_demo_order_idx" ON "pages_blocks_touch_demo" USING btree ("_order");
  CREATE INDEX "pages_blocks_touch_demo_parent_id_idx" ON "pages_blocks_touch_demo" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_touch_demo_path_idx" ON "pages_blocks_touch_demo" USING btree ("_path");
  CREATE INDEX "pages_blocks_touch_demo_locale_idx" ON "pages_blocks_touch_demo" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_touch_demo_order_idx" ON "_pages_v_blocks_touch_demo" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_touch_demo_parent_id_idx" ON "_pages_v_blocks_touch_demo" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_touch_demo_path_idx" ON "_pages_v_blocks_touch_demo" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_touch_demo_locale_idx" ON "_pages_v_blocks_touch_demo" USING btree ("_locale");
  CREATE INDEX "calculators_quick_amounts_order_idx" ON "calculators_quick_amounts" USING btree ("_order");
  CREATE INDEX "calculators_quick_amounts_parent_id_idx" ON "calculators_quick_amounts" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_touch_demo" CASCADE;
  DROP TABLE "_pages_v_blocks_touch_demo" CASCADE;
  DROP TABLE "calculators_quick_amounts" CASCADE;
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "configurator";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "configurator";`)
}
