import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "lessons_blocks_lesson_video" ADD COLUMN "says_amounts" boolean DEFAULT false;
  ALTER TABLE "_lessons_v_blocks_lesson_video" ADD COLUMN "says_amounts" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "lessons_blocks_lesson_video" DROP COLUMN "says_amounts";
  ALTER TABLE "_lessons_v_blocks_lesson_video" DROP COLUMN "says_amounts";`)
}
