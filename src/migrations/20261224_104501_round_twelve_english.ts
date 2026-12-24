import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_pages_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "categories" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_categories_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "programs" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_programs_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "service_price_groups" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_service_price_groups_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "service_prices" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_service_prices_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "services" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_services_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "industries" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_industries_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "glossary" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_glossary_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "calculators" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_calculators_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "courses" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_courses_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "plans" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_plans_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "site_settings" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "calculator_parameters" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_calculator_parameters_v" ADD COLUMN "version_english_from" jsonb;
  ALTER TABLE "deadlines" ADD COLUMN "english_from" jsonb;
  ALTER TABLE "_deadlines_v" ADD COLUMN "version_english_from" jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "english_from";
  ALTER TABLE "_pages_v" DROP COLUMN "version_english_from";
  ALTER TABLE "categories" DROP COLUMN "english_from";
  ALTER TABLE "_categories_v" DROP COLUMN "version_english_from";
  ALTER TABLE "programs" DROP COLUMN "english_from";
  ALTER TABLE "_programs_v" DROP COLUMN "version_english_from";
  ALTER TABLE "service_price_groups" DROP COLUMN "english_from";
  ALTER TABLE "_service_price_groups_v" DROP COLUMN "version_english_from";
  ALTER TABLE "service_prices" DROP COLUMN "english_from";
  ALTER TABLE "_service_prices_v" DROP COLUMN "version_english_from";
  ALTER TABLE "services" DROP COLUMN "english_from";
  ALTER TABLE "_services_v" DROP COLUMN "version_english_from";
  ALTER TABLE "industries" DROP COLUMN "english_from";
  ALTER TABLE "_industries_v" DROP COLUMN "version_english_from";
  ALTER TABLE "glossary" DROP COLUMN "english_from";
  ALTER TABLE "_glossary_v" DROP COLUMN "version_english_from";
  ALTER TABLE "calculators" DROP COLUMN "english_from";
  ALTER TABLE "_calculators_v" DROP COLUMN "version_english_from";
  ALTER TABLE "courses" DROP COLUMN "english_from";
  ALTER TABLE "_courses_v" DROP COLUMN "version_english_from";
  ALTER TABLE "plans" DROP COLUMN "english_from";
  ALTER TABLE "_plans_v" DROP COLUMN "version_english_from";
  ALTER TABLE "site_settings" DROP COLUMN "english_from";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_english_from";
  ALTER TABLE "calculator_parameters" DROP COLUMN "english_from";
  ALTER TABLE "_calculator_parameters_v" DROP COLUMN "version_english_from";
  ALTER TABLE "deadlines" DROP COLUMN "english_from";
  ALTER TABLE "_deadlines_v" DROP COLUMN "version_english_from";`)
}
