import { atTheEnd } from '../../scripts/migrate/at-the-end'
import { academyByTheMethod } from '../../scripts/migrate/round-thirteen-academy'
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_courses_level" AS ENUM('beginner', 'working', 'experienced');
  CREATE TYPE "public"."enum__courses_v_version_level" AS ENUM('beginner', 'working', 'experienced');
  CREATE TYPE "public"."enum_lessons_type" AS ENUM('concept', 'procedure', 'regulatoryChange', 'decision');
  CREATE TYPE "public"."enum_lessons_reach" AS ENUM('new', 'fix', 'correction');
  CREATE TYPE "public"."enum__lessons_v_version_type" AS ENUM('concept', 'procedure', 'regulatoryChange', 'decision');
  CREATE TYPE "public"."enum__lessons_v_version_reach" AS ENUM('new', 'fix', 'correction');
  CREATE TYPE "public"."enum_questions_use" AS ENUM('diagnostic', 'practice', 'exam', 'followUp');
  CREATE TYPE "public"."enum_questions_type" AS ENUM('single', 'multiple', 'number', 'text', 'order', 'match', 'classify', 'free');
  CREATE TYPE "public"."enum_questions_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__questions_v_version_use" AS ENUM('diagnostic', 'practice', 'exam', 'followUp');
  CREATE TYPE "public"."enum__questions_v_version_type" AS ENUM('single', 'multiple', 'number', 'text', 'order', 'match', 'classify', 'free');
  CREATE TYPE "public"."enum__questions_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__questions_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_cases_company" AS ENUM('Dunavik Solutions d.o.o.', 'Morava Trade Group d.o.o.', 'Vektor Plus d.o.o.', 'Zlatni Horizont d.o.o.', 'Nova Era Systems d.o.o.', 'Balkan Vision d.o.o.', 'Sigma Projekt d.o.o.');
  CREATE TYPE "public"."enum_cases_support_level" AS ENUM('worked', 'partial', 'independent');
  CREATE TYPE "public"."enum_cases_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cases_v_version_company" AS ENUM('Dunavik Solutions d.o.o.', 'Morava Trade Group d.o.o.', 'Vektor Plus d.o.o.', 'Zlatni Horizont d.o.o.', 'Nova Era Systems d.o.o.', 'Balkan Vision d.o.o.', 'Sigma Projekt d.o.o.');
  CREATE TYPE "public"."enum__cases_v_version_support_level" AS ENUM('worked', 'partial', 'independent');
  CREATE TYPE "public"."enum__cases_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__cases_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_test_attempts_use" AS ENUM('exam', 'diagnostic', 'module', 'trial', 'followUp');
  CREATE TYPE "public"."enum_test_attempts_asked_from" AS ENUM('start', 'version', 'unknown');
  CREATE TYPE "public"."enum_course_surveys_kind" AS ENUM('end', 'work');
  CREATE TYPE "public"."enum_course_surveys_worth" AS ENUM('yes', 'partly', 'no');
  CREATE TYPE "public"."enum_course_surveys_used" AS ENUM('yes', 'partly', 'no');
  ALTER TYPE "public"."enum_lessons_blocks_lesson_note_tone" ADD VALUE 'situation';
  ALTER TYPE "public"."enum_lessons_blocks_lesson_note_tone" ADD VALUE 'counterexample';
  ALTER TYPE "public"."enum_lessons_blocks_lesson_note_tone" ADD VALUE 'mistake';
  ALTER TYPE "public"."enum_lessons_blocks_lesson_note_tone" ADD VALUE 'takeaway';
  ALTER TYPE "public"."enum_lessons_blocks_lesson_note_tone" ADD VALUE 'reflection';
  ALTER TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" ADD VALUE 'situation';
  ALTER TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" ADD VALUE 'counterexample';
  ALTER TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" ADD VALUE 'mistake';
  ALTER TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" ADD VALUE 'takeaway';
  ALTER TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" ADD VALUE 'reflection';
  ALTER TYPE "public"."enum_payload_jobs_log_task_slug" ADD VALUE 'academy-mail' BEFORE 'video-encode';
  ALTER TYPE "public"."enum_payload_jobs_task_slug" ADD VALUE 'academy-mail' BEFORE 'video-encode';
  CREATE TABLE "courses_follow_up_days" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" numeric
  );
  
  CREATE TABLE "courses_pilot" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"stopped" varchar,
  	"misread" varchar
  );
  
  CREATE TABLE "_courses_v_version_follow_up_days" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_pilot" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"stopped" varchar,
  	"misread" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"count" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_commit_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"consequence" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_commit" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"prompt" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_case" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"case_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"at" numeric,
  	"on_fail" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"video_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_branch_branches" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"body" jsonb,
  	"lesson_id" integer
  );
  
  CREATE TABLE "lessons_blocks_lesson_branch" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"prompt" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_compare_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"before" varchar,
  	"now" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_compare" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"from" timestamp(3) with time zone,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_document" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"title" varchar,
  	"alt" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_checklist_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"lesson_id" integer
  );
  
  CREATE TABLE "lessons_blocks_lesson_checklist" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"download_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "lessons_blocks_lesson_law" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"count" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_commit_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"consequence" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_commit" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"prompt" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_case" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"case_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_steps_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"at" numeric,
  	"on_fail" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"video_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_branch_branches" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"body" jsonb,
  	"lesson_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_branch" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"prompt" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_compare_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"before" varchar,
  	"now" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_compare" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"from" timestamp(3) with time zone,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_document" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"file_id" integer,
  	"title" varchar,
  	"alt" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_checklist_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"lesson_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_checklist" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"download_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_lessons_v_blocks_lesson_law" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "objectives" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"course_id" integer NOT NULL,
  	"critical" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "objectives_locales" (
  	"statement" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "questions_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"correct" boolean DEFAULT false
  );
  
  CREATE TABLE "questions_options_locales" (
  	"text" varchar,
  	"feedback" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "questions_accepted" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "questions_items_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "questions_pairs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "questions_pairs_locales" (
  	"left" varchar,
  	"right" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "questions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"course_id" integer,
  	"objective_id" integer,
  	"use" "enum_questions_use" DEFAULT 'practice',
  	"type" "enum_questions_type" DEFAULT 'single',
  	"case_id" integer,
  	"document_id" integer,
  	"points" numeric DEFAULT 1,
  	"answer_number" numeric,
  	"tolerance" numeric DEFAULT 0,
  	"needs_expert_review" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_questions_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "questions_locales" (
  	"prompt" varchar,
  	"explanation" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_questions_v_version_options" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"correct" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_questions_v_version_options_locales" (
  	"text" varchar,
  	"feedback" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_questions_v_version_accepted" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_questions_v_version_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_questions_v_version_items_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_questions_v_version_pairs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_questions_v_version_pairs_locales" (
  	"left" varchar,
  	"right" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_questions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_course_id" integer,
  	"version_objective_id" integer,
  	"version_use" "enum__questions_v_version_use" DEFAULT 'practice',
  	"version_type" "enum__questions_v_version_type" DEFAULT 'single',
  	"version_case_id" integer,
  	"version_document_id" integer,
  	"version_points" numeric DEFAULT 1,
  	"version_answer_number" numeric,
  	"version_tolerance" numeric DEFAULT 0,
  	"version_needs_expert_review" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__questions_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__questions_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_questions_v_locales" (
  	"version_prompt" varchar,
  	"version_explanation" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"course_id" integer,
  	"objective_id" integer,
  	"company" "enum_cases_company" DEFAULT 'Dunavik Solutions d.o.o.',
  	"support_level" "enum_cases_support_level" DEFAULT 'worked',
  	"needs_expert_review" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_cases_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "cases_locales" (
  	"title" varchar,
  	"situation" varchar,
  	"start_of_reasoning" varchar,
  	"solution" varchar,
  	"reasoning" varchar,
  	"misleading_detail" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "cases_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"academy_files_id" integer
  );
  
  CREATE TABLE "_cases_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_course_id" integer,
  	"version_objective_id" integer,
  	"version_company" "enum__cases_v_version_company" DEFAULT 'Dunavik Solutions d.o.o.',
  	"version_support_level" "enum__cases_v_version_support_level" DEFAULT 'worked',
  	"version_needs_expert_review" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__cases_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__cases_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_cases_v_locales" (
  	"version_title" varchar,
  	"version_situation" varchar,
  	"version_start_of_reasoning" varchar,
  	"version_solution" varchar,
  	"version_reasoning" varchar,
  	"version_misleading_detail" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_cases_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"academy_files_id" integer
  );
  
  CREATE TABLE "legal_sources" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"gazette" varchar,
  	"article" varchar,
  	"url" varchar,
  	"effective_from" timestamp(3) with time zone,
  	"verified_on" timestamp(3) with time zone,
  	"verified_by_id" integer,
  	"review_by" timestamp(3) with time zone,
  	"law_changed" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "legal_sources_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_legal_sources_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_gazette" varchar,
  	"version_article" varchar,
  	"version_url" varchar,
  	"version_effective_from" timestamp(3) with time zone,
  	"version_verified_on" timestamp(3) with time zone,
  	"version_verified_by_id" integer,
  	"version_review_by" timestamp(3) with time zone,
  	"version_law_changed" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_legal_sources_v_locales" (
  	"version_title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "tests_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"questions_id" integer
  );
  
  CREATE TABLE "_tests_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"questions_id" integer
  );
  
  CREATE TABLE "enrolments_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"lessons_id" integer
  );
  
  CREATE TABLE "follow_ups" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enrolment_id" integer NOT NULL,
  	"course_id" integer NOT NULL,
  	"user_id" integer NOT NULL,
  	"day" numeric NOT NULL,
  	"due_on" timestamp(3) with time zone NOT NULL,
  	"sent_at" timestamp(3) with time zone,
  	"opened_at" timestamp(3) with time zone,
  	"answered_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone,
  	"token" varchar,
  	"attempt_id" integer,
  	"score" numeric,
  	"skipped" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "course_surveys" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"course_id" integer NOT NULL,
  	"enrolment_id" integer,
  	"kind" "enum_course_surveys_kind" NOT NULL,
  	"worth" "enum_course_surveys_worth",
  	"used" "enum_course_surveys_used",
  	"obstacle" varchar,
  	"example" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  DROP INDEX "lessons_rels_posts_id_idx";
  DROP INDEX "lessons_rels_knowledge_base_id_idx";
  DROP INDEX "lessons_rels_case_studies_id_idx";
  DROP INDEX "lessons_rels_glossary_id_idx";
  DROP INDEX "lessons_rels_calculators_id_idx";
  DROP INDEX "lessons_rels_documents_id_idx";
  DROP INDEX "lessons_rels_code_lists_id_idx";
  DROP INDEX "lessons_rels_courses_id_idx";
  DROP INDEX "lessons_rels_lessons_id_idx";
  DROP INDEX "lessons_rels_industries_id_idx";
  DROP INDEX "lessons_rels_services_id_idx";
  DROP INDEX "lessons_rels_programs_id_idx";
  DROP INDEX "lessons_rels_pages_id_idx";
  DROP INDEX "_lessons_v_rels_posts_id_idx";
  DROP INDEX "_lessons_v_rels_knowledge_base_id_idx";
  DROP INDEX "_lessons_v_rels_case_studies_id_idx";
  DROP INDEX "_lessons_v_rels_glossary_id_idx";
  DROP INDEX "_lessons_v_rels_calculators_id_idx";
  DROP INDEX "_lessons_v_rels_documents_id_idx";
  DROP INDEX "_lessons_v_rels_code_lists_id_idx";
  DROP INDEX "_lessons_v_rels_courses_id_idx";
  DROP INDEX "_lessons_v_rels_lessons_id_idx";
  DROP INDEX "_lessons_v_rels_industries_id_idx";
  DROP INDEX "_lessons_v_rels_services_id_idx";
  DROP INDEX "_lessons_v_rels_programs_id_idx";
  DROP INDEX "_lessons_v_rels_pages_id_idx";
  ALTER TABLE "courses" ALTER COLUMN "completion_min_score" SET DEFAULT 80;
  ALTER TABLE "_courses_v" ALTER COLUMN "version_completion_min_score" SET DEFAULT 80;
  ALTER TABLE "tests_questions_options" ALTER COLUMN "correct" DROP DEFAULT;
  ALTER TABLE "tests_questions" ALTER COLUMN "type" DROP DEFAULT;
  ALTER TABLE "tests_questions" ALTER COLUMN "points" DROP DEFAULT;
  ALTER TABLE "tests_questions" ALTER COLUMN "tolerance" DROP DEFAULT;
  ALTER TABLE "tests" ALTER COLUMN "pass_mark" SET DEFAULT 80;
  ALTER TABLE "_tests_v_version_questions_options" ALTER COLUMN "correct" DROP DEFAULT;
  ALTER TABLE "_tests_v_version_questions" ALTER COLUMN "type" DROP DEFAULT;
  ALTER TABLE "_tests_v_version_questions" ALTER COLUMN "points" DROP DEFAULT;
  ALTER TABLE "_tests_v_version_questions" ALTER COLUMN "tolerance" DROP DEFAULT;
  ALTER TABLE "_tests_v" ALTER COLUMN "version_pass_mark" SET DEFAULT 80;
  ALTER TABLE "test_attempts" ALTER COLUMN "test_id" DROP NOT NULL;
  ALTER TABLE "courses" ADD COLUMN "needs_expert_review" boolean DEFAULT false;
  ALTER TABLE "courses" ADD COLUMN "gate_reason" varchar;
  ALTER TABLE "courses" ADD COLUMN "level" "enum_courses_level";
  ALTER TABLE "courses" ADD COLUMN "module_check_count" numeric DEFAULT 6;
  ALTER TABLE "courses" ADD COLUMN "law_dated" boolean DEFAULT false;
  ALTER TABLE "courses" ADD COLUMN "responsible_id" integer;
  ALTER TABLE "courses" ADD COLUMN "verified_on" timestamp(3) with time zone;
  ALTER TABLE "courses" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "courses" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "courses_locales" ADD COLUMN "outcome" varchar;
  ALTER TABLE "courses_locales" ADD COLUMN "not_for_whom" varchar;
  ALTER TABLE "courses_locales" ADD COLUMN "needs" varchar;
  ALTER TABLE "courses_locales" ADD COLUMN "takeaway" varchar;
  ALTER TABLE "courses_locales" ADD COLUMN "access_note" varchar;
  ALTER TABLE "courses_locales" ADD COLUMN "corrections_note" varchar DEFAULT 'Ispravke zbog izmene propisa dobijaju svi koji imaju pristup.';
  ALTER TABLE "_courses_v" ADD COLUMN "version_needs_expert_review" boolean DEFAULT false;
  ALTER TABLE "_courses_v" ADD COLUMN "version_gate_reason" varchar;
  ALTER TABLE "_courses_v" ADD COLUMN "version_level" "enum__courses_v_version_level";
  ALTER TABLE "_courses_v" ADD COLUMN "version_module_check_count" numeric DEFAULT 6;
  ALTER TABLE "_courses_v" ADD COLUMN "version_law_dated" boolean DEFAULT false;
  ALTER TABLE "_courses_v" ADD COLUMN "version_responsible_id" integer;
  ALTER TABLE "_courses_v" ADD COLUMN "version_verified_on" timestamp(3) with time zone;
  ALTER TABLE "_courses_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_courses_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "_courses_v_locales" ADD COLUMN "version_outcome" varchar;
  ALTER TABLE "_courses_v_locales" ADD COLUMN "version_not_for_whom" varchar;
  ALTER TABLE "_courses_v_locales" ADD COLUMN "version_needs" varchar;
  ALTER TABLE "_courses_v_locales" ADD COLUMN "version_takeaway" varchar;
  ALTER TABLE "_courses_v_locales" ADD COLUMN "version_access_note" varchar;
  ALTER TABLE "_courses_v_locales" ADD COLUMN "version_corrections_note" varchar DEFAULT 'Ispravke zbog izmene propisa dobijaju svi koji imaju pristup.';
  ALTER TABLE "lessons" ADD COLUMN "needs_expert_review" boolean DEFAULT false;
  ALTER TABLE "lessons" ADD COLUMN "gate_reason" varchar;
  ALTER TABLE "lessons" ADD COLUMN "type" "enum_lessons_type";
  ALTER TABLE "lessons" ADD COLUMN "objective_id" integer;
  ALTER TABLE "lessons" ADD COLUMN "states_rule" boolean DEFAULT false;
  ALTER TABLE "lessons" ADD COLUMN "effective_from" timestamp(3) with time zone;
  ALTER TABLE "lessons" ADD COLUMN "verified_on" timestamp(3) with time zone;
  ALTER TABLE "lessons" ADD COLUMN "verified_by_id" integer;
  ALTER TABLE "lessons" ADD COLUMN "yearly_amounts" boolean DEFAULT false;
  ALTER TABLE "lessons" ADD COLUMN "reach" "enum_lessons_reach" DEFAULT 'new';
  ALTER TABLE "lessons" ADD COLUMN "first_published_at" timestamp(3) with time zone;
  ALTER TABLE "lessons" ADD COLUMN "for_everyone_from" timestamp(3) with time zone;
  ALTER TABLE "lessons" ADD COLUMN "tell_learners_from" timestamp(3) with time zone;
  ALTER TABLE "lessons" ADD COLUMN "review_by" timestamp(3) with time zone;
  ALTER TABLE "lessons" ADD COLUMN "law_changed" boolean DEFAULT false;
  ALTER TABLE "lessons_rels" ADD COLUMN "locale" "_locales";
  ALTER TABLE "lessons_rels" ADD COLUMN "legal_sources_id" integer;
  ALTER TABLE "lessons_rels" ADD COLUMN "questions_id" integer;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_needs_expert_review" boolean DEFAULT false;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_gate_reason" varchar;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_type" "enum__lessons_v_version_type";
  ALTER TABLE "_lessons_v" ADD COLUMN "version_objective_id" integer;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_states_rule" boolean DEFAULT false;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_effective_from" timestamp(3) with time zone;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_verified_on" timestamp(3) with time zone;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_verified_by_id" integer;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_yearly_amounts" boolean DEFAULT false;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_reach" "enum__lessons_v_version_reach" DEFAULT 'new';
  ALTER TABLE "_lessons_v" ADD COLUMN "version_first_published_at" timestamp(3) with time zone;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_for_everyone_from" timestamp(3) with time zone;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_tell_learners_from" timestamp(3) with time zone;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_review_by" timestamp(3) with time zone;
  ALTER TABLE "_lessons_v" ADD COLUMN "version_law_changed" boolean DEFAULT false;
  ALTER TABLE "_lessons_v_rels" ADD COLUMN "locale" "_locales";
  ALTER TABLE "_lessons_v_rels" ADD COLUMN "legal_sources_id" integer;
  ALTER TABLE "_lessons_v_rels" ADD COLUMN "questions_id" integer;
  ALTER TABLE "test_attempts" ADD COLUMN "use" "enum_test_attempts_use" DEFAULT 'exam' NOT NULL;
  ALTER TABLE "test_attempts" ADD COLUMN "course_id" integer;
  ALTER TABLE "test_attempts" ADD COLUMN "module_id" integer;
  ALTER TABLE "test_attempts" ADD COLUMN "asked" jsonb;
  ALTER TABLE "test_attempts" ADD COLUMN "asked_from" "enum_test_attempts_asked_from" DEFAULT 'start';
  ALTER TABLE "test_attempts" ADD COLUMN "pass_mark" numeric;
  ALTER TABLE "test_attempts" ADD COLUMN "by_objective" jsonb;
  ALTER TABLE "test_attempts" ADD COLUMN "given" jsonb;
  ALTER TABLE "test_attempts" ADD COLUMN "waits_for_reading" boolean DEFAULT false;
  ALTER TABLE "enrolments" ADD COLUMN "content_as_of" timestamp(3) with time zone;
  ALTER TABLE "enrolments" ADD COLUMN "extra_attempts" numeric DEFAULT 0;
  ALTER TABLE "enrolments" ADD COLUMN "follow_ups_off" boolean DEFAULT false;
  ALTER TABLE "certificates" ADD COLUMN "law_as_of" timestamp(3) with time zone;
  ALTER TABLE "certificates" ADD COLUMN "edition" timestamp(3) with time zone;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "objectives_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "questions_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "cases_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "legal_sources_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "follow_ups_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "course_surveys_id" integer;
  ALTER TABLE "academy_locales" ADD COLUMN "proctoring_arrangement" varchar;
  ALTER TABLE "_academy_v_locales" ADD COLUMN "version_proctoring_arrangement" varchar;
  ALTER TABLE "courses_follow_up_days" ADD CONSTRAINT "courses_follow_up_days_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_pilot" ADD CONSTRAINT "courses_pilot_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_follow_up_days" ADD CONSTRAINT "_courses_v_version_follow_up_days_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_pilot" ADD CONSTRAINT "_courses_v_version_pilot_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_questions" ADD CONSTRAINT "lessons_blocks_lesson_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_commit_options" ADD CONSTRAINT "lessons_blocks_lesson_commit_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons_blocks_lesson_commit"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_commit" ADD CONSTRAINT "lessons_blocks_lesson_commit_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_case" ADD CONSTRAINT "lessons_blocks_lesson_case_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_case" ADD CONSTRAINT "lessons_blocks_lesson_case_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_steps_steps" ADD CONSTRAINT "lessons_blocks_lesson_steps_steps_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_steps_steps" ADD CONSTRAINT "lessons_blocks_lesson_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons_blocks_lesson_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_steps" ADD CONSTRAINT "lessons_blocks_lesson_steps_video_id_lesson_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."lesson_videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_steps" ADD CONSTRAINT "lessons_blocks_lesson_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_branch_branches" ADD CONSTRAINT "lessons_blocks_lesson_branch_branches_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_branch_branches" ADD CONSTRAINT "lessons_blocks_lesson_branch_branches_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons_blocks_lesson_branch"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_branch" ADD CONSTRAINT "lessons_blocks_lesson_branch_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_compare_rows" ADD CONSTRAINT "lessons_blocks_lesson_compare_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons_blocks_lesson_compare"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_compare" ADD CONSTRAINT "lessons_blocks_lesson_compare_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_document" ADD CONSTRAINT "lessons_blocks_lesson_document_file_id_academy_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."academy_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_document" ADD CONSTRAINT "lessons_blocks_lesson_document_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_checklist_items" ADD CONSTRAINT "lessons_blocks_lesson_checklist_items_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_checklist_items" ADD CONSTRAINT "lessons_blocks_lesson_checklist_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons_blocks_lesson_checklist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_checklist" ADD CONSTRAINT "lessons_blocks_lesson_checklist_download_id_academy_files_id_fk" FOREIGN KEY ("download_id") REFERENCES "public"."academy_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_checklist" ADD CONSTRAINT "lessons_blocks_lesson_checklist_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_blocks_lesson_law" ADD CONSTRAINT "lessons_blocks_lesson_law_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_questions" ADD CONSTRAINT "_lessons_v_blocks_lesson_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_commit_options" ADD CONSTRAINT "_lessons_v_blocks_lesson_commit_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v_blocks_lesson_commit"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_commit" ADD CONSTRAINT "_lessons_v_blocks_lesson_commit_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_case" ADD CONSTRAINT "_lessons_v_blocks_lesson_case_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_case" ADD CONSTRAINT "_lessons_v_blocks_lesson_case_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_steps_steps" ADD CONSTRAINT "_lessons_v_blocks_lesson_steps_steps_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_steps_steps" ADD CONSTRAINT "_lessons_v_blocks_lesson_steps_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v_blocks_lesson_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_steps" ADD CONSTRAINT "_lessons_v_blocks_lesson_steps_video_id_lesson_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."lesson_videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_steps" ADD CONSTRAINT "_lessons_v_blocks_lesson_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_branch_branches" ADD CONSTRAINT "_lessons_v_blocks_lesson_branch_branches_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v_blocks_lesson_branch"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_branch_branches" ADD CONSTRAINT "_lessons_v_blocks_lesson_branch_branches_lesson_id__6a4809c3_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_branch" ADD CONSTRAINT "_lessons_v_blocks_lesson_branch_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_compare_rows" ADD CONSTRAINT "_lessons_v_blocks_lesson_compare_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v_blocks_lesson_compare"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_compare" ADD CONSTRAINT "_lessons_v_blocks_lesson_compare_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_document" ADD CONSTRAINT "_lessons_v_blocks_lesson_document_file_id_academy_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."academy_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_document" ADD CONSTRAINT "_lessons_v_blocks_lesson_document_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_checklist_items" ADD CONSTRAINT "_lessons_v_blocks_lesson_checklist_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v_blocks_lesson_checklist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_checklist_items" ADD CONSTRAINT "_lessons_v_blocks_lesson_checklist_items_lesson_id__c1d821c9_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_checklist" ADD CONSTRAINT "_lessons_v_blocks_lesson_checklist_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_checklist" ADD CONSTRAINT "_lessons_v_blocks_lesson_checklist_download_id_acad_5fe882c5_fk" FOREIGN KEY ("download_id") REFERENCES "public"."academy_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_blocks_lesson_law" ADD CONSTRAINT "_lessons_v_blocks_lesson_law_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "objectives" ADD CONSTRAINT "objectives_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "objectives_locales" ADD CONSTRAINT "objectives_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."objectives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_options" ADD CONSTRAINT "questions_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_options_locales" ADD CONSTRAINT "questions_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_accepted" ADD CONSTRAINT "questions_accepted_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_items" ADD CONSTRAINT "questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_items_locales" ADD CONSTRAINT "questions_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_pairs" ADD CONSTRAINT "questions_pairs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions_pairs_locales" ADD CONSTRAINT "questions_pairs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions_pairs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "questions" ADD CONSTRAINT "questions_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "questions" ADD CONSTRAINT "questions_objective_id_objectives_id_fk" FOREIGN KEY ("objective_id") REFERENCES "public"."objectives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "questions" ADD CONSTRAINT "questions_case_id_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "questions" ADD CONSTRAINT "questions_document_id_academy_files_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."academy_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "questions_locales" ADD CONSTRAINT "questions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_options" ADD CONSTRAINT "_questions_v_version_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_options_locales" ADD CONSTRAINT "_questions_v_version_options_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v_version_options"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_accepted" ADD CONSTRAINT "_questions_v_version_accepted_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_items" ADD CONSTRAINT "_questions_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_items_locales" ADD CONSTRAINT "_questions_v_version_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v_version_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_pairs" ADD CONSTRAINT "_questions_v_version_pairs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v_version_pairs_locales" ADD CONSTRAINT "_questions_v_version_pairs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v_version_pairs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_questions_v" ADD CONSTRAINT "_questions_v_parent_id_questions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."questions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_questions_v" ADD CONSTRAINT "_questions_v_version_course_id_courses_id_fk" FOREIGN KEY ("version_course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_questions_v" ADD CONSTRAINT "_questions_v_version_objective_id_objectives_id_fk" FOREIGN KEY ("version_objective_id") REFERENCES "public"."objectives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_questions_v" ADD CONSTRAINT "_questions_v_version_case_id_cases_id_fk" FOREIGN KEY ("version_case_id") REFERENCES "public"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_questions_v" ADD CONSTRAINT "_questions_v_version_document_id_academy_files_id_fk" FOREIGN KEY ("version_document_id") REFERENCES "public"."academy_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_questions_v_locales" ADD CONSTRAINT "_questions_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_questions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cases" ADD CONSTRAINT "cases_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cases" ADD CONSTRAINT "cases_objective_id_objectives_id_fk" FOREIGN KEY ("objective_id") REFERENCES "public"."objectives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cases_locales" ADD CONSTRAINT "cases_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cases_rels" ADD CONSTRAINT "cases_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "cases_rels" ADD CONSTRAINT "cases_rels_academy_files_fk" FOREIGN KEY ("academy_files_id") REFERENCES "public"."academy_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cases_v" ADD CONSTRAINT "_cases_v_parent_id_cases_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."cases"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cases_v" ADD CONSTRAINT "_cases_v_version_course_id_courses_id_fk" FOREIGN KEY ("version_course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cases_v" ADD CONSTRAINT "_cases_v_version_objective_id_objectives_id_fk" FOREIGN KEY ("version_objective_id") REFERENCES "public"."objectives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cases_v_locales" ADD CONSTRAINT "_cases_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cases_v_rels" ADD CONSTRAINT "_cases_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_cases_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cases_v_rels" ADD CONSTRAINT "_cases_v_rels_academy_files_fk" FOREIGN KEY ("academy_files_id") REFERENCES "public"."academy_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "legal_sources" ADD CONSTRAINT "legal_sources_verified_by_id_authors_id_fk" FOREIGN KEY ("verified_by_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "legal_sources_locales" ADD CONSTRAINT "legal_sources_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."legal_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_legal_sources_v" ADD CONSTRAINT "_legal_sources_v_parent_id_legal_sources_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."legal_sources"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_legal_sources_v" ADD CONSTRAINT "_legal_sources_v_version_verified_by_id_authors_id_fk" FOREIGN KEY ("version_verified_by_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_legal_sources_v_locales" ADD CONSTRAINT "_legal_sources_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_legal_sources_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests_rels" ADD CONSTRAINT "tests_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tests_rels" ADD CONSTRAINT "tests_rels_questions_fk" FOREIGN KEY ("questions_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v_rels" ADD CONSTRAINT "_tests_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_tests_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tests_v_rels" ADD CONSTRAINT "_tests_v_rels_questions_fk" FOREIGN KEY ("questions_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "enrolments_rels" ADD CONSTRAINT "enrolments_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."enrolments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "enrolments_rels" ADD CONSTRAINT "enrolments_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "follow_ups" ADD CONSTRAINT "follow_ups_enrolment_id_enrolments_id_fk" FOREIGN KEY ("enrolment_id") REFERENCES "public"."enrolments"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "follow_ups" ADD CONSTRAINT "follow_ups_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "follow_ups" ADD CONSTRAINT "follow_ups_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "follow_ups" ADD CONSTRAINT "follow_ups_attempt_id_test_attempts_id_fk" FOREIGN KEY ("attempt_id") REFERENCES "public"."test_attempts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "course_surveys" ADD CONSTRAINT "course_surveys_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "course_surveys" ADD CONSTRAINT "course_surveys_enrolment_id_enrolments_id_fk" FOREIGN KEY ("enrolment_id") REFERENCES "public"."enrolments"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "courses_follow_up_days_order_idx" ON "courses_follow_up_days" USING btree ("_order");
  CREATE INDEX "courses_follow_up_days_parent_id_idx" ON "courses_follow_up_days" USING btree ("_parent_id");
  CREATE INDEX "courses_pilot_order_idx" ON "courses_pilot" USING btree ("_order");
  CREATE INDEX "courses_pilot_parent_id_idx" ON "courses_pilot" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_follow_up_days_order_idx" ON "_courses_v_version_follow_up_days" USING btree ("_order");
  CREATE INDEX "_courses_v_version_follow_up_days_parent_id_idx" ON "_courses_v_version_follow_up_days" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_pilot_order_idx" ON "_courses_v_version_pilot" USING btree ("_order");
  CREATE INDEX "_courses_v_version_pilot_parent_id_idx" ON "_courses_v_version_pilot" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_questions_order_idx" ON "lessons_blocks_lesson_questions" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_questions_parent_id_idx" ON "lessons_blocks_lesson_questions" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_questions_path_idx" ON "lessons_blocks_lesson_questions" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_questions_locale_idx" ON "lessons_blocks_lesson_questions" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_commit_options_order_idx" ON "lessons_blocks_lesson_commit_options" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_commit_options_parent_id_idx" ON "lessons_blocks_lesson_commit_options" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_commit_options_locale_idx" ON "lessons_blocks_lesson_commit_options" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_commit_order_idx" ON "lessons_blocks_lesson_commit" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_commit_parent_id_idx" ON "lessons_blocks_lesson_commit" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_commit_path_idx" ON "lessons_blocks_lesson_commit" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_commit_locale_idx" ON "lessons_blocks_lesson_commit" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_case_order_idx" ON "lessons_blocks_lesson_case" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_case_parent_id_idx" ON "lessons_blocks_lesson_case" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_case_path_idx" ON "lessons_blocks_lesson_case" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_case_locale_idx" ON "lessons_blocks_lesson_case" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_case_case_idx" ON "lessons_blocks_lesson_case" USING btree ("case_id");
  CREATE INDEX "lessons_blocks_lesson_steps_steps_order_idx" ON "lessons_blocks_lesson_steps_steps" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_steps_steps_parent_id_idx" ON "lessons_blocks_lesson_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_steps_steps_locale_idx" ON "lessons_blocks_lesson_steps_steps" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_steps_steps_image_idx" ON "lessons_blocks_lesson_steps_steps" USING btree ("image_id");
  CREATE INDEX "lessons_blocks_lesson_steps_order_idx" ON "lessons_blocks_lesson_steps" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_steps_parent_id_idx" ON "lessons_blocks_lesson_steps" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_steps_path_idx" ON "lessons_blocks_lesson_steps" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_steps_locale_idx" ON "lessons_blocks_lesson_steps" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_steps_video_idx" ON "lessons_blocks_lesson_steps" USING btree ("video_id");
  CREATE INDEX "lessons_blocks_lesson_branch_branches_order_idx" ON "lessons_blocks_lesson_branch_branches" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_branch_branches_parent_id_idx" ON "lessons_blocks_lesson_branch_branches" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_branch_branches_locale_idx" ON "lessons_blocks_lesson_branch_branches" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_branch_branches_lesson_idx" ON "lessons_blocks_lesson_branch_branches" USING btree ("lesson_id");
  CREATE INDEX "lessons_blocks_lesson_branch_order_idx" ON "lessons_blocks_lesson_branch" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_branch_parent_id_idx" ON "lessons_blocks_lesson_branch" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_branch_path_idx" ON "lessons_blocks_lesson_branch" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_branch_locale_idx" ON "lessons_blocks_lesson_branch" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_compare_rows_order_idx" ON "lessons_blocks_lesson_compare_rows" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_compare_rows_parent_id_idx" ON "lessons_blocks_lesson_compare_rows" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_compare_rows_locale_idx" ON "lessons_blocks_lesson_compare_rows" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_compare_order_idx" ON "lessons_blocks_lesson_compare" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_compare_parent_id_idx" ON "lessons_blocks_lesson_compare" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_compare_path_idx" ON "lessons_blocks_lesson_compare" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_compare_locale_idx" ON "lessons_blocks_lesson_compare" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_document_order_idx" ON "lessons_blocks_lesson_document" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_document_parent_id_idx" ON "lessons_blocks_lesson_document" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_document_path_idx" ON "lessons_blocks_lesson_document" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_document_locale_idx" ON "lessons_blocks_lesson_document" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_document_file_idx" ON "lessons_blocks_lesson_document" USING btree ("file_id");
  CREATE INDEX "lessons_blocks_lesson_checklist_items_order_idx" ON "lessons_blocks_lesson_checklist_items" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_checklist_items_parent_id_idx" ON "lessons_blocks_lesson_checklist_items" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_checklist_items_locale_idx" ON "lessons_blocks_lesson_checklist_items" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_checklist_items_lesson_idx" ON "lessons_blocks_lesson_checklist_items" USING btree ("lesson_id");
  CREATE INDEX "lessons_blocks_lesson_checklist_order_idx" ON "lessons_blocks_lesson_checklist" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_checklist_parent_id_idx" ON "lessons_blocks_lesson_checklist" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_checklist_path_idx" ON "lessons_blocks_lesson_checklist" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_checklist_locale_idx" ON "lessons_blocks_lesson_checklist" USING btree ("_locale");
  CREATE INDEX "lessons_blocks_lesson_checklist_download_idx" ON "lessons_blocks_lesson_checklist" USING btree ("download_id");
  CREATE INDEX "lessons_blocks_lesson_law_order_idx" ON "lessons_blocks_lesson_law" USING btree ("_order");
  CREATE INDEX "lessons_blocks_lesson_law_parent_id_idx" ON "lessons_blocks_lesson_law" USING btree ("_parent_id");
  CREATE INDEX "lessons_blocks_lesson_law_path_idx" ON "lessons_blocks_lesson_law" USING btree ("_path");
  CREATE INDEX "lessons_blocks_lesson_law_locale_idx" ON "lessons_blocks_lesson_law" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_questions_order_idx" ON "_lessons_v_blocks_lesson_questions" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_questions_parent_id_idx" ON "_lessons_v_blocks_lesson_questions" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_questions_path_idx" ON "_lessons_v_blocks_lesson_questions" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_questions_locale_idx" ON "_lessons_v_blocks_lesson_questions" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_options_order_idx" ON "_lessons_v_blocks_lesson_commit_options" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_options_parent_id_idx" ON "_lessons_v_blocks_lesson_commit_options" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_options_locale_idx" ON "_lessons_v_blocks_lesson_commit_options" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_order_idx" ON "_lessons_v_blocks_lesson_commit" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_parent_id_idx" ON "_lessons_v_blocks_lesson_commit" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_path_idx" ON "_lessons_v_blocks_lesson_commit" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_commit_locale_idx" ON "_lessons_v_blocks_lesson_commit" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_case_order_idx" ON "_lessons_v_blocks_lesson_case" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_case_parent_id_idx" ON "_lessons_v_blocks_lesson_case" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_case_path_idx" ON "_lessons_v_blocks_lesson_case" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_case_locale_idx" ON "_lessons_v_blocks_lesson_case" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_case_case_idx" ON "_lessons_v_blocks_lesson_case" USING btree ("case_id");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_steps_order_idx" ON "_lessons_v_blocks_lesson_steps_steps" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_steps_parent_id_idx" ON "_lessons_v_blocks_lesson_steps_steps" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_steps_locale_idx" ON "_lessons_v_blocks_lesson_steps_steps" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_steps_image_idx" ON "_lessons_v_blocks_lesson_steps_steps" USING btree ("image_id");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_order_idx" ON "_lessons_v_blocks_lesson_steps" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_parent_id_idx" ON "_lessons_v_blocks_lesson_steps" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_path_idx" ON "_lessons_v_blocks_lesson_steps" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_locale_idx" ON "_lessons_v_blocks_lesson_steps" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_steps_video_idx" ON "_lessons_v_blocks_lesson_steps" USING btree ("video_id");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_branches_order_idx" ON "_lessons_v_blocks_lesson_branch_branches" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_branches_parent_id_idx" ON "_lessons_v_blocks_lesson_branch_branches" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_branches_locale_idx" ON "_lessons_v_blocks_lesson_branch_branches" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_branches_lesson_idx" ON "_lessons_v_blocks_lesson_branch_branches" USING btree ("lesson_id");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_order_idx" ON "_lessons_v_blocks_lesson_branch" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_parent_id_idx" ON "_lessons_v_blocks_lesson_branch" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_path_idx" ON "_lessons_v_blocks_lesson_branch" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_branch_locale_idx" ON "_lessons_v_blocks_lesson_branch" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_rows_order_idx" ON "_lessons_v_blocks_lesson_compare_rows" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_rows_parent_id_idx" ON "_lessons_v_blocks_lesson_compare_rows" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_rows_locale_idx" ON "_lessons_v_blocks_lesson_compare_rows" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_order_idx" ON "_lessons_v_blocks_lesson_compare" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_parent_id_idx" ON "_lessons_v_blocks_lesson_compare" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_path_idx" ON "_lessons_v_blocks_lesson_compare" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_compare_locale_idx" ON "_lessons_v_blocks_lesson_compare" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_document_order_idx" ON "_lessons_v_blocks_lesson_document" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_document_parent_id_idx" ON "_lessons_v_blocks_lesson_document" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_document_path_idx" ON "_lessons_v_blocks_lesson_document" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_document_locale_idx" ON "_lessons_v_blocks_lesson_document" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_document_file_idx" ON "_lessons_v_blocks_lesson_document" USING btree ("file_id");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_items_order_idx" ON "_lessons_v_blocks_lesson_checklist_items" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_items_parent_id_idx" ON "_lessons_v_blocks_lesson_checklist_items" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_items_locale_idx" ON "_lessons_v_blocks_lesson_checklist_items" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_items_lesson_idx" ON "_lessons_v_blocks_lesson_checklist_items" USING btree ("lesson_id");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_order_idx" ON "_lessons_v_blocks_lesson_checklist" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_parent_id_idx" ON "_lessons_v_blocks_lesson_checklist" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_path_idx" ON "_lessons_v_blocks_lesson_checklist" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_locale_idx" ON "_lessons_v_blocks_lesson_checklist" USING btree ("_locale");
  CREATE INDEX "_lessons_v_blocks_lesson_checklist_download_idx" ON "_lessons_v_blocks_lesson_checklist" USING btree ("download_id");
  CREATE INDEX "_lessons_v_blocks_lesson_law_order_idx" ON "_lessons_v_blocks_lesson_law" USING btree ("_order");
  CREATE INDEX "_lessons_v_blocks_lesson_law_parent_id_idx" ON "_lessons_v_blocks_lesson_law" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_blocks_lesson_law_path_idx" ON "_lessons_v_blocks_lesson_law" USING btree ("_path");
  CREATE INDEX "_lessons_v_blocks_lesson_law_locale_idx" ON "_lessons_v_blocks_lesson_law" USING btree ("_locale");
  CREATE INDEX "objectives__order_idx" ON "objectives" USING btree ("_order");
  CREATE INDEX "objectives_course_idx" ON "objectives" USING btree ("course_id");
  CREATE INDEX "objectives_updated_at_idx" ON "objectives" USING btree ("updated_at");
  CREATE INDEX "objectives_created_at_idx" ON "objectives" USING btree ("created_at");
  CREATE UNIQUE INDEX "objectives_locales_locale_parent_id_unique" ON "objectives_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "objectives_locales_parent_id_idx" ON "objectives_locales" USING btree ("_parent_id");
  CREATE INDEX "questions_options_order_idx" ON "questions_options" USING btree ("_order");
  CREATE INDEX "questions_options_parent_id_idx" ON "questions_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "questions_options_locales_locale_parent_id_unique" ON "questions_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "questions_options_locales_parent_id_idx" ON "questions_options_locales" USING btree ("_parent_id");
  CREATE INDEX "questions_accepted_order_idx" ON "questions_accepted" USING btree ("_order");
  CREATE INDEX "questions_accepted_parent_id_idx" ON "questions_accepted" USING btree ("_parent_id");
  CREATE INDEX "questions_items_order_idx" ON "questions_items" USING btree ("_order");
  CREATE INDEX "questions_items_parent_id_idx" ON "questions_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "questions_items_locales_locale_parent_id_unique" ON "questions_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "questions_items_locales_parent_id_idx" ON "questions_items_locales" USING btree ("_parent_id");
  CREATE INDEX "questions_pairs_order_idx" ON "questions_pairs" USING btree ("_order");
  CREATE INDEX "questions_pairs_parent_id_idx" ON "questions_pairs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "questions_pairs_locales_locale_parent_id_unique" ON "questions_pairs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "questions_pairs_locales_parent_id_idx" ON "questions_pairs_locales" USING btree ("_parent_id");
  CREATE INDEX "questions__order_idx" ON "questions" USING btree ("_order");
  CREATE INDEX "questions_course_idx" ON "questions" USING btree ("course_id");
  CREATE INDEX "questions_objective_idx" ON "questions" USING btree ("objective_id");
  CREATE INDEX "questions_use_idx" ON "questions" USING btree ("use");
  CREATE INDEX "questions_case_idx" ON "questions" USING btree ("case_id");
  CREATE INDEX "questions_document_idx" ON "questions" USING btree ("document_id");
  CREATE INDEX "questions_updated_at_idx" ON "questions" USING btree ("updated_at");
  CREATE INDEX "questions_created_at_idx" ON "questions" USING btree ("created_at");
  CREATE INDEX "questions__status_idx" ON "questions" USING btree ("_status");
  CREATE UNIQUE INDEX "questions_locales_locale_parent_id_unique" ON "questions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "questions_locales_parent_id_idx" ON "questions_locales" USING btree ("_parent_id");
  CREATE INDEX "_questions_v_version_options_order_idx" ON "_questions_v_version_options" USING btree ("_order");
  CREATE INDEX "_questions_v_version_options_parent_id_idx" ON "_questions_v_version_options" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_questions_v_version_options_locales_locale_parent_id_unique" ON "_questions_v_version_options_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_questions_v_version_options_locales_parent_id_idx" ON "_questions_v_version_options_locales" USING btree ("_parent_id");
  CREATE INDEX "_questions_v_version_accepted_order_idx" ON "_questions_v_version_accepted" USING btree ("_order");
  CREATE INDEX "_questions_v_version_accepted_parent_id_idx" ON "_questions_v_version_accepted" USING btree ("_parent_id");
  CREATE INDEX "_questions_v_version_items_order_idx" ON "_questions_v_version_items" USING btree ("_order");
  CREATE INDEX "_questions_v_version_items_parent_id_idx" ON "_questions_v_version_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_questions_v_version_items_locales_locale_parent_id_unique" ON "_questions_v_version_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_questions_v_version_items_locales_parent_id_idx" ON "_questions_v_version_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_questions_v_version_pairs_order_idx" ON "_questions_v_version_pairs" USING btree ("_order");
  CREATE INDEX "_questions_v_version_pairs_parent_id_idx" ON "_questions_v_version_pairs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_questions_v_version_pairs_locales_locale_parent_id_unique" ON "_questions_v_version_pairs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_questions_v_version_pairs_locales_parent_id_idx" ON "_questions_v_version_pairs_locales" USING btree ("_parent_id");
  CREATE INDEX "_questions_v_parent_idx" ON "_questions_v" USING btree ("parent_id");
  CREATE INDEX "_questions_v_version_version__order_idx" ON "_questions_v" USING btree ("version__order");
  CREATE INDEX "_questions_v_version_version_course_idx" ON "_questions_v" USING btree ("version_course_id");
  CREATE INDEX "_questions_v_version_version_objective_idx" ON "_questions_v" USING btree ("version_objective_id");
  CREATE INDEX "_questions_v_version_version_use_idx" ON "_questions_v" USING btree ("version_use");
  CREATE INDEX "_questions_v_version_version_case_idx" ON "_questions_v" USING btree ("version_case_id");
  CREATE INDEX "_questions_v_version_version_document_idx" ON "_questions_v" USING btree ("version_document_id");
  CREATE INDEX "_questions_v_version_version_updated_at_idx" ON "_questions_v" USING btree ("version_updated_at");
  CREATE INDEX "_questions_v_version_version_created_at_idx" ON "_questions_v" USING btree ("version_created_at");
  CREATE INDEX "_questions_v_version_version__status_idx" ON "_questions_v" USING btree ("version__status");
  CREATE INDEX "_questions_v_created_at_idx" ON "_questions_v" USING btree ("created_at");
  CREATE INDEX "_questions_v_updated_at_idx" ON "_questions_v" USING btree ("updated_at");
  CREATE INDEX "_questions_v_snapshot_idx" ON "_questions_v" USING btree ("snapshot");
  CREATE INDEX "_questions_v_published_locale_idx" ON "_questions_v" USING btree ("published_locale");
  CREATE INDEX "_questions_v_latest_idx" ON "_questions_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_questions_v_locales_locale_parent_id_unique" ON "_questions_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_questions_v_locales_parent_id_idx" ON "_questions_v_locales" USING btree ("_parent_id");
  CREATE INDEX "cases_course_idx" ON "cases" USING btree ("course_id");
  CREATE INDEX "cases_objective_idx" ON "cases" USING btree ("objective_id");
  CREATE INDEX "cases_updated_at_idx" ON "cases" USING btree ("updated_at");
  CREATE INDEX "cases_created_at_idx" ON "cases" USING btree ("created_at");
  CREATE INDEX "cases__status_idx" ON "cases" USING btree ("_status");
  CREATE UNIQUE INDEX "cases_locales_locale_parent_id_unique" ON "cases_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "cases_locales_parent_id_idx" ON "cases_locales" USING btree ("_parent_id");
  CREATE INDEX "cases_rels_order_idx" ON "cases_rels" USING btree ("order");
  CREATE INDEX "cases_rels_parent_idx" ON "cases_rels" USING btree ("parent_id");
  CREATE INDEX "cases_rels_path_idx" ON "cases_rels" USING btree ("path");
  CREATE INDEX "cases_rels_academy_files_id_idx" ON "cases_rels" USING btree ("academy_files_id");
  CREATE INDEX "_cases_v_parent_idx" ON "_cases_v" USING btree ("parent_id");
  CREATE INDEX "_cases_v_version_version_course_idx" ON "_cases_v" USING btree ("version_course_id");
  CREATE INDEX "_cases_v_version_version_objective_idx" ON "_cases_v" USING btree ("version_objective_id");
  CREATE INDEX "_cases_v_version_version_updated_at_idx" ON "_cases_v" USING btree ("version_updated_at");
  CREATE INDEX "_cases_v_version_version_created_at_idx" ON "_cases_v" USING btree ("version_created_at");
  CREATE INDEX "_cases_v_version_version__status_idx" ON "_cases_v" USING btree ("version__status");
  CREATE INDEX "_cases_v_created_at_idx" ON "_cases_v" USING btree ("created_at");
  CREATE INDEX "_cases_v_updated_at_idx" ON "_cases_v" USING btree ("updated_at");
  CREATE INDEX "_cases_v_snapshot_idx" ON "_cases_v" USING btree ("snapshot");
  CREATE INDEX "_cases_v_published_locale_idx" ON "_cases_v" USING btree ("published_locale");
  CREATE INDEX "_cases_v_latest_idx" ON "_cases_v" USING btree ("latest");
  CREATE UNIQUE INDEX "_cases_v_locales_locale_parent_id_unique" ON "_cases_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_cases_v_locales_parent_id_idx" ON "_cases_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_cases_v_rels_order_idx" ON "_cases_v_rels" USING btree ("order");
  CREATE INDEX "_cases_v_rels_parent_idx" ON "_cases_v_rels" USING btree ("parent_id");
  CREATE INDEX "_cases_v_rels_path_idx" ON "_cases_v_rels" USING btree ("path");
  CREATE INDEX "_cases_v_rels_academy_files_id_idx" ON "_cases_v_rels" USING btree ("academy_files_id");
  CREATE INDEX "legal_sources_verified_by_idx" ON "legal_sources" USING btree ("verified_by_id");
  CREATE INDEX "legal_sources_review_by_idx" ON "legal_sources" USING btree ("review_by");
  CREATE INDEX "legal_sources_updated_at_idx" ON "legal_sources" USING btree ("updated_at");
  CREATE INDEX "legal_sources_created_at_idx" ON "legal_sources" USING btree ("created_at");
  CREATE UNIQUE INDEX "legal_sources_locales_locale_parent_id_unique" ON "legal_sources_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "legal_sources_locales_parent_id_idx" ON "legal_sources_locales" USING btree ("_parent_id");
  CREATE INDEX "_legal_sources_v_parent_idx" ON "_legal_sources_v" USING btree ("parent_id");
  CREATE INDEX "_legal_sources_v_version_version_verified_by_idx" ON "_legal_sources_v" USING btree ("version_verified_by_id");
  CREATE INDEX "_legal_sources_v_version_version_review_by_idx" ON "_legal_sources_v" USING btree ("version_review_by");
  CREATE INDEX "_legal_sources_v_version_version_updated_at_idx" ON "_legal_sources_v" USING btree ("version_updated_at");
  CREATE INDEX "_legal_sources_v_version_version_created_at_idx" ON "_legal_sources_v" USING btree ("version_created_at");
  CREATE INDEX "_legal_sources_v_created_at_idx" ON "_legal_sources_v" USING btree ("created_at");
  CREATE INDEX "_legal_sources_v_updated_at_idx" ON "_legal_sources_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_legal_sources_v_locales_locale_parent_id_unique" ON "_legal_sources_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_legal_sources_v_locales_parent_id_idx" ON "_legal_sources_v_locales" USING btree ("_parent_id");
  CREATE INDEX "tests_rels_order_idx" ON "tests_rels" USING btree ("order");
  CREATE INDEX "tests_rels_parent_idx" ON "tests_rels" USING btree ("parent_id");
  CREATE INDEX "tests_rels_path_idx" ON "tests_rels" USING btree ("path");
  CREATE INDEX "tests_rels_questions_id_idx" ON "tests_rels" USING btree ("questions_id");
  CREATE INDEX "_tests_v_rels_order_idx" ON "_tests_v_rels" USING btree ("order");
  CREATE INDEX "_tests_v_rels_parent_idx" ON "_tests_v_rels" USING btree ("parent_id");
  CREATE INDEX "_tests_v_rels_path_idx" ON "_tests_v_rels" USING btree ("path");
  CREATE INDEX "_tests_v_rels_questions_id_idx" ON "_tests_v_rels" USING btree ("questions_id");
  CREATE INDEX "enrolments_rels_order_idx" ON "enrolments_rels" USING btree ("order");
  CREATE INDEX "enrolments_rels_parent_idx" ON "enrolments_rels" USING btree ("parent_id");
  CREATE INDEX "enrolments_rels_path_idx" ON "enrolments_rels" USING btree ("path");
  CREATE INDEX "enrolments_rels_lessons_id_idx" ON "enrolments_rels" USING btree ("lessons_id");
  CREATE INDEX "follow_ups_enrolment_idx" ON "follow_ups" USING btree ("enrolment_id");
  CREATE INDEX "follow_ups_course_idx" ON "follow_ups" USING btree ("course_id");
  CREATE INDEX "follow_ups_user_idx" ON "follow_ups" USING btree ("user_id");
  CREATE INDEX "follow_ups_due_on_idx" ON "follow_ups" USING btree ("due_on");
  CREATE INDEX "follow_ups_token_idx" ON "follow_ups" USING btree ("token");
  CREATE INDEX "follow_ups_attempt_idx" ON "follow_ups" USING btree ("attempt_id");
  CREATE INDEX "follow_ups_updated_at_idx" ON "follow_ups" USING btree ("updated_at");
  CREATE INDEX "follow_ups_created_at_idx" ON "follow_ups" USING btree ("created_at");
  CREATE UNIQUE INDEX "enrolment_day_idx" ON "follow_ups" USING btree ("enrolment_id","day");
  CREATE INDEX "course_surveys_course_idx" ON "course_surveys" USING btree ("course_id");
  CREATE INDEX "course_surveys_enrolment_idx" ON "course_surveys" USING btree ("enrolment_id");
  CREATE INDEX "course_surveys_updated_at_idx" ON "course_surveys" USING btree ("updated_at");
  CREATE INDEX "course_surveys_created_at_idx" ON "course_surveys" USING btree ("created_at");
  ALTER TABLE "courses" ADD CONSTRAINT "courses_responsible_id_authors_id_fk" FOREIGN KEY ("responsible_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_responsible_id_authors_id_fk" FOREIGN KEY ("version_responsible_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_objective_id_objectives_id_fk" FOREIGN KEY ("objective_id") REFERENCES "public"."objectives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_verified_by_id_authors_id_fk" FOREIGN KEY ("verified_by_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_legal_sources_fk" FOREIGN KEY ("legal_sources_id") REFERENCES "public"."legal_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_questions_fk" FOREIGN KEY ("questions_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_objective_id_objectives_id_fk" FOREIGN KEY ("version_objective_id") REFERENCES "public"."objectives"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_verified_by_id_authors_id_fk" FOREIGN KEY ("version_verified_by_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_legal_sources_fk" FOREIGN KEY ("legal_sources_id") REFERENCES "public"."legal_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_questions_fk" FOREIGN KEY ("questions_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "test_attempts" ADD CONSTRAINT "test_attempts_module_id_course_modules_id_fk" FOREIGN KEY ("module_id") REFERENCES "public"."course_modules"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_objectives_fk" FOREIGN KEY ("objectives_id") REFERENCES "public"."objectives"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_questions_fk" FOREIGN KEY ("questions_id") REFERENCES "public"."questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_cases_fk" FOREIGN KEY ("cases_id") REFERENCES "public"."cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_legal_sources_fk" FOREIGN KEY ("legal_sources_id") REFERENCES "public"."legal_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_follow_ups_fk" FOREIGN KEY ("follow_ups_id") REFERENCES "public"."follow_ups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_course_surveys_fk" FOREIGN KEY ("course_surveys_id") REFERENCES "public"."course_surveys"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "courses_responsible_idx" ON "courses" USING btree ("responsible_id");
  CREATE INDEX "courses_review_by_idx" ON "courses" USING btree ("review_by");
  CREATE INDEX "_courses_v_version_version_responsible_idx" ON "_courses_v" USING btree ("version_responsible_id");
  CREATE INDEX "_courses_v_version_version_review_by_idx" ON "_courses_v" USING btree ("version_review_by");
  CREATE INDEX "lessons_objective_idx" ON "lessons" USING btree ("objective_id");
  CREATE INDEX "lessons_verified_by_idx" ON "lessons" USING btree ("verified_by_id");
  CREATE INDEX "lessons_review_by_idx" ON "lessons" USING btree ("review_by");
  CREATE INDEX "lessons_rels_locale_idx" ON "lessons_rels" USING btree ("locale");
  CREATE INDEX "lessons_rels_legal_sources_id_idx" ON "lessons_rels" USING btree ("legal_sources_id","locale");
  CREATE INDEX "lessons_rels_questions_id_idx" ON "lessons_rels" USING btree ("questions_id","locale");
  CREATE INDEX "_lessons_v_version_version_objective_idx" ON "_lessons_v" USING btree ("version_objective_id");
  CREATE INDEX "_lessons_v_version_version_verified_by_idx" ON "_lessons_v" USING btree ("version_verified_by_id");
  CREATE INDEX "_lessons_v_version_version_review_by_idx" ON "_lessons_v" USING btree ("version_review_by");
  CREATE INDEX "_lessons_v_rels_locale_idx" ON "_lessons_v_rels" USING btree ("locale");
  CREATE INDEX "_lessons_v_rels_legal_sources_id_idx" ON "_lessons_v_rels" USING btree ("legal_sources_id","locale");
  CREATE INDEX "_lessons_v_rels_questions_id_idx" ON "_lessons_v_rels" USING btree ("questions_id","locale");
  CREATE INDEX "test_attempts_use_idx" ON "test_attempts" USING btree ("use");
  CREATE INDEX "test_attempts_course_idx" ON "test_attempts" USING btree ("course_id");
  CREATE INDEX "test_attempts_module_idx" ON "test_attempts" USING btree ("module_id");
  CREATE INDEX "test_attempts_waits_for_reading_idx" ON "test_attempts" USING btree ("waits_for_reading");
  CREATE INDEX "payload_locked_documents_rels_objectives_id_idx" ON "payload_locked_documents_rels" USING btree ("objectives_id");
  CREATE INDEX "payload_locked_documents_rels_questions_id_idx" ON "payload_locked_documents_rels" USING btree ("questions_id");
  CREATE INDEX "payload_locked_documents_rels_cases_id_idx" ON "payload_locked_documents_rels" USING btree ("cases_id");
  CREATE INDEX "payload_locked_documents_rels_legal_sources_id_idx" ON "payload_locked_documents_rels" USING btree ("legal_sources_id");
  CREATE INDEX "payload_locked_documents_rels_follow_ups_id_idx" ON "payload_locked_documents_rels" USING btree ("follow_ups_id");
  CREATE INDEX "payload_locked_documents_rels_course_surveys_id_idx" ON "payload_locked_documents_rels" USING btree ("course_surveys_id");
  CREATE INDEX "lessons_rels_posts_id_idx" ON "lessons_rels" USING btree ("posts_id","locale");
  CREATE INDEX "lessons_rels_knowledge_base_id_idx" ON "lessons_rels" USING btree ("knowledge_base_id","locale");
  CREATE INDEX "lessons_rels_case_studies_id_idx" ON "lessons_rels" USING btree ("case_studies_id","locale");
  CREATE INDEX "lessons_rels_glossary_id_idx" ON "lessons_rels" USING btree ("glossary_id","locale");
  CREATE INDEX "lessons_rels_calculators_id_idx" ON "lessons_rels" USING btree ("calculators_id","locale");
  CREATE INDEX "lessons_rels_documents_id_idx" ON "lessons_rels" USING btree ("documents_id","locale");
  CREATE INDEX "lessons_rels_code_lists_id_idx" ON "lessons_rels" USING btree ("code_lists_id","locale");
  CREATE INDEX "lessons_rels_courses_id_idx" ON "lessons_rels" USING btree ("courses_id","locale");
  CREATE INDEX "lessons_rels_lessons_id_idx" ON "lessons_rels" USING btree ("lessons_id","locale");
  CREATE INDEX "lessons_rels_industries_id_idx" ON "lessons_rels" USING btree ("industries_id","locale");
  CREATE INDEX "lessons_rels_services_id_idx" ON "lessons_rels" USING btree ("services_id","locale");
  CREATE INDEX "lessons_rels_programs_id_idx" ON "lessons_rels" USING btree ("programs_id","locale");
  CREATE INDEX "lessons_rels_pages_id_idx" ON "lessons_rels" USING btree ("pages_id","locale");
  CREATE INDEX "_lessons_v_rels_posts_id_idx" ON "_lessons_v_rels" USING btree ("posts_id","locale");
  CREATE INDEX "_lessons_v_rels_knowledge_base_id_idx" ON "_lessons_v_rels" USING btree ("knowledge_base_id","locale");
  CREATE INDEX "_lessons_v_rels_case_studies_id_idx" ON "_lessons_v_rels" USING btree ("case_studies_id","locale");
  CREATE INDEX "_lessons_v_rels_glossary_id_idx" ON "_lessons_v_rels" USING btree ("glossary_id","locale");
  CREATE INDEX "_lessons_v_rels_calculators_id_idx" ON "_lessons_v_rels" USING btree ("calculators_id","locale");
  CREATE INDEX "_lessons_v_rels_documents_id_idx" ON "_lessons_v_rels" USING btree ("documents_id","locale");
  CREATE INDEX "_lessons_v_rels_code_lists_id_idx" ON "_lessons_v_rels" USING btree ("code_lists_id","locale");
  CREATE INDEX "_lessons_v_rels_courses_id_idx" ON "_lessons_v_rels" USING btree ("courses_id","locale");
  CREATE INDEX "_lessons_v_rels_lessons_id_idx" ON "_lessons_v_rels" USING btree ("lessons_id","locale");
  CREATE INDEX "_lessons_v_rels_industries_id_idx" ON "_lessons_v_rels" USING btree ("industries_id","locale");
  CREATE INDEX "_lessons_v_rels_services_id_idx" ON "_lessons_v_rels" USING btree ("services_id","locale");
  CREATE INDEX "_lessons_v_rels_programs_id_idx" ON "_lessons_v_rels" USING btree ("programs_id","locale");
  CREATE INDEX "_lessons_v_rels_pages_id_idx" ON "_lessons_v_rels" USING btree ("pages_id","locale");`)
  // Whoever is in a training keeps the text it has today: what it was when
  // they started is not always kept, and today's is what they have been
  // reading. Every published lesson was there before anybody started.
  await db.execute(sql`
    UPDATE "enrolments" SET "content_as_of" = now() WHERE "content_as_of" IS NULL;
    UPDATE "lessons" SET "first_published_at" = "created_at"
      WHERE "first_published_at" IS NULL AND "_status" = 'published';
    UPDATE "courses_locales" SET "corrections_note" = NULL WHERE "_locale" <> 'sr';
    UPDATE "_courses_v_locales" SET "version_corrections_note" = NULL WHERE "_locale" <> 'sr';
    INSERT INTO "courses_follow_up_days" ("_order", "_parent_id", "id", "day")
      SELECT d.at, c."id", gen_random_uuid()::text, d.day FROM "courses" c
      CROSS JOIN (VALUES (1, 2), (2, 7), (3, 30)) AS d(at, day);
    INSERT INTO "_courses_v_version_follow_up_days" ("_order", "_parent_id", "day")
      SELECT d.at, v."id", d.day FROM "_courses_v" v
      CROSS JOIN (VALUES (1, 2), (2, 7), (3, 30)) AS d(at, day);`)
  atTheEnd('round-thirteen-academy', academyByTheMethod)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "courses_follow_up_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_pilot" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_follow_up_days" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_pilot" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_commit_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_commit" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_case" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_steps_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_branch_branches" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_branch" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_compare_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_compare" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_document" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_checklist_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_checklist" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_blocks_lesson_law" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_commit_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_commit" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_case" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_steps_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_branch_branches" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_branch" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_compare_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_compare" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_document" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_checklist_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_checklist" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_blocks_lesson_law" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "objectives" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "objectives_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_accepted" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_pairs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_pairs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "questions_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_options" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_options_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_accepted" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_pairs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_version_pairs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_questions_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cases_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "cases_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cases_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cases_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_cases_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "legal_sources" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "legal_sources_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_legal_sources_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_legal_sources_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "tests_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_tests_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "enrolments_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "follow_ups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "course_surveys" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "courses_follow_up_days" CASCADE;
  DROP TABLE "courses_pilot" CASCADE;
  DROP TABLE "_courses_v_version_follow_up_days" CASCADE;
  DROP TABLE "_courses_v_version_pilot" CASCADE;
  DROP TABLE "lessons_blocks_lesson_questions" CASCADE;
  DROP TABLE "lessons_blocks_lesson_commit_options" CASCADE;
  DROP TABLE "lessons_blocks_lesson_commit" CASCADE;
  DROP TABLE "lessons_blocks_lesson_case" CASCADE;
  DROP TABLE "lessons_blocks_lesson_steps_steps" CASCADE;
  DROP TABLE "lessons_blocks_lesson_steps" CASCADE;
  DROP TABLE "lessons_blocks_lesson_branch_branches" CASCADE;
  DROP TABLE "lessons_blocks_lesson_branch" CASCADE;
  DROP TABLE "lessons_blocks_lesson_compare_rows" CASCADE;
  DROP TABLE "lessons_blocks_lesson_compare" CASCADE;
  DROP TABLE "lessons_blocks_lesson_document" CASCADE;
  DROP TABLE "lessons_blocks_lesson_checklist_items" CASCADE;
  DROP TABLE "lessons_blocks_lesson_checklist" CASCADE;
  DROP TABLE "lessons_blocks_lesson_law" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_questions" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_commit_options" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_commit" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_case" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_steps_steps" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_steps" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_branch_branches" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_branch" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_compare_rows" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_compare" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_document" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_checklist_items" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_checklist" CASCADE;
  DROP TABLE "_lessons_v_blocks_lesson_law" CASCADE;
  DROP TABLE "objectives" CASCADE;
  DROP TABLE "objectives_locales" CASCADE;
  DROP TABLE "questions_options" CASCADE;
  DROP TABLE "questions_options_locales" CASCADE;
  DROP TABLE "questions_accepted" CASCADE;
  DROP TABLE "questions_items" CASCADE;
  DROP TABLE "questions_items_locales" CASCADE;
  DROP TABLE "questions_pairs" CASCADE;
  DROP TABLE "questions_pairs_locales" CASCADE;
  DROP TABLE "questions" CASCADE;
  DROP TABLE "questions_locales" CASCADE;
  DROP TABLE "_questions_v_version_options" CASCADE;
  DROP TABLE "_questions_v_version_options_locales" CASCADE;
  DROP TABLE "_questions_v_version_accepted" CASCADE;
  DROP TABLE "_questions_v_version_items" CASCADE;
  DROP TABLE "_questions_v_version_items_locales" CASCADE;
  DROP TABLE "_questions_v_version_pairs" CASCADE;
  DROP TABLE "_questions_v_version_pairs_locales" CASCADE;
  DROP TABLE "_questions_v" CASCADE;
  DROP TABLE "_questions_v_locales" CASCADE;
  DROP TABLE "cases" CASCADE;
  DROP TABLE "cases_locales" CASCADE;
  DROP TABLE "cases_rels" CASCADE;
  DROP TABLE "_cases_v" CASCADE;
  DROP TABLE "_cases_v_locales" CASCADE;
  DROP TABLE "_cases_v_rels" CASCADE;
  DROP TABLE "legal_sources" CASCADE;
  DROP TABLE "legal_sources_locales" CASCADE;
  DROP TABLE "_legal_sources_v" CASCADE;
  DROP TABLE "_legal_sources_v_locales" CASCADE;
  DROP TABLE "tests_rels" CASCADE;
  DROP TABLE "_tests_v_rels" CASCADE;
  DROP TABLE "enrolments_rels" CASCADE;
  DROP TABLE "follow_ups" CASCADE;
  DROP TABLE "course_surveys" CASCADE;
  ALTER TABLE "courses" DROP CONSTRAINT "courses_responsible_id_authors_id_fk";
  
  ALTER TABLE "_courses_v" DROP CONSTRAINT "_courses_v_version_responsible_id_authors_id_fk";
  
  ALTER TABLE "lessons" DROP CONSTRAINT "lessons_objective_id_objectives_id_fk";
  
  ALTER TABLE "lessons" DROP CONSTRAINT "lessons_verified_by_id_authors_id_fk";
  
  ALTER TABLE "lessons_rels" DROP CONSTRAINT "lessons_rels_legal_sources_fk";
  
  ALTER TABLE "lessons_rels" DROP CONSTRAINT "lessons_rels_questions_fk";
  
  ALTER TABLE "_lessons_v" DROP CONSTRAINT "_lessons_v_version_objective_id_objectives_id_fk";
  
  ALTER TABLE "_lessons_v" DROP CONSTRAINT "_lessons_v_version_verified_by_id_authors_id_fk";
  
  ALTER TABLE "_lessons_v_rels" DROP CONSTRAINT "_lessons_v_rels_legal_sources_fk";
  
  ALTER TABLE "_lessons_v_rels" DROP CONSTRAINT "_lessons_v_rels_questions_fk";
  
  ALTER TABLE "test_attempts" DROP CONSTRAINT "test_attempts_course_id_courses_id_fk";
  
  ALTER TABLE "test_attempts" DROP CONSTRAINT "test_attempts_module_id_course_modules_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_objectives_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_questions_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_cases_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_legal_sources_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_follow_ups_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_course_surveys_fk";
  
  ALTER TABLE "lessons_blocks_lesson_note" ALTER COLUMN "tone" SET DATA TYPE text;
  ALTER TABLE "lessons_blocks_lesson_note" ALTER COLUMN "tone" SET DEFAULT 'info'::text;
  DROP TYPE "public"."enum_lessons_blocks_lesson_note_tone";
  CREATE TYPE "public"."enum_lessons_blocks_lesson_note_tone" AS ENUM('info', 'warning', 'example');
  ALTER TABLE "lessons_blocks_lesson_note" ALTER COLUMN "tone" SET DEFAULT 'info'::"public"."enum_lessons_blocks_lesson_note_tone";
  ALTER TABLE "lessons_blocks_lesson_note" ALTER COLUMN "tone" SET DATA TYPE "public"."enum_lessons_blocks_lesson_note_tone" USING "tone"::"public"."enum_lessons_blocks_lesson_note_tone";
  ALTER TABLE "_lessons_v_blocks_lesson_note" ALTER COLUMN "tone" SET DATA TYPE text;
  ALTER TABLE "_lessons_v_blocks_lesson_note" ALTER COLUMN "tone" SET DEFAULT 'info'::text;
  DROP TYPE "public"."enum__lessons_v_blocks_lesson_note_tone";
  CREATE TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" AS ENUM('info', 'warning', 'example');
  ALTER TABLE "_lessons_v_blocks_lesson_note" ALTER COLUMN "tone" SET DEFAULT 'info'::"public"."enum__lessons_v_blocks_lesson_note_tone";
  ALTER TABLE "_lessons_v_blocks_lesson_note" ALTER COLUMN "tone" SET DATA TYPE "public"."enum__lessons_v_blocks_lesson_note_tone" USING "tone"::"public"."enum__lessons_v_blocks_lesson_note_tone";
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'purchases', 'reminders', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs_log" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_log_task_slug" USING "task_slug"::"public"."enum_payload_jobs_log_task_slug";
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE text;
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register', 'proctor-cleanup', 'exam-sweep', 'final-invoices', 'pending-invoices', 'search-retention', 'inquiry-retention', 'program-waitlist', 'purchases', 'reminders', 'video-encode', 'index-now', 'schedulePublish');
  ALTER TABLE "payload_jobs" ALTER COLUMN "task_slug" SET DATA TYPE "public"."enum_payload_jobs_task_slug" USING "task_slug"::"public"."enum_payload_jobs_task_slug";
  DROP INDEX "courses_responsible_idx";
  DROP INDEX "courses_review_by_idx";
  DROP INDEX "_courses_v_version_version_responsible_idx";
  DROP INDEX "_courses_v_version_version_review_by_idx";
  DROP INDEX "lessons_objective_idx";
  DROP INDEX "lessons_verified_by_idx";
  DROP INDEX "lessons_review_by_idx";
  DROP INDEX "lessons_rels_locale_idx";
  DROP INDEX "lessons_rels_legal_sources_id_idx";
  DROP INDEX "lessons_rels_questions_id_idx";
  DROP INDEX "_lessons_v_version_version_objective_idx";
  DROP INDEX "_lessons_v_version_version_verified_by_idx";
  DROP INDEX "_lessons_v_version_version_review_by_idx";
  DROP INDEX "_lessons_v_rels_locale_idx";
  DROP INDEX "_lessons_v_rels_legal_sources_id_idx";
  DROP INDEX "_lessons_v_rels_questions_id_idx";
  DROP INDEX "test_attempts_use_idx";
  DROP INDEX "test_attempts_course_idx";
  DROP INDEX "test_attempts_module_idx";
  DROP INDEX "test_attempts_waits_for_reading_idx";
  DROP INDEX "payload_locked_documents_rels_objectives_id_idx";
  DROP INDEX "payload_locked_documents_rels_questions_id_idx";
  DROP INDEX "payload_locked_documents_rels_cases_id_idx";
  DROP INDEX "payload_locked_documents_rels_legal_sources_id_idx";
  DROP INDEX "payload_locked_documents_rels_follow_ups_id_idx";
  DROP INDEX "payload_locked_documents_rels_course_surveys_id_idx";
  DROP INDEX "lessons_rels_lessons_id_idx";
  DROP INDEX "lessons_rels_posts_id_idx";
  DROP INDEX "lessons_rels_knowledge_base_id_idx";
  DROP INDEX "lessons_rels_case_studies_id_idx";
  DROP INDEX "lessons_rels_glossary_id_idx";
  DROP INDEX "lessons_rels_calculators_id_idx";
  DROP INDEX "lessons_rels_documents_id_idx";
  DROP INDEX "lessons_rels_code_lists_id_idx";
  DROP INDEX "lessons_rels_courses_id_idx";
  DROP INDEX "lessons_rels_industries_id_idx";
  DROP INDEX "lessons_rels_services_id_idx";
  DROP INDEX "lessons_rels_programs_id_idx";
  DROP INDEX "lessons_rels_pages_id_idx";
  DROP INDEX "_lessons_v_rels_lessons_id_idx";
  DROP INDEX "_lessons_v_rels_posts_id_idx";
  DROP INDEX "_lessons_v_rels_knowledge_base_id_idx";
  DROP INDEX "_lessons_v_rels_case_studies_id_idx";
  DROP INDEX "_lessons_v_rels_glossary_id_idx";
  DROP INDEX "_lessons_v_rels_calculators_id_idx";
  DROP INDEX "_lessons_v_rels_documents_id_idx";
  DROP INDEX "_lessons_v_rels_code_lists_id_idx";
  DROP INDEX "_lessons_v_rels_courses_id_idx";
  DROP INDEX "_lessons_v_rels_industries_id_idx";
  DROP INDEX "_lessons_v_rels_services_id_idx";
  DROP INDEX "_lessons_v_rels_programs_id_idx";
  DROP INDEX "_lessons_v_rels_pages_id_idx";
  ALTER TABLE "courses" ALTER COLUMN "completion_min_score" SET DEFAULT 70;
  ALTER TABLE "_courses_v" ALTER COLUMN "version_completion_min_score" SET DEFAULT 70;
  ALTER TABLE "tests_questions_options" ALTER COLUMN "correct" SET DEFAULT false;
  ALTER TABLE "tests_questions" ALTER COLUMN "type" SET DEFAULT 'single';
  ALTER TABLE "tests_questions" ALTER COLUMN "points" SET DEFAULT 1;
  ALTER TABLE "tests_questions" ALTER COLUMN "tolerance" SET DEFAULT 0;
  ALTER TABLE "tests" ALTER COLUMN "pass_mark" SET DEFAULT 70;
  ALTER TABLE "_tests_v_version_questions_options" ALTER COLUMN "correct" SET DEFAULT false;
  ALTER TABLE "_tests_v_version_questions" ALTER COLUMN "type" SET DEFAULT 'single';
  ALTER TABLE "_tests_v_version_questions" ALTER COLUMN "points" SET DEFAULT 1;
  ALTER TABLE "_tests_v_version_questions" ALTER COLUMN "tolerance" SET DEFAULT 0;
  ALTER TABLE "_tests_v" ALTER COLUMN "version_pass_mark" SET DEFAULT 70;
  ALTER TABLE "test_attempts" ALTER COLUMN "test_id" SET NOT NULL;
  CREATE INDEX "lessons_rels_lessons_id_idx" ON "lessons_rels" USING btree ("lessons_id");
  CREATE INDEX "lessons_rels_posts_id_idx" ON "lessons_rels" USING btree ("posts_id");
  CREATE INDEX "lessons_rels_knowledge_base_id_idx" ON "lessons_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "lessons_rels_case_studies_id_idx" ON "lessons_rels" USING btree ("case_studies_id");
  CREATE INDEX "lessons_rels_glossary_id_idx" ON "lessons_rels" USING btree ("glossary_id");
  CREATE INDEX "lessons_rels_calculators_id_idx" ON "lessons_rels" USING btree ("calculators_id");
  CREATE INDEX "lessons_rels_documents_id_idx" ON "lessons_rels" USING btree ("documents_id");
  CREATE INDEX "lessons_rels_code_lists_id_idx" ON "lessons_rels" USING btree ("code_lists_id");
  CREATE INDEX "lessons_rels_courses_id_idx" ON "lessons_rels" USING btree ("courses_id");
  CREATE INDEX "lessons_rels_industries_id_idx" ON "lessons_rels" USING btree ("industries_id");
  CREATE INDEX "lessons_rels_services_id_idx" ON "lessons_rels" USING btree ("services_id");
  CREATE INDEX "lessons_rels_programs_id_idx" ON "lessons_rels" USING btree ("programs_id");
  CREATE INDEX "lessons_rels_pages_id_idx" ON "lessons_rels" USING btree ("pages_id");
  CREATE INDEX "_lessons_v_rels_lessons_id_idx" ON "_lessons_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_lessons_v_rels_posts_id_idx" ON "_lessons_v_rels" USING btree ("posts_id");
  CREATE INDEX "_lessons_v_rels_knowledge_base_id_idx" ON "_lessons_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_lessons_v_rels_case_studies_id_idx" ON "_lessons_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_lessons_v_rels_glossary_id_idx" ON "_lessons_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_lessons_v_rels_calculators_id_idx" ON "_lessons_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_lessons_v_rels_documents_id_idx" ON "_lessons_v_rels" USING btree ("documents_id");
  CREATE INDEX "_lessons_v_rels_code_lists_id_idx" ON "_lessons_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_lessons_v_rels_courses_id_idx" ON "_lessons_v_rels" USING btree ("courses_id");
  CREATE INDEX "_lessons_v_rels_industries_id_idx" ON "_lessons_v_rels" USING btree ("industries_id");
  CREATE INDEX "_lessons_v_rels_services_id_idx" ON "_lessons_v_rels" USING btree ("services_id");
  CREATE INDEX "_lessons_v_rels_programs_id_idx" ON "_lessons_v_rels" USING btree ("programs_id");
  CREATE INDEX "_lessons_v_rels_pages_id_idx" ON "_lessons_v_rels" USING btree ("pages_id");
  ALTER TABLE "courses" DROP COLUMN "needs_expert_review";
  ALTER TABLE "courses" DROP COLUMN "gate_reason";
  ALTER TABLE "courses" DROP COLUMN "level";
  ALTER TABLE "courses" DROP COLUMN "module_check_count";
  ALTER TABLE "courses" DROP COLUMN "law_dated";
  ALTER TABLE "courses" DROP COLUMN "responsible_id";
  ALTER TABLE "courses" DROP COLUMN "verified_on";
  ALTER TABLE "courses" DROP COLUMN "review_by";
  ALTER TABLE "courses" DROP COLUMN "law_changed";
  ALTER TABLE "courses_locales" DROP COLUMN "outcome";
  ALTER TABLE "courses_locales" DROP COLUMN "not_for_whom";
  ALTER TABLE "courses_locales" DROP COLUMN "needs";
  ALTER TABLE "courses_locales" DROP COLUMN "takeaway";
  ALTER TABLE "courses_locales" DROP COLUMN "access_note";
  ALTER TABLE "courses_locales" DROP COLUMN "corrections_note";
  ALTER TABLE "_courses_v" DROP COLUMN "version_needs_expert_review";
  ALTER TABLE "_courses_v" DROP COLUMN "version_gate_reason";
  ALTER TABLE "_courses_v" DROP COLUMN "version_level";
  ALTER TABLE "_courses_v" DROP COLUMN "version_module_check_count";
  ALTER TABLE "_courses_v" DROP COLUMN "version_law_dated";
  ALTER TABLE "_courses_v" DROP COLUMN "version_responsible_id";
  ALTER TABLE "_courses_v" DROP COLUMN "version_verified_on";
  ALTER TABLE "_courses_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_courses_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "_courses_v_locales" DROP COLUMN "version_outcome";
  ALTER TABLE "_courses_v_locales" DROP COLUMN "version_not_for_whom";
  ALTER TABLE "_courses_v_locales" DROP COLUMN "version_needs";
  ALTER TABLE "_courses_v_locales" DROP COLUMN "version_takeaway";
  ALTER TABLE "_courses_v_locales" DROP COLUMN "version_access_note";
  ALTER TABLE "_courses_v_locales" DROP COLUMN "version_corrections_note";
  ALTER TABLE "lessons" DROP COLUMN "needs_expert_review";
  ALTER TABLE "lessons" DROP COLUMN "gate_reason";
  ALTER TABLE "lessons" DROP COLUMN "type";
  ALTER TABLE "lessons" DROP COLUMN "objective_id";
  ALTER TABLE "lessons" DROP COLUMN "states_rule";
  ALTER TABLE "lessons" DROP COLUMN "effective_from";
  ALTER TABLE "lessons" DROP COLUMN "verified_on";
  ALTER TABLE "lessons" DROP COLUMN "verified_by_id";
  ALTER TABLE "lessons" DROP COLUMN "yearly_amounts";
  ALTER TABLE "lessons" DROP COLUMN "reach";
  ALTER TABLE "lessons" DROP COLUMN "first_published_at";
  ALTER TABLE "lessons" DROP COLUMN "for_everyone_from";
  ALTER TABLE "lessons" DROP COLUMN "tell_learners_from";
  ALTER TABLE "lessons" DROP COLUMN "review_by";
  ALTER TABLE "lessons" DROP COLUMN "law_changed";
  ALTER TABLE "lessons_rels" DROP COLUMN "locale";
  ALTER TABLE "lessons_rels" DROP COLUMN "legal_sources_id";
  ALTER TABLE "lessons_rels" DROP COLUMN "questions_id";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_needs_expert_review";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_gate_reason";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_type";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_objective_id";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_states_rule";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_effective_from";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_verified_on";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_verified_by_id";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_yearly_amounts";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_reach";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_first_published_at";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_for_everyone_from";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_tell_learners_from";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_review_by";
  ALTER TABLE "_lessons_v" DROP COLUMN "version_law_changed";
  ALTER TABLE "_lessons_v_rels" DROP COLUMN "locale";
  ALTER TABLE "_lessons_v_rels" DROP COLUMN "legal_sources_id";
  ALTER TABLE "_lessons_v_rels" DROP COLUMN "questions_id";
  ALTER TABLE "test_attempts" DROP COLUMN "use";
  ALTER TABLE "test_attempts" DROP COLUMN "course_id";
  ALTER TABLE "test_attempts" DROP COLUMN "module_id";
  ALTER TABLE "test_attempts" DROP COLUMN "asked";
  ALTER TABLE "test_attempts" DROP COLUMN "asked_from";
  ALTER TABLE "test_attempts" DROP COLUMN "pass_mark";
  ALTER TABLE "test_attempts" DROP COLUMN "by_objective";
  ALTER TABLE "test_attempts" DROP COLUMN "given";
  ALTER TABLE "test_attempts" DROP COLUMN "waits_for_reading";
  ALTER TABLE "enrolments" DROP COLUMN "content_as_of";
  ALTER TABLE "enrolments" DROP COLUMN "extra_attempts";
  ALTER TABLE "enrolments" DROP COLUMN "follow_ups_off";
  ALTER TABLE "certificates" DROP COLUMN "law_as_of";
  ALTER TABLE "certificates" DROP COLUMN "edition";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "objectives_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "questions_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "cases_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "legal_sources_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "follow_ups_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "course_surveys_id";
  ALTER TABLE "academy_locales" DROP COLUMN "proctoring_arrangement";
  ALTER TABLE "_academy_v_locales" DROP COLUMN "version_proctoring_arrangement";
  DROP TYPE "public"."enum_courses_level";
  DROP TYPE "public"."enum__courses_v_version_level";
  DROP TYPE "public"."enum_lessons_type";
  DROP TYPE "public"."enum_lessons_reach";
  DROP TYPE "public"."enum__lessons_v_version_type";
  DROP TYPE "public"."enum__lessons_v_version_reach";
  DROP TYPE "public"."enum_questions_use";
  DROP TYPE "public"."enum_questions_type";
  DROP TYPE "public"."enum_questions_status";
  DROP TYPE "public"."enum__questions_v_version_use";
  DROP TYPE "public"."enum__questions_v_version_type";
  DROP TYPE "public"."enum__questions_v_version_status";
  DROP TYPE "public"."enum__questions_v_published_locale";
  DROP TYPE "public"."enum_cases_company";
  DROP TYPE "public"."enum_cases_support_level";
  DROP TYPE "public"."enum_cases_status";
  DROP TYPE "public"."enum__cases_v_version_company";
  DROP TYPE "public"."enum__cases_v_version_support_level";
  DROP TYPE "public"."enum__cases_v_version_status";
  DROP TYPE "public"."enum__cases_v_published_locale";
  DROP TYPE "public"."enum_test_attempts_use";
  DROP TYPE "public"."enum_test_attempts_asked_from";
  DROP TYPE "public"."enum_course_surveys_kind";
  DROP TYPE "public"."enum_course_surveys_worth";
  DROP TYPE "public"."enum_course_surveys_used";`)
}
