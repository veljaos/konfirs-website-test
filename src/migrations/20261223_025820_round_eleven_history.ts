import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_history_line_entries" ADD COLUMN "asset" varchar;
  ALTER TABLE "_pages_v_blocks_history_line_entries" ADD COLUMN "asset" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_history_line_entries" DROP COLUMN "asset";
  ALTER TABLE "_pages_v_blocks_history_line_entries" DROP COLUMN "asset";`)
}
