import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" ADD COLUMN "cyrillic_version_id" integer;
  ALTER TABLE "media" ADD COLUMN "english_version_id" integer;
  ALTER TABLE "media" ADD CONSTRAINT "media_cyrillic_version_id_media_id_fk" FOREIGN KEY ("cyrillic_version_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media_english_version_id_media_id_fk" FOREIGN KEY ("english_version_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "media_cyrillic_version_idx" ON "media" USING btree ("cyrillic_version_id");
  CREATE INDEX "media_english_version_idx" ON "media" USING btree ("english_version_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DROP CONSTRAINT "media_cyrillic_version_id_media_id_fk";
  
  ALTER TABLE "media" DROP CONSTRAINT "media_english_version_id_media_id_fk";
  
  DROP INDEX "media_cyrillic_version_idx";
  DROP INDEX "media_english_version_idx";
  ALTER TABLE "media" DROP COLUMN "cyrillic_version_id";
  ALTER TABLE "media" DROP COLUMN "english_version_id";`)
}
