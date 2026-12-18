import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_price_list_plans" ADD COLUMN "description" varchar;
  ALTER TABLE "pages_blocks_price_list_plans" ADD COLUMN "badge" varchar;
  ALTER TABLE "_pages_v_blocks_price_list_plans" ADD COLUMN "description" varchar;
  ALTER TABLE "_pages_v_blocks_price_list_plans" ADD COLUMN "badge" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_price_list_plans" DROP COLUMN "description";
  ALTER TABLE "pages_blocks_price_list_plans" DROP COLUMN "badge";
  ALTER TABLE "_pages_v_blocks_price_list_plans" DROP COLUMN "description";
  ALTER TABLE "_pages_v_blocks_price_list_plans" DROP COLUMN "badge";`)
}
