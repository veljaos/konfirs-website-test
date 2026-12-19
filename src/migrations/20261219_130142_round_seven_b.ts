import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_price_list_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_post_list_layout" AS ENUM('cards', 'bento');
  CREATE TYPE "public"."enum__pages_v_blocks_price_list_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_post_list_layout" AS ENUM('cards', 'bento');
  ALTER TABLE "pages_blocks_price_list_extras_items" ADD COLUMN "description" varchar;
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "spacing" "enum_pages_blocks_price_list_spacing" DEFAULT 'normal';
  ALTER TABLE "pages_blocks_post_list" ADD COLUMN "layout" "enum_pages_blocks_post_list_layout" DEFAULT 'cards';
  ALTER TABLE "_pages_v_blocks_price_list_extras_items" ADD COLUMN "description" varchar;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "spacing" "enum__pages_v_blocks_price_list_spacing" DEFAULT 'normal';
  ALTER TABLE "_pages_v_blocks_post_list" ADD COLUMN "layout" "enum__pages_v_blocks_post_list_layout" DEFAULT 'cards';
  ALTER TABLE "documents_locales" ADD COLUMN "sample" varchar;
  ALTER TABLE "calculators_locales" ADD COLUMN "sample" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_price_list_extras_items" DROP COLUMN "description";
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "spacing";
  ALTER TABLE "pages_blocks_post_list" DROP COLUMN "layout";
  ALTER TABLE "_pages_v_blocks_price_list_extras_items" DROP COLUMN "description";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "spacing";
  ALTER TABLE "_pages_v_blocks_post_list" DROP COLUMN "layout";
  ALTER TABLE "documents_locales" DROP COLUMN "sample";
  ALTER TABLE "calculators_locales" DROP COLUMN "sample";
  DROP TYPE "public"."enum_pages_blocks_price_list_spacing";
  DROP TYPE "public"."enum_pages_blocks_post_list_layout";
  DROP TYPE "public"."enum__pages_v_blocks_price_list_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_post_list_layout";`)
}
