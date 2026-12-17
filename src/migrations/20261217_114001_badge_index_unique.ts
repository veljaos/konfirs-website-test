import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "certificates_badge_badge_status_index_idx";
  CREATE UNIQUE INDEX "certificates_badge_badge_status_index_idx" ON "certificates" USING btree ("badge_status_index");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "certificates_badge_badge_status_index_idx";
  CREATE INDEX "certificates_badge_badge_status_index_idx" ON "certificates" USING btree ("badge_status_index");`)
}
