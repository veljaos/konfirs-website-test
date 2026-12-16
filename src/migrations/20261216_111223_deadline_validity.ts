import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "deadlines_items" ADD COLUMN "valid_from" timestamp(3) with time zone;
  ALTER TABLE "deadlines_items" ADD COLUMN "valid_until" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "deadlines_items" DROP COLUMN "valid_from";
  ALTER TABLE "deadlines_items" DROP COLUMN "valid_until";`)
}
