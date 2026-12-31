import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
-- Nothing is turned into another licence by itself: that is for Veljko.
  DO $$
  DECLARE named text;
  BEGIN
    SELECT string_agg("name", ', ') INTO named FROM "programs" WHERE "licence_kind"::text = 'open-source';
    IF named IS NOT NULL THEN
      RAISE EXCEPTION 'Program sa licencom "Otvoren kod": %. Izaberite drugu vrstu licence u adminu, pa pokrenite ponovo.', named;
    END IF;
  END $$;
  ALTER TABLE "programs" ALTER COLUMN "licence_kind" SET DATA TYPE text;
  ALTER TABLE "programs" ALTER COLUMN "licence_kind" SET DEFAULT 'free'::text;
  DROP TYPE "public"."enum_programs_licence_kind";
  CREATE TYPE "public"."enum_programs_licence_kind" AS ENUM('free', 'commercial');
  ALTER TABLE "programs" ALTER COLUMN "licence_kind" SET DEFAULT 'free'::"public"."enum_programs_licence_kind";
  ALTER TABLE "programs" ALTER COLUMN "licence_kind" SET DATA TYPE "public"."enum_programs_licence_kind" USING "licence_kind"::"public"."enum_programs_licence_kind";
  ALTER TABLE "_programs_v" ALTER COLUMN "version_licence_kind" SET DATA TYPE text;
  ALTER TABLE "_programs_v" ALTER COLUMN "version_licence_kind" SET DEFAULT 'free'::text;
  UPDATE "_programs_v" SET "version_licence_kind" = 'free' WHERE "version_licence_kind" = 'open-source';
  DROP TYPE "public"."enum__programs_v_version_licence_kind";
  CREATE TYPE "public"."enum__programs_v_version_licence_kind" AS ENUM('free', 'commercial');
  ALTER TABLE "_programs_v" ALTER COLUMN "version_licence_kind" SET DEFAULT 'free'::"public"."enum__programs_v_version_licence_kind";
  ALTER TABLE "_programs_v" ALTER COLUMN "version_licence_kind" SET DATA TYPE "public"."enum__programs_v_version_licence_kind" USING "version_licence_kind"::"public"."enum__programs_v_version_licence_kind";
  ALTER TABLE "programs" DROP COLUMN "spdx";
  ALTER TABLE "programs" DROP COLUMN "source_url";
  ALTER TABLE "_programs_v" DROP COLUMN "version_spdx";
  ALTER TABLE "_programs_v" DROP COLUMN "version_source_url";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_programs_licence_kind" ADD VALUE 'open-source' BEFORE 'free';
  ALTER TYPE "public"."enum__programs_v_version_licence_kind" ADD VALUE 'open-source' BEFORE 'free';
  ALTER TABLE "programs" ADD COLUMN "spdx" varchar;
  ALTER TABLE "programs" ADD COLUMN "source_url" varchar;
  ALTER TABLE "_programs_v" ADD COLUMN "version_spdx" varchar;
  ALTER TABLE "_programs_v" ADD COLUMN "version_source_url" varchar;`)
}
