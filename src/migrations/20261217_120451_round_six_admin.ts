import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "course_modules" ALTER COLUMN "order" DROP NOT NULL;
  ALTER TABLE "pages_blocks_hero_band" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_value_cards_items" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_product_band" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_timeline_cards_items" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_module_section" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_module_section" ADD COLUMN "second_asset_media_id" integer;
  ALTER TABLE "pages_blocks_module_section" ADD COLUMN "third_asset_media_id" integer;
  ALTER TABLE "pages_blocks_report_example_cards" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_report_example" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_people_section" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "pages_blocks_asset_section" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_value_cards_items" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_product_band" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_timeline_cards_items" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_module_section" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_module_section" ADD COLUMN "second_asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_module_section" ADD COLUMN "third_asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_report_example_cards" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_report_example" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_people_section" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "_pages_v_blocks_asset_section" ADD COLUMN "asset_media_id" integer;
  ALTER TABLE "courses" ADD COLUMN "coming_soon" boolean DEFAULT false;
  ALTER TABLE "_courses_v" ADD COLUMN "version_coming_soon" boolean DEFAULT false;
  ALTER TABLE "course_modules" ADD COLUMN "_order" varchar;
  ALTER TABLE "lessons" ADD COLUMN "_order" varchar;
  ALTER TABLE "_lessons_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "payments" ADD COLUMN "title" varchar;
  ALTER TABLE "pages_blocks_hero_band" ADD CONSTRAINT "pages_blocks_hero_band_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_value_cards_items" ADD CONSTRAINT "pages_blocks_value_cards_items_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_product_band" ADD CONSTRAINT "pages_blocks_product_band_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_cards_items" ADD CONSTRAINT "pages_blocks_timeline_cards_items_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section" ADD CONSTRAINT "pages_blocks_module_section_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section" ADD CONSTRAINT "pages_blocks_module_section_second_asset_media_id_media_id_fk" FOREIGN KEY ("second_asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section" ADD CONSTRAINT "pages_blocks_module_section_third_asset_media_id_media_id_fk" FOREIGN KEY ("third_asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_report_example_cards" ADD CONSTRAINT "pages_blocks_report_example_cards_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_report_example" ADD CONSTRAINT "pages_blocks_report_example_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_people_section" ADD CONSTRAINT "pages_blocks_people_section_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_asset_section" ADD CONSTRAINT "pages_blocks_asset_section_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD CONSTRAINT "_pages_v_blocks_hero_band_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_value_cards_items" ADD CONSTRAINT "_pages_v_blocks_value_cards_items_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_product_band" ADD CONSTRAINT "_pages_v_blocks_product_band_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_cards_items" ADD CONSTRAINT "_pages_v_blocks_timeline_cards_items_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section" ADD CONSTRAINT "_pages_v_blocks_module_section_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section" ADD CONSTRAINT "_pages_v_blocks_module_section_third_asset_media_id_media_id_fk" FOREIGN KEY ("third_asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section" ADD CONSTRAINT "_pages_v_blocks_module_section_second_asset_media_i_d6aff745_fk" FOREIGN KEY ("second_asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_report_example_cards" ADD CONSTRAINT "_pages_v_blocks_report_example_cards_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_report_example" ADD CONSTRAINT "_pages_v_blocks_report_example_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_section" ADD CONSTRAINT "_pages_v_blocks_people_section_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_asset_section" ADD CONSTRAINT "_pages_v_blocks_asset_section_asset_media_id_media_id_fk" FOREIGN KEY ("asset_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_band_asset_media_idx" ON "pages_blocks_hero_band" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_value_cards_items_asset_media_idx" ON "pages_blocks_value_cards_items" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_product_band_asset_media_idx" ON "pages_blocks_product_band" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_timeline_cards_items_asset_media_idx" ON "pages_blocks_timeline_cards_items" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_module_section_asset_media_idx" ON "pages_blocks_module_section" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_module_section_second_asset_media_idx" ON "pages_blocks_module_section" USING btree ("second_asset_media_id");
  CREATE INDEX "pages_blocks_module_section_third_asset_media_idx" ON "pages_blocks_module_section" USING btree ("third_asset_media_id");
  CREATE INDEX "pages_blocks_report_example_cards_asset_media_idx" ON "pages_blocks_report_example_cards" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_report_example_asset_media_idx" ON "pages_blocks_report_example" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_people_section_asset_media_idx" ON "pages_blocks_people_section" USING btree ("asset_media_id");
  CREATE INDEX "pages_blocks_asset_section_asset_media_idx" ON "pages_blocks_asset_section" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_hero_band_asset_media_idx" ON "_pages_v_blocks_hero_band" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_value_cards_items_asset_media_idx" ON "_pages_v_blocks_value_cards_items" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_product_band_asset_media_idx" ON "_pages_v_blocks_product_band" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_timeline_cards_items_asset_media_idx" ON "_pages_v_blocks_timeline_cards_items" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_module_section_asset_media_idx" ON "_pages_v_blocks_module_section" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_module_section_second_asset_media_idx" ON "_pages_v_blocks_module_section" USING btree ("second_asset_media_id");
  CREATE INDEX "_pages_v_blocks_module_section_third_asset_media_idx" ON "_pages_v_blocks_module_section" USING btree ("third_asset_media_id");
  CREATE INDEX "_pages_v_blocks_report_example_cards_asset_media_idx" ON "_pages_v_blocks_report_example_cards" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_report_example_asset_media_idx" ON "_pages_v_blocks_report_example" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_people_section_asset_media_idx" ON "_pages_v_blocks_people_section" USING btree ("asset_media_id");
  CREATE INDEX "_pages_v_blocks_asset_section_asset_media_idx" ON "_pages_v_blocks_asset_section" USING btree ("asset_media_id");
  CREATE INDEX "course_modules__order_idx" ON "course_modules" USING btree ("_order");
  CREATE INDEX "lessons__order_idx" ON "lessons" USING btree ("_order");
  CREATE INDEX "_lessons_v_version_version__order_idx" ON "_lessons_v" USING btree ("version__order");
  CREATE INDEX "payments_title_idx" ON "payments" USING btree ("title");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_band" DROP CONSTRAINT "pages_blocks_hero_band_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_value_cards_items" DROP CONSTRAINT "pages_blocks_value_cards_items_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_product_band" DROP CONSTRAINT "pages_blocks_product_band_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_timeline_cards_items" DROP CONSTRAINT "pages_blocks_timeline_cards_items_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_module_section" DROP CONSTRAINT "pages_blocks_module_section_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_module_section" DROP CONSTRAINT "pages_blocks_module_section_second_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_module_section" DROP CONSTRAINT "pages_blocks_module_section_third_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_report_example_cards" DROP CONSTRAINT "pages_blocks_report_example_cards_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_report_example" DROP CONSTRAINT "pages_blocks_report_example_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_people_section" DROP CONSTRAINT "pages_blocks_people_section_asset_media_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_asset_section" DROP CONSTRAINT "pages_blocks_asset_section_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_band" DROP CONSTRAINT "_pages_v_blocks_hero_band_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_value_cards_items" DROP CONSTRAINT "_pages_v_blocks_value_cards_items_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_product_band" DROP CONSTRAINT "_pages_v_blocks_product_band_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_timeline_cards_items" DROP CONSTRAINT "_pages_v_blocks_timeline_cards_items_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_module_section" DROP CONSTRAINT "_pages_v_blocks_module_section_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_module_section" DROP CONSTRAINT "_pages_v_blocks_module_section_third_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_module_section" DROP CONSTRAINT "_pages_v_blocks_module_section_second_asset_media_i_d6aff745_fk";
  
  ALTER TABLE "_pages_v_blocks_report_example_cards" DROP CONSTRAINT "_pages_v_blocks_report_example_cards_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_report_example" DROP CONSTRAINT "_pages_v_blocks_report_example_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_people_section" DROP CONSTRAINT "_pages_v_blocks_people_section_asset_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_asset_section" DROP CONSTRAINT "_pages_v_blocks_asset_section_asset_media_id_media_id_fk";
  
  DROP INDEX "pages_blocks_hero_band_asset_media_idx";
  DROP INDEX "pages_blocks_value_cards_items_asset_media_idx";
  DROP INDEX "pages_blocks_product_band_asset_media_idx";
  DROP INDEX "pages_blocks_timeline_cards_items_asset_media_idx";
  DROP INDEX "pages_blocks_module_section_asset_media_idx";
  DROP INDEX "pages_blocks_module_section_second_asset_media_idx";
  DROP INDEX "pages_blocks_module_section_third_asset_media_idx";
  DROP INDEX "pages_blocks_report_example_cards_asset_media_idx";
  DROP INDEX "pages_blocks_report_example_asset_media_idx";
  DROP INDEX "pages_blocks_people_section_asset_media_idx";
  DROP INDEX "pages_blocks_asset_section_asset_media_idx";
  DROP INDEX "_pages_v_blocks_hero_band_asset_media_idx";
  DROP INDEX "_pages_v_blocks_value_cards_items_asset_media_idx";
  DROP INDEX "_pages_v_blocks_product_band_asset_media_idx";
  DROP INDEX "_pages_v_blocks_timeline_cards_items_asset_media_idx";
  DROP INDEX "_pages_v_blocks_module_section_asset_media_idx";
  DROP INDEX "_pages_v_blocks_module_section_second_asset_media_idx";
  DROP INDEX "_pages_v_blocks_module_section_third_asset_media_idx";
  DROP INDEX "_pages_v_blocks_report_example_cards_asset_media_idx";
  DROP INDEX "_pages_v_blocks_report_example_asset_media_idx";
  DROP INDEX "_pages_v_blocks_people_section_asset_media_idx";
  DROP INDEX "_pages_v_blocks_asset_section_asset_media_idx";
  DROP INDEX "course_modules__order_idx";
  DROP INDEX "lessons__order_idx";
  DROP INDEX "_lessons_v_version_version__order_idx";
  DROP INDEX "payments_title_idx";
  ALTER TABLE "course_modules" ALTER COLUMN "order" SET NOT NULL;
  ALTER TABLE "pages_blocks_hero_band" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_value_cards_items" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_product_band" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_timeline_cards_items" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_module_section" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_module_section" DROP COLUMN "second_asset_media_id";
  ALTER TABLE "pages_blocks_module_section" DROP COLUMN "third_asset_media_id";
  ALTER TABLE "pages_blocks_report_example_cards" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_report_example" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_people_section" DROP COLUMN "asset_media_id";
  ALTER TABLE "pages_blocks_asset_section" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_hero_band" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_value_cards_items" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_product_band" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_timeline_cards_items" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_module_section" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_module_section" DROP COLUMN "second_asset_media_id";
  ALTER TABLE "_pages_v_blocks_module_section" DROP COLUMN "third_asset_media_id";
  ALTER TABLE "_pages_v_blocks_report_example_cards" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_report_example" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_people_section" DROP COLUMN "asset_media_id";
  ALTER TABLE "_pages_v_blocks_asset_section" DROP COLUMN "asset_media_id";
  ALTER TABLE "courses" DROP COLUMN "coming_soon";
  ALTER TABLE "_courses_v" DROP COLUMN "version_coming_soon";
  ALTER TABLE "course_modules" DROP COLUMN "_order";
  ALTER TABLE "lessons" DROP COLUMN "_order";
  ALTER TABLE "_lessons_v" DROP COLUMN "version__order";
  ALTER TABLE "payments" DROP COLUMN "title";`)
}
