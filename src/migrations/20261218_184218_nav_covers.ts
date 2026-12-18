import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_sites_nav" ADD COLUMN "covers" varchar;
  ALTER TABLE "site_settings_sites_footer_columns_links" ADD COLUMN "covers" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_sites_nav" DROP COLUMN "covers";
  ALTER TABLE "site_settings_sites_footer_columns_links" DROP COLUMN "covers";`)
}
