import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_lesson_videos_state" AS ENUM('empty', 'waiting', 'working', 'ready', 'failed');
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'video-encode';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'video-encode';
  CREATE TABLE "lesson_videos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"state" "enum_lesson_videos_state" DEFAULT 'empty' NOT NULL,
  	"percent" numeric,
  	"problem" varchar,
  	"original" varchar,
  	"duration_seconds" numeric,
  	"dimensions" varchar,
  	"bytes" numeric,
  	"bunny_id" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  -- The column held an id somebody pasted from a video service, and now holds
  -- the row in "Snimci lekcija". A real id moves into a row of its own; a
  -- placeholder was never a recording and is left empty.
  INSERT INTO "lesson_videos" ("title", "bunny_id")
    SELECT coalesce(max("title"), "video_id"), "video_id" FROM "lessons_blocks_lesson_video"
    WHERE "video_id" <> '' AND "video_id" NOT LIKE '[%' GROUP BY "video_id";
  ALTER TABLE "lessons_blocks_lesson_video" RENAME COLUMN "video_id" TO "old_video_id";
  ALTER TABLE "_lessons_v_blocks_lesson_video" RENAME COLUMN "video_id" TO "old_video_id";
  ALTER TABLE "lessons_blocks_lesson_video" ADD COLUMN "video_id" integer;
  ALTER TABLE "_lessons_v_blocks_lesson_video" ADD COLUMN "video_id" integer;
  UPDATE "lessons_blocks_lesson_video" b SET "video_id" = v."id"
    FROM "lesson_videos" v WHERE v."bunny_id" = b."old_video_id";
  UPDATE "_lessons_v_blocks_lesson_video" b SET "video_id" = v."id"
    FROM "lesson_videos" v WHERE v."bunny_id" = b."old_video_id";
  ALTER TABLE "lessons_blocks_lesson_video" DROP COLUMN "old_video_id";
  ALTER TABLE "_lessons_v_blocks_lesson_video" DROP COLUMN "old_video_id";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "lesson_videos_id" integer;
  CREATE INDEX "lesson_videos_state_idx" ON "lesson_videos" USING btree ("state");
  CREATE INDEX "lesson_videos_updated_at_idx" ON "lesson_videos" USING btree ("updated_at");
  CREATE INDEX "lesson_videos_created_at_idx" ON "lesson_videos" USING btree ("created_at");
  ALTER TABLE "lessons_blocks_lesson_video" ADD CONSTRAINT "lessons_blocks_lesson_video_video_id_lesson_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."lesson_videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_video" ADD CONSTRAINT "_lessons_v_blocks_lesson_video_video_id_lesson_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."lesson_videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_lesson_videos_fk" FOREIGN KEY ("lesson_videos_id") REFERENCES "public"."lesson_videos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "lessons_blocks_lesson_video_video_idx" ON "lessons_blocks_lesson_video" USING btree ("video_id");
  CREATE INDEX "_lessons_v_blocks_lesson_video_video_idx" ON "_lessons_v_blocks_lesson_video" USING btree ("video_id");
  CREATE INDEX "payload_locked_documents_rels_lesson_videos_id_idx" ON "payload_locked_documents_rels" USING btree ("lesson_videos_id");
  ALTER TABLE "lessons_blocks_lesson_video" DROP COLUMN "duration_seconds";
  ALTER TABLE "_lessons_v_blocks_lesson_video" DROP COLUMN "duration_seconds";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "lesson_videos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "lesson_videos" CASCADE;
  ALTER TABLE "lessons_blocks_lesson_video" DROP CONSTRAINT "lessons_blocks_lesson_video_video_id_lesson_videos_id_fk";
  
  ALTER TABLE "_lessons_v_blocks_lesson_video" DROP CONSTRAINT "_lessons_v_blocks_lesson_video_video_id_lesson_videos_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_lesson_videos_fk";
  
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "lessons_blocks_lesson_video_video_idx";
  DROP INDEX "_lessons_v_blocks_lesson_video_video_idx";
  DROP INDEX "payload_locked_documents_rels_lesson_videos_id_idx";
  ALTER TABLE "lessons_blocks_lesson_video" ALTER COLUMN "video_id" SET DATA TYPE varchar;
  ALTER TABLE "_lessons_v_blocks_lesson_video" ALTER COLUMN "video_id" SET DATA TYPE varchar;
  ALTER TABLE "lessons_blocks_lesson_video" ADD COLUMN "duration_seconds" numeric;
  ALTER TABLE "_lessons_v_blocks_lesson_video" ADD COLUMN "duration_seconds" numeric;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "lesson_videos_id";
  DROP TYPE "public"."enum_lesson_videos_state";`)
}
