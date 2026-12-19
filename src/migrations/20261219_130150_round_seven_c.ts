import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_service_prices_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_team_section_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_history_line_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_pages_blocks_company_facts_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_service_prices_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_team_section_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_history_line_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum__pages_v_blocks_company_facts_spacing" AS ENUM('normal', 'tight', 'loose');
  CREATE TYPE "public"."enum_service_prices_site" AS ENUM('www', 'intelligence', 'insights');
  CREATE TABLE "pages_blocks_service_prices_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_service_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"only_this_site" boolean DEFAULT true,
  	"spacing" "enum_pages_blocks_service_prices_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_team_section_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"bio" varchar,
  	"title_means" varchar,
  	"licence" varchar
  );
  
  CREATE TABLE "pages_blocks_team_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"spacing" "enum_pages_blocks_team_section_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_history_line_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"when" varchar,
  	"title" varchar,
  	"text" varchar,
  	"picture_id" integer
  );
  
  CREATE TABLE "pages_blocks_history_line" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"spacing" "enum_pages_blocks_history_line_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_company_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"spacing" "enum_pages_blocks_company_facts_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_service_prices_notes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_service_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"only_this_site" boolean DEFAULT true,
  	"spacing" "enum__pages_v_blocks_service_prices_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_team_section_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"bio" varchar,
  	"title_means" varchar,
  	"licence" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_team_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"spacing" "enum__pages_v_blocks_team_section_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history_line_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"when" varchar,
  	"title" varchar,
  	"text" varchar,
  	"picture_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history_line" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"spacing" "enum__pages_v_blocks_history_line_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_company_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"spacing" "enum__pages_v_blocks_company_facts_spacing" DEFAULT 'normal',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "posts_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "posts_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_posts_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "programs_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "programs_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "programs_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_programs_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_programs_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "service_price_groups" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "service_price_groups_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "service_prices" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"group_id" integer NOT NULL,
  	"order" numeric DEFAULT 0,
  	"client_price" varchar,
  	"regular_price" varchar,
  	"online" boolean DEFAULT false,
  	"site" "enum_service_prices_site" DEFAULT 'www' NOT NULL,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "service_prices_locales" (
  	"name" varchar NOT NULL,
  	"unit" varchar,
  	"explanation" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "services_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "services_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_services_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "industries_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "industries_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "industries_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_industries_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_industries_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_industries_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "glossary_also_called" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "glossary_appears_in" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"what" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "glossary_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "glossary_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_glossary_v_version_also_called" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_glossary_v_version_appears_in" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"what" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_glossary_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_glossary_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "case_studies_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "case_studies_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "case_studies_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_case_studies_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "documents_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "documents_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "knowledge_base_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "knowledge_base_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "knowledge_base_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_knowledge_base_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_knowledge_base_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_knowledge_base_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "calculators_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "calculators_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "calculators_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "code_lists_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "code_lists_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "code_lists_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_code_lists_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_code_lists_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_code_lists_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "courses_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "courses_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "courses_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_courses_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "lessons_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "lessons_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "lessons_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "_lessons_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_lessons_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer,
  	"knowledge_base_id" integer,
  	"case_studies_id" integer,
  	"glossary_id" integer,
  	"calculators_id" integer,
  	"documents_id" integer,
  	"code_lists_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"industries_id" integer,
  	"services_id" integer,
  	"programs_id" integer,
  	"pages_id" integer
  );
  
  CREATE TABLE "form_aliases" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"aliases" varchar,
  	"path" varchar,
  	"site" varchar DEFAULT 'insights',
  	"title" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "billing_accounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"bank" varchar,
  	"number" varchar NOT NULL
  );
  
  ALTER TABLE "pages" ADD COLUMN "hold_until_written" boolean DEFAULT false;
  ALTER TABLE "pages_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "glossary_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "pages_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hold_until_written" boolean DEFAULT false;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "glossary_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "_pages_v_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "glossary_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "posts_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "glossary_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "_posts_v_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "glossary_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "services_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "glossary_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "calculators_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "_services_v_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "glossary" ADD COLUMN "has_deadline" boolean DEFAULT false;
  ALTER TABLE "glossary" ADD COLUMN "valid_from" timestamp(3) with time zone;
  ALTER TABLE "glossary_locales" ADD COLUMN "definition" varchar;
  ALTER TABLE "glossary_locales" ADD COLUMN "legal_basis" varchar;
  ALTER TABLE "glossary_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "glossary_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "_glossary_v" ADD COLUMN "version_has_deadline" boolean DEFAULT false;
  ALTER TABLE "_glossary_v" ADD COLUMN "version_valid_from" timestamp(3) with time zone;
  ALTER TABLE "_glossary_v_locales" ADD COLUMN "version_definition" varchar;
  ALTER TABLE "_glossary_v_locales" ADD COLUMN "version_legal_basis" varchar;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "posts_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "knowledge_base_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "case_studies_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "documents_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "code_lists_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "courses_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "lessons_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "industries_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "services_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "programs_id" integer;
  ALTER TABLE "_glossary_v_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "service_price_groups_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "service_prices_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "form_aliases_id" integer;
  ALTER TABLE "billing" ADD COLUMN "activity_code" varchar;
  ALTER TABLE "pages_blocks_service_prices_notes" ADD CONSTRAINT "pages_blocks_service_prices_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_service_prices" ADD CONSTRAINT "pages_blocks_service_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_team_section_people" ADD CONSTRAINT "pages_blocks_team_section_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_team_section_people" ADD CONSTRAINT "pages_blocks_team_section_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_team_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_team_section" ADD CONSTRAINT "pages_blocks_team_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_line_entries" ADD CONSTRAINT "pages_blocks_history_line_entries_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_line_entries" ADD CONSTRAINT "pages_blocks_history_line_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_history_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_line" ADD CONSTRAINT "pages_blocks_history_line_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_company_facts" ADD CONSTRAINT "pages_blocks_company_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_keywords" ADD CONSTRAINT "pages_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_questions" ADD CONSTRAINT "pages_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_service_prices_notes" ADD CONSTRAINT "_pages_v_blocks_service_prices_notes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_service_prices" ADD CONSTRAINT "_pages_v_blocks_service_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team_section_people" ADD CONSTRAINT "_pages_v_blocks_team_section_people_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team_section_people" ADD CONSTRAINT "_pages_v_blocks_team_section_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_team_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team_section" ADD CONSTRAINT "_pages_v_blocks_team_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_line_entries" ADD CONSTRAINT "_pages_v_blocks_history_line_entries_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_line_entries" ADD CONSTRAINT "_pages_v_blocks_history_line_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_history_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_line" ADD CONSTRAINT "_pages_v_blocks_history_line_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_company_facts" ADD CONSTRAINT "_pages_v_blocks_company_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_keywords" ADD CONSTRAINT "_pages_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_questions" ADD CONSTRAINT "_pages_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_keywords" ADD CONSTRAINT "posts_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_questions" ADD CONSTRAINT "posts_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_keywords" ADD CONSTRAINT "_posts_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_questions" ADD CONSTRAINT "_posts_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_keywords" ADD CONSTRAINT "programs_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_questions" ADD CONSTRAINT "programs_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "programs_rels" ADD CONSTRAINT "programs_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_keywords" ADD CONSTRAINT "_programs_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_version_questions" ADD CONSTRAINT "_programs_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_programs_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_programs_v_rels" ADD CONSTRAINT "_programs_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "service_price_groups_locales" ADD CONSTRAINT "service_price_groups_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."service_price_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "service_prices" ADD CONSTRAINT "service_prices_group_id_service_price_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."service_price_groups"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "service_prices_locales" ADD CONSTRAINT "service_prices_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_keywords" ADD CONSTRAINT "services_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_questions" ADD CONSTRAINT "services_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_keywords" ADD CONSTRAINT "_services_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_questions" ADD CONSTRAINT "_services_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_keywords" ADD CONSTRAINT "industries_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_questions" ADD CONSTRAINT "industries_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries_rels" ADD CONSTRAINT "industries_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_version_keywords" ADD CONSTRAINT "_industries_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_industries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_version_questions" ADD CONSTRAINT "_industries_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_industries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_industries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v_rels" ADD CONSTRAINT "_industries_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_also_called" ADD CONSTRAINT "glossary_also_called_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_appears_in" ADD CONSTRAINT "glossary_appears_in_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_keywords" ADD CONSTRAINT "glossary_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_questions" ADD CONSTRAINT "glossary_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_version_also_called" ADD CONSTRAINT "_glossary_v_version_also_called_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_glossary_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_version_appears_in" ADD CONSTRAINT "_glossary_v_version_appears_in_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_glossary_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_version_keywords" ADD CONSTRAINT "_glossary_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_glossary_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_version_questions" ADD CONSTRAINT "_glossary_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_glossary_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_keywords" ADD CONSTRAINT "case_studies_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_questions" ADD CONSTRAINT "case_studies_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_keywords" ADD CONSTRAINT "_case_studies_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_questions" ADD CONSTRAINT "_case_studies_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_keywords" ADD CONSTRAINT "documents_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_questions" ADD CONSTRAINT "documents_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_rels" ADD CONSTRAINT "documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_keywords" ADD CONSTRAINT "knowledge_base_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_questions" ADD CONSTRAINT "knowledge_base_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_rels" ADD CONSTRAINT "knowledge_base_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_version_keywords" ADD CONSTRAINT "_knowledge_base_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_knowledge_base_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_version_questions" ADD CONSTRAINT "_knowledge_base_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_knowledge_base_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_knowledge_base_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_rels" ADD CONSTRAINT "_knowledge_base_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_keywords" ADD CONSTRAINT "calculators_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_questions" ADD CONSTRAINT "calculators_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_rels" ADD CONSTRAINT "calculators_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_keywords" ADD CONSTRAINT "code_lists_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_questions" ADD CONSTRAINT "code_lists_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists_rels" ADD CONSTRAINT "code_lists_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_version_keywords" ADD CONSTRAINT "_code_lists_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_code_lists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_version_questions" ADD CONSTRAINT "_code_lists_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_code_lists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_code_lists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v_rels" ADD CONSTRAINT "_code_lists_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_keywords" ADD CONSTRAINT "courses_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_questions" ADD CONSTRAINT "courses_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_rels" ADD CONSTRAINT "courses_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_keywords" ADD CONSTRAINT "_courses_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_questions" ADD CONSTRAINT "_courses_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_rels" ADD CONSTRAINT "_courses_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_keywords" ADD CONSTRAINT "lessons_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_questions" ADD CONSTRAINT "lessons_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons_rels" ADD CONSTRAINT "lessons_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_version_keywords" ADD CONSTRAINT "_lessons_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_version_questions" ADD CONSTRAINT "_lessons_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v_rels" ADD CONSTRAINT "_lessons_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "billing_accounts" ADD CONSTRAINT "billing_accounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."billing"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_service_prices_notes_order_idx" ON "pages_blocks_service_prices_notes" USING btree ("_order");
  CREATE INDEX "pages_blocks_service_prices_notes_parent_id_idx" ON "pages_blocks_service_prices_notes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_service_prices_notes_locale_idx" ON "pages_blocks_service_prices_notes" USING btree ("_locale");
  CREATE INDEX "pages_blocks_service_prices_order_idx" ON "pages_blocks_service_prices" USING btree ("_order");
  CREATE INDEX "pages_blocks_service_prices_parent_id_idx" ON "pages_blocks_service_prices" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_service_prices_path_idx" ON "pages_blocks_service_prices" USING btree ("_path");
  CREATE INDEX "pages_blocks_service_prices_locale_idx" ON "pages_blocks_service_prices" USING btree ("_locale");
  CREATE INDEX "pages_blocks_team_section_people_order_idx" ON "pages_blocks_team_section_people" USING btree ("_order");
  CREATE INDEX "pages_blocks_team_section_people_parent_id_idx" ON "pages_blocks_team_section_people" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_team_section_people_locale_idx" ON "pages_blocks_team_section_people" USING btree ("_locale");
  CREATE INDEX "pages_blocks_team_section_people_photo_idx" ON "pages_blocks_team_section_people" USING btree ("photo_id");
  CREATE INDEX "pages_blocks_team_section_order_idx" ON "pages_blocks_team_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_team_section_parent_id_idx" ON "pages_blocks_team_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_team_section_path_idx" ON "pages_blocks_team_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_team_section_locale_idx" ON "pages_blocks_team_section" USING btree ("_locale");
  CREATE INDEX "pages_blocks_history_line_entries_order_idx" ON "pages_blocks_history_line_entries" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_line_entries_parent_id_idx" ON "pages_blocks_history_line_entries" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_line_entries_locale_idx" ON "pages_blocks_history_line_entries" USING btree ("_locale");
  CREATE INDEX "pages_blocks_history_line_entries_picture_idx" ON "pages_blocks_history_line_entries" USING btree ("picture_id");
  CREATE INDEX "pages_blocks_history_line_order_idx" ON "pages_blocks_history_line" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_line_parent_id_idx" ON "pages_blocks_history_line" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_line_path_idx" ON "pages_blocks_history_line" USING btree ("_path");
  CREATE INDEX "pages_blocks_history_line_locale_idx" ON "pages_blocks_history_line" USING btree ("_locale");
  CREATE INDEX "pages_blocks_company_facts_order_idx" ON "pages_blocks_company_facts" USING btree ("_order");
  CREATE INDEX "pages_blocks_company_facts_parent_id_idx" ON "pages_blocks_company_facts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_company_facts_path_idx" ON "pages_blocks_company_facts" USING btree ("_path");
  CREATE INDEX "pages_blocks_company_facts_locale_idx" ON "pages_blocks_company_facts" USING btree ("_locale");
  CREATE INDEX "pages_keywords_order_idx" ON "pages_keywords" USING btree ("_order");
  CREATE INDEX "pages_keywords_parent_id_idx" ON "pages_keywords" USING btree ("_parent_id");
  CREATE INDEX "pages_keywords_locale_idx" ON "pages_keywords" USING btree ("_locale");
  CREATE INDEX "pages_questions_order_idx" ON "pages_questions" USING btree ("_order");
  CREATE INDEX "pages_questions_parent_id_idx" ON "pages_questions" USING btree ("_parent_id");
  CREATE INDEX "pages_questions_locale_idx" ON "pages_questions" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_service_prices_notes_order_idx" ON "_pages_v_blocks_service_prices_notes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_service_prices_notes_parent_id_idx" ON "_pages_v_blocks_service_prices_notes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_service_prices_notes_locale_idx" ON "_pages_v_blocks_service_prices_notes" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_service_prices_order_idx" ON "_pages_v_blocks_service_prices" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_service_prices_parent_id_idx" ON "_pages_v_blocks_service_prices" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_service_prices_path_idx" ON "_pages_v_blocks_service_prices" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_service_prices_locale_idx" ON "_pages_v_blocks_service_prices" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_team_section_people_order_idx" ON "_pages_v_blocks_team_section_people" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_team_section_people_parent_id_idx" ON "_pages_v_blocks_team_section_people" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_team_section_people_locale_idx" ON "_pages_v_blocks_team_section_people" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_team_section_people_photo_idx" ON "_pages_v_blocks_team_section_people" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_team_section_order_idx" ON "_pages_v_blocks_team_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_team_section_parent_id_idx" ON "_pages_v_blocks_team_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_team_section_path_idx" ON "_pages_v_blocks_team_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_team_section_locale_idx" ON "_pages_v_blocks_team_section" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_history_line_entries_order_idx" ON "_pages_v_blocks_history_line_entries" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_line_entries_parent_id_idx" ON "_pages_v_blocks_history_line_entries" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_line_entries_locale_idx" ON "_pages_v_blocks_history_line_entries" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_history_line_entries_picture_idx" ON "_pages_v_blocks_history_line_entries" USING btree ("picture_id");
  CREATE INDEX "_pages_v_blocks_history_line_order_idx" ON "_pages_v_blocks_history_line" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_line_parent_id_idx" ON "_pages_v_blocks_history_line" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_line_path_idx" ON "_pages_v_blocks_history_line" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_history_line_locale_idx" ON "_pages_v_blocks_history_line" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_company_facts_order_idx" ON "_pages_v_blocks_company_facts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_company_facts_parent_id_idx" ON "_pages_v_blocks_company_facts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_company_facts_path_idx" ON "_pages_v_blocks_company_facts" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_company_facts_locale_idx" ON "_pages_v_blocks_company_facts" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_keywords_order_idx" ON "_pages_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_pages_v_version_keywords_parent_id_idx" ON "_pages_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_keywords_locale_idx" ON "_pages_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_questions_order_idx" ON "_pages_v_version_questions" USING btree ("_order");
  CREATE INDEX "_pages_v_version_questions_parent_id_idx" ON "_pages_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_questions_locale_idx" ON "_pages_v_version_questions" USING btree ("_locale");
  CREATE INDEX "posts_keywords_order_idx" ON "posts_keywords" USING btree ("_order");
  CREATE INDEX "posts_keywords_parent_id_idx" ON "posts_keywords" USING btree ("_parent_id");
  CREATE INDEX "posts_keywords_locale_idx" ON "posts_keywords" USING btree ("_locale");
  CREATE INDEX "posts_questions_order_idx" ON "posts_questions" USING btree ("_order");
  CREATE INDEX "posts_questions_parent_id_idx" ON "posts_questions" USING btree ("_parent_id");
  CREATE INDEX "posts_questions_locale_idx" ON "posts_questions" USING btree ("_locale");
  CREATE INDEX "_posts_v_version_keywords_order_idx" ON "_posts_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_posts_v_version_keywords_parent_id_idx" ON "_posts_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_keywords_locale_idx" ON "_posts_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_posts_v_version_questions_order_idx" ON "_posts_v_version_questions" USING btree ("_order");
  CREATE INDEX "_posts_v_version_questions_parent_id_idx" ON "_posts_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_questions_locale_idx" ON "_posts_v_version_questions" USING btree ("_locale");
  CREATE INDEX "programs_keywords_order_idx" ON "programs_keywords" USING btree ("_order");
  CREATE INDEX "programs_keywords_parent_id_idx" ON "programs_keywords" USING btree ("_parent_id");
  CREATE INDEX "programs_keywords_locale_idx" ON "programs_keywords" USING btree ("_locale");
  CREATE INDEX "programs_questions_order_idx" ON "programs_questions" USING btree ("_order");
  CREATE INDEX "programs_questions_parent_id_idx" ON "programs_questions" USING btree ("_parent_id");
  CREATE INDEX "programs_questions_locale_idx" ON "programs_questions" USING btree ("_locale");
  CREATE INDEX "programs_rels_order_idx" ON "programs_rels" USING btree ("order");
  CREATE INDEX "programs_rels_parent_idx" ON "programs_rels" USING btree ("parent_id");
  CREATE INDEX "programs_rels_path_idx" ON "programs_rels" USING btree ("path");
  CREATE INDEX "programs_rels_posts_id_idx" ON "programs_rels" USING btree ("posts_id");
  CREATE INDEX "programs_rels_knowledge_base_id_idx" ON "programs_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "programs_rels_case_studies_id_idx" ON "programs_rels" USING btree ("case_studies_id");
  CREATE INDEX "programs_rels_glossary_id_idx" ON "programs_rels" USING btree ("glossary_id");
  CREATE INDEX "programs_rels_calculators_id_idx" ON "programs_rels" USING btree ("calculators_id");
  CREATE INDEX "programs_rels_documents_id_idx" ON "programs_rels" USING btree ("documents_id");
  CREATE INDEX "programs_rels_code_lists_id_idx" ON "programs_rels" USING btree ("code_lists_id");
  CREATE INDEX "programs_rels_courses_id_idx" ON "programs_rels" USING btree ("courses_id");
  CREATE INDEX "programs_rels_lessons_id_idx" ON "programs_rels" USING btree ("lessons_id");
  CREATE INDEX "programs_rels_industries_id_idx" ON "programs_rels" USING btree ("industries_id");
  CREATE INDEX "programs_rels_services_id_idx" ON "programs_rels" USING btree ("services_id");
  CREATE INDEX "programs_rels_programs_id_idx" ON "programs_rels" USING btree ("programs_id");
  CREATE INDEX "programs_rels_pages_id_idx" ON "programs_rels" USING btree ("pages_id");
  CREATE INDEX "_programs_v_version_keywords_order_idx" ON "_programs_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_programs_v_version_keywords_parent_id_idx" ON "_programs_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_keywords_locale_idx" ON "_programs_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_programs_v_version_questions_order_idx" ON "_programs_v_version_questions" USING btree ("_order");
  CREATE INDEX "_programs_v_version_questions_parent_id_idx" ON "_programs_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_programs_v_version_questions_locale_idx" ON "_programs_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_programs_v_rels_order_idx" ON "_programs_v_rels" USING btree ("order");
  CREATE INDEX "_programs_v_rels_parent_idx" ON "_programs_v_rels" USING btree ("parent_id");
  CREATE INDEX "_programs_v_rels_path_idx" ON "_programs_v_rels" USING btree ("path");
  CREATE INDEX "_programs_v_rels_posts_id_idx" ON "_programs_v_rels" USING btree ("posts_id");
  CREATE INDEX "_programs_v_rels_knowledge_base_id_idx" ON "_programs_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_programs_v_rels_case_studies_id_idx" ON "_programs_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_programs_v_rels_glossary_id_idx" ON "_programs_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_programs_v_rels_calculators_id_idx" ON "_programs_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_programs_v_rels_documents_id_idx" ON "_programs_v_rels" USING btree ("documents_id");
  CREATE INDEX "_programs_v_rels_code_lists_id_idx" ON "_programs_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_programs_v_rels_courses_id_idx" ON "_programs_v_rels" USING btree ("courses_id");
  CREATE INDEX "_programs_v_rels_lessons_id_idx" ON "_programs_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_programs_v_rels_industries_id_idx" ON "_programs_v_rels" USING btree ("industries_id");
  CREATE INDEX "_programs_v_rels_services_id_idx" ON "_programs_v_rels" USING btree ("services_id");
  CREATE INDEX "_programs_v_rels_programs_id_idx" ON "_programs_v_rels" USING btree ("programs_id");
  CREATE INDEX "_programs_v_rels_pages_id_idx" ON "_programs_v_rels" USING btree ("pages_id");
  CREATE INDEX "service_price_groups_updated_at_idx" ON "service_price_groups" USING btree ("updated_at");
  CREATE INDEX "service_price_groups_created_at_idx" ON "service_price_groups" USING btree ("created_at");
  CREATE UNIQUE INDEX "service_price_groups_locales_locale_parent_id_unique" ON "service_price_groups_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "service_price_groups_locales_parent_id_idx" ON "service_price_groups_locales" USING btree ("_parent_id");
  CREATE INDEX "service_prices_group_idx" ON "service_prices" USING btree ("group_id");
  CREATE INDEX "service_prices_updated_at_idx" ON "service_prices" USING btree ("updated_at");
  CREATE INDEX "service_prices_created_at_idx" ON "service_prices" USING btree ("created_at");
  CREATE UNIQUE INDEX "service_prices_locales_locale_parent_id_unique" ON "service_prices_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "service_prices_locales_parent_id_idx" ON "service_prices_locales" USING btree ("_parent_id");
  CREATE INDEX "services_keywords_order_idx" ON "services_keywords" USING btree ("_order");
  CREATE INDEX "services_keywords_parent_id_idx" ON "services_keywords" USING btree ("_parent_id");
  CREATE INDEX "services_keywords_locale_idx" ON "services_keywords" USING btree ("_locale");
  CREATE INDEX "services_questions_order_idx" ON "services_questions" USING btree ("_order");
  CREATE INDEX "services_questions_parent_id_idx" ON "services_questions" USING btree ("_parent_id");
  CREATE INDEX "services_questions_locale_idx" ON "services_questions" USING btree ("_locale");
  CREATE INDEX "_services_v_version_keywords_order_idx" ON "_services_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_services_v_version_keywords_parent_id_idx" ON "_services_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_keywords_locale_idx" ON "_services_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_services_v_version_questions_order_idx" ON "_services_v_version_questions" USING btree ("_order");
  CREATE INDEX "_services_v_version_questions_parent_id_idx" ON "_services_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_questions_locale_idx" ON "_services_v_version_questions" USING btree ("_locale");
  CREATE INDEX "industries_keywords_order_idx" ON "industries_keywords" USING btree ("_order");
  CREATE INDEX "industries_keywords_parent_id_idx" ON "industries_keywords" USING btree ("_parent_id");
  CREATE INDEX "industries_keywords_locale_idx" ON "industries_keywords" USING btree ("_locale");
  CREATE INDEX "industries_questions_order_idx" ON "industries_questions" USING btree ("_order");
  CREATE INDEX "industries_questions_parent_id_idx" ON "industries_questions" USING btree ("_parent_id");
  CREATE INDEX "industries_questions_locale_idx" ON "industries_questions" USING btree ("_locale");
  CREATE INDEX "industries_rels_order_idx" ON "industries_rels" USING btree ("order");
  CREATE INDEX "industries_rels_parent_idx" ON "industries_rels" USING btree ("parent_id");
  CREATE INDEX "industries_rels_path_idx" ON "industries_rels" USING btree ("path");
  CREATE INDEX "industries_rels_posts_id_idx" ON "industries_rels" USING btree ("posts_id");
  CREATE INDEX "industries_rels_knowledge_base_id_idx" ON "industries_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "industries_rels_case_studies_id_idx" ON "industries_rels" USING btree ("case_studies_id");
  CREATE INDEX "industries_rels_glossary_id_idx" ON "industries_rels" USING btree ("glossary_id");
  CREATE INDEX "industries_rels_calculators_id_idx" ON "industries_rels" USING btree ("calculators_id");
  CREATE INDEX "industries_rels_documents_id_idx" ON "industries_rels" USING btree ("documents_id");
  CREATE INDEX "industries_rels_code_lists_id_idx" ON "industries_rels" USING btree ("code_lists_id");
  CREATE INDEX "industries_rels_courses_id_idx" ON "industries_rels" USING btree ("courses_id");
  CREATE INDEX "industries_rels_lessons_id_idx" ON "industries_rels" USING btree ("lessons_id");
  CREATE INDEX "industries_rels_industries_id_idx" ON "industries_rels" USING btree ("industries_id");
  CREATE INDEX "industries_rels_services_id_idx" ON "industries_rels" USING btree ("services_id");
  CREATE INDEX "industries_rels_programs_id_idx" ON "industries_rels" USING btree ("programs_id");
  CREATE INDEX "industries_rels_pages_id_idx" ON "industries_rels" USING btree ("pages_id");
  CREATE INDEX "_industries_v_version_keywords_order_idx" ON "_industries_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_industries_v_version_keywords_parent_id_idx" ON "_industries_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_industries_v_version_keywords_locale_idx" ON "_industries_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_industries_v_version_questions_order_idx" ON "_industries_v_version_questions" USING btree ("_order");
  CREATE INDEX "_industries_v_version_questions_parent_id_idx" ON "_industries_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_industries_v_version_questions_locale_idx" ON "_industries_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_industries_v_rels_order_idx" ON "_industries_v_rels" USING btree ("order");
  CREATE INDEX "_industries_v_rels_parent_idx" ON "_industries_v_rels" USING btree ("parent_id");
  CREATE INDEX "_industries_v_rels_path_idx" ON "_industries_v_rels" USING btree ("path");
  CREATE INDEX "_industries_v_rels_posts_id_idx" ON "_industries_v_rels" USING btree ("posts_id");
  CREATE INDEX "_industries_v_rels_knowledge_base_id_idx" ON "_industries_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_industries_v_rels_case_studies_id_idx" ON "_industries_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_industries_v_rels_glossary_id_idx" ON "_industries_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_industries_v_rels_calculators_id_idx" ON "_industries_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_industries_v_rels_documents_id_idx" ON "_industries_v_rels" USING btree ("documents_id");
  CREATE INDEX "_industries_v_rels_code_lists_id_idx" ON "_industries_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_industries_v_rels_courses_id_idx" ON "_industries_v_rels" USING btree ("courses_id");
  CREATE INDEX "_industries_v_rels_lessons_id_idx" ON "_industries_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_industries_v_rels_industries_id_idx" ON "_industries_v_rels" USING btree ("industries_id");
  CREATE INDEX "_industries_v_rels_services_id_idx" ON "_industries_v_rels" USING btree ("services_id");
  CREATE INDEX "_industries_v_rels_programs_id_idx" ON "_industries_v_rels" USING btree ("programs_id");
  CREATE INDEX "_industries_v_rels_pages_id_idx" ON "_industries_v_rels" USING btree ("pages_id");
  CREATE INDEX "glossary_also_called_order_idx" ON "glossary_also_called" USING btree ("_order");
  CREATE INDEX "glossary_also_called_parent_id_idx" ON "glossary_also_called" USING btree ("_parent_id");
  CREATE INDEX "glossary_also_called_locale_idx" ON "glossary_also_called" USING btree ("_locale");
  CREATE INDEX "glossary_appears_in_order_idx" ON "glossary_appears_in" USING btree ("_order");
  CREATE INDEX "glossary_appears_in_parent_id_idx" ON "glossary_appears_in" USING btree ("_parent_id");
  CREATE INDEX "glossary_appears_in_locale_idx" ON "glossary_appears_in" USING btree ("_locale");
  CREATE INDEX "glossary_keywords_order_idx" ON "glossary_keywords" USING btree ("_order");
  CREATE INDEX "glossary_keywords_parent_id_idx" ON "glossary_keywords" USING btree ("_parent_id");
  CREATE INDEX "glossary_keywords_locale_idx" ON "glossary_keywords" USING btree ("_locale");
  CREATE INDEX "glossary_questions_order_idx" ON "glossary_questions" USING btree ("_order");
  CREATE INDEX "glossary_questions_parent_id_idx" ON "glossary_questions" USING btree ("_parent_id");
  CREATE INDEX "glossary_questions_locale_idx" ON "glossary_questions" USING btree ("_locale");
  CREATE INDEX "_glossary_v_version_also_called_order_idx" ON "_glossary_v_version_also_called" USING btree ("_order");
  CREATE INDEX "_glossary_v_version_also_called_parent_id_idx" ON "_glossary_v_version_also_called" USING btree ("_parent_id");
  CREATE INDEX "_glossary_v_version_also_called_locale_idx" ON "_glossary_v_version_also_called" USING btree ("_locale");
  CREATE INDEX "_glossary_v_version_appears_in_order_idx" ON "_glossary_v_version_appears_in" USING btree ("_order");
  CREATE INDEX "_glossary_v_version_appears_in_parent_id_idx" ON "_glossary_v_version_appears_in" USING btree ("_parent_id");
  CREATE INDEX "_glossary_v_version_appears_in_locale_idx" ON "_glossary_v_version_appears_in" USING btree ("_locale");
  CREATE INDEX "_glossary_v_version_keywords_order_idx" ON "_glossary_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_glossary_v_version_keywords_parent_id_idx" ON "_glossary_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_glossary_v_version_keywords_locale_idx" ON "_glossary_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_glossary_v_version_questions_order_idx" ON "_glossary_v_version_questions" USING btree ("_order");
  CREATE INDEX "_glossary_v_version_questions_parent_id_idx" ON "_glossary_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_glossary_v_version_questions_locale_idx" ON "_glossary_v_version_questions" USING btree ("_locale");
  CREATE INDEX "case_studies_keywords_order_idx" ON "case_studies_keywords" USING btree ("_order");
  CREATE INDEX "case_studies_keywords_parent_id_idx" ON "case_studies_keywords" USING btree ("_parent_id");
  CREATE INDEX "case_studies_keywords_locale_idx" ON "case_studies_keywords" USING btree ("_locale");
  CREATE INDEX "case_studies_questions_order_idx" ON "case_studies_questions" USING btree ("_order");
  CREATE INDEX "case_studies_questions_parent_id_idx" ON "case_studies_questions" USING btree ("_parent_id");
  CREATE INDEX "case_studies_questions_locale_idx" ON "case_studies_questions" USING btree ("_locale");
  CREATE INDEX "case_studies_rels_order_idx" ON "case_studies_rels" USING btree ("order");
  CREATE INDEX "case_studies_rels_parent_idx" ON "case_studies_rels" USING btree ("parent_id");
  CREATE INDEX "case_studies_rels_path_idx" ON "case_studies_rels" USING btree ("path");
  CREATE INDEX "case_studies_rels_posts_id_idx" ON "case_studies_rels" USING btree ("posts_id");
  CREATE INDEX "case_studies_rels_knowledge_base_id_idx" ON "case_studies_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "case_studies_rels_case_studies_id_idx" ON "case_studies_rels" USING btree ("case_studies_id");
  CREATE INDEX "case_studies_rels_glossary_id_idx" ON "case_studies_rels" USING btree ("glossary_id");
  CREATE INDEX "case_studies_rels_calculators_id_idx" ON "case_studies_rels" USING btree ("calculators_id");
  CREATE INDEX "case_studies_rels_documents_id_idx" ON "case_studies_rels" USING btree ("documents_id");
  CREATE INDEX "case_studies_rels_code_lists_id_idx" ON "case_studies_rels" USING btree ("code_lists_id");
  CREATE INDEX "case_studies_rels_courses_id_idx" ON "case_studies_rels" USING btree ("courses_id");
  CREATE INDEX "case_studies_rels_lessons_id_idx" ON "case_studies_rels" USING btree ("lessons_id");
  CREATE INDEX "case_studies_rels_industries_id_idx" ON "case_studies_rels" USING btree ("industries_id");
  CREATE INDEX "case_studies_rels_services_id_idx" ON "case_studies_rels" USING btree ("services_id");
  CREATE INDEX "case_studies_rels_programs_id_idx" ON "case_studies_rels" USING btree ("programs_id");
  CREATE INDEX "case_studies_rels_pages_id_idx" ON "case_studies_rels" USING btree ("pages_id");
  CREATE INDEX "_case_studies_v_version_keywords_order_idx" ON "_case_studies_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_keywords_parent_id_idx" ON "_case_studies_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_version_keywords_locale_idx" ON "_case_studies_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_case_studies_v_version_questions_order_idx" ON "_case_studies_v_version_questions" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_questions_parent_id_idx" ON "_case_studies_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_version_questions_locale_idx" ON "_case_studies_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_case_studies_v_rels_order_idx" ON "_case_studies_v_rels" USING btree ("order");
  CREATE INDEX "_case_studies_v_rels_parent_idx" ON "_case_studies_v_rels" USING btree ("parent_id");
  CREATE INDEX "_case_studies_v_rels_path_idx" ON "_case_studies_v_rels" USING btree ("path");
  CREATE INDEX "_case_studies_v_rels_posts_id_idx" ON "_case_studies_v_rels" USING btree ("posts_id");
  CREATE INDEX "_case_studies_v_rels_knowledge_base_id_idx" ON "_case_studies_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_case_studies_v_rels_case_studies_id_idx" ON "_case_studies_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_case_studies_v_rels_glossary_id_idx" ON "_case_studies_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_case_studies_v_rels_calculators_id_idx" ON "_case_studies_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_case_studies_v_rels_documents_id_idx" ON "_case_studies_v_rels" USING btree ("documents_id");
  CREATE INDEX "_case_studies_v_rels_code_lists_id_idx" ON "_case_studies_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_case_studies_v_rels_courses_id_idx" ON "_case_studies_v_rels" USING btree ("courses_id");
  CREATE INDEX "_case_studies_v_rels_lessons_id_idx" ON "_case_studies_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_case_studies_v_rels_industries_id_idx" ON "_case_studies_v_rels" USING btree ("industries_id");
  CREATE INDEX "_case_studies_v_rels_services_id_idx" ON "_case_studies_v_rels" USING btree ("services_id");
  CREATE INDEX "_case_studies_v_rels_programs_id_idx" ON "_case_studies_v_rels" USING btree ("programs_id");
  CREATE INDEX "_case_studies_v_rels_pages_id_idx" ON "_case_studies_v_rels" USING btree ("pages_id");
  CREATE INDEX "documents_keywords_order_idx" ON "documents_keywords" USING btree ("_order");
  CREATE INDEX "documents_keywords_parent_id_idx" ON "documents_keywords" USING btree ("_parent_id");
  CREATE INDEX "documents_keywords_locale_idx" ON "documents_keywords" USING btree ("_locale");
  CREATE INDEX "documents_questions_order_idx" ON "documents_questions" USING btree ("_order");
  CREATE INDEX "documents_questions_parent_id_idx" ON "documents_questions" USING btree ("_parent_id");
  CREATE INDEX "documents_questions_locale_idx" ON "documents_questions" USING btree ("_locale");
  CREATE INDEX "documents_rels_order_idx" ON "documents_rels" USING btree ("order");
  CREATE INDEX "documents_rels_parent_idx" ON "documents_rels" USING btree ("parent_id");
  CREATE INDEX "documents_rels_path_idx" ON "documents_rels" USING btree ("path");
  CREATE INDEX "documents_rels_posts_id_idx" ON "documents_rels" USING btree ("posts_id");
  CREATE INDEX "documents_rels_knowledge_base_id_idx" ON "documents_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "documents_rels_case_studies_id_idx" ON "documents_rels" USING btree ("case_studies_id");
  CREATE INDEX "documents_rels_glossary_id_idx" ON "documents_rels" USING btree ("glossary_id");
  CREATE INDEX "documents_rels_calculators_id_idx" ON "documents_rels" USING btree ("calculators_id");
  CREATE INDEX "documents_rels_documents_id_idx" ON "documents_rels" USING btree ("documents_id");
  CREATE INDEX "documents_rels_code_lists_id_idx" ON "documents_rels" USING btree ("code_lists_id");
  CREATE INDEX "documents_rels_courses_id_idx" ON "documents_rels" USING btree ("courses_id");
  CREATE INDEX "documents_rels_lessons_id_idx" ON "documents_rels" USING btree ("lessons_id");
  CREATE INDEX "documents_rels_industries_id_idx" ON "documents_rels" USING btree ("industries_id");
  CREATE INDEX "documents_rels_services_id_idx" ON "documents_rels" USING btree ("services_id");
  CREATE INDEX "documents_rels_programs_id_idx" ON "documents_rels" USING btree ("programs_id");
  CREATE INDEX "documents_rels_pages_id_idx" ON "documents_rels" USING btree ("pages_id");
  CREATE INDEX "knowledge_base_keywords_order_idx" ON "knowledge_base_keywords" USING btree ("_order");
  CREATE INDEX "knowledge_base_keywords_parent_id_idx" ON "knowledge_base_keywords" USING btree ("_parent_id");
  CREATE INDEX "knowledge_base_keywords_locale_idx" ON "knowledge_base_keywords" USING btree ("_locale");
  CREATE INDEX "knowledge_base_questions_order_idx" ON "knowledge_base_questions" USING btree ("_order");
  CREATE INDEX "knowledge_base_questions_parent_id_idx" ON "knowledge_base_questions" USING btree ("_parent_id");
  CREATE INDEX "knowledge_base_questions_locale_idx" ON "knowledge_base_questions" USING btree ("_locale");
  CREATE INDEX "knowledge_base_rels_order_idx" ON "knowledge_base_rels" USING btree ("order");
  CREATE INDEX "knowledge_base_rels_parent_idx" ON "knowledge_base_rels" USING btree ("parent_id");
  CREATE INDEX "knowledge_base_rels_path_idx" ON "knowledge_base_rels" USING btree ("path");
  CREATE INDEX "knowledge_base_rels_posts_id_idx" ON "knowledge_base_rels" USING btree ("posts_id");
  CREATE INDEX "knowledge_base_rels_knowledge_base_id_idx" ON "knowledge_base_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "knowledge_base_rels_case_studies_id_idx" ON "knowledge_base_rels" USING btree ("case_studies_id");
  CREATE INDEX "knowledge_base_rels_glossary_id_idx" ON "knowledge_base_rels" USING btree ("glossary_id");
  CREATE INDEX "knowledge_base_rels_calculators_id_idx" ON "knowledge_base_rels" USING btree ("calculators_id");
  CREATE INDEX "knowledge_base_rels_documents_id_idx" ON "knowledge_base_rels" USING btree ("documents_id");
  CREATE INDEX "knowledge_base_rels_code_lists_id_idx" ON "knowledge_base_rels" USING btree ("code_lists_id");
  CREATE INDEX "knowledge_base_rels_courses_id_idx" ON "knowledge_base_rels" USING btree ("courses_id");
  CREATE INDEX "knowledge_base_rels_lessons_id_idx" ON "knowledge_base_rels" USING btree ("lessons_id");
  CREATE INDEX "knowledge_base_rels_industries_id_idx" ON "knowledge_base_rels" USING btree ("industries_id");
  CREATE INDEX "knowledge_base_rels_services_id_idx" ON "knowledge_base_rels" USING btree ("services_id");
  CREATE INDEX "knowledge_base_rels_programs_id_idx" ON "knowledge_base_rels" USING btree ("programs_id");
  CREATE INDEX "knowledge_base_rels_pages_id_idx" ON "knowledge_base_rels" USING btree ("pages_id");
  CREATE INDEX "_knowledge_base_v_version_keywords_order_idx" ON "_knowledge_base_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_knowledge_base_v_version_keywords_parent_id_idx" ON "_knowledge_base_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_knowledge_base_v_version_keywords_locale_idx" ON "_knowledge_base_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_knowledge_base_v_version_questions_order_idx" ON "_knowledge_base_v_version_questions" USING btree ("_order");
  CREATE INDEX "_knowledge_base_v_version_questions_parent_id_idx" ON "_knowledge_base_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_knowledge_base_v_version_questions_locale_idx" ON "_knowledge_base_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_knowledge_base_v_rels_order_idx" ON "_knowledge_base_v_rels" USING btree ("order");
  CREATE INDEX "_knowledge_base_v_rels_parent_idx" ON "_knowledge_base_v_rels" USING btree ("parent_id");
  CREATE INDEX "_knowledge_base_v_rels_path_idx" ON "_knowledge_base_v_rels" USING btree ("path");
  CREATE INDEX "_knowledge_base_v_rels_posts_id_idx" ON "_knowledge_base_v_rels" USING btree ("posts_id");
  CREATE INDEX "_knowledge_base_v_rels_knowledge_base_id_idx" ON "_knowledge_base_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_knowledge_base_v_rels_case_studies_id_idx" ON "_knowledge_base_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_knowledge_base_v_rels_glossary_id_idx" ON "_knowledge_base_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_knowledge_base_v_rels_calculators_id_idx" ON "_knowledge_base_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_knowledge_base_v_rels_documents_id_idx" ON "_knowledge_base_v_rels" USING btree ("documents_id");
  CREATE INDEX "_knowledge_base_v_rels_code_lists_id_idx" ON "_knowledge_base_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_knowledge_base_v_rels_courses_id_idx" ON "_knowledge_base_v_rels" USING btree ("courses_id");
  CREATE INDEX "_knowledge_base_v_rels_lessons_id_idx" ON "_knowledge_base_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_knowledge_base_v_rels_industries_id_idx" ON "_knowledge_base_v_rels" USING btree ("industries_id");
  CREATE INDEX "_knowledge_base_v_rels_services_id_idx" ON "_knowledge_base_v_rels" USING btree ("services_id");
  CREATE INDEX "_knowledge_base_v_rels_programs_id_idx" ON "_knowledge_base_v_rels" USING btree ("programs_id");
  CREATE INDEX "_knowledge_base_v_rels_pages_id_idx" ON "_knowledge_base_v_rels" USING btree ("pages_id");
  CREATE INDEX "calculators_keywords_order_idx" ON "calculators_keywords" USING btree ("_order");
  CREATE INDEX "calculators_keywords_parent_id_idx" ON "calculators_keywords" USING btree ("_parent_id");
  CREATE INDEX "calculators_keywords_locale_idx" ON "calculators_keywords" USING btree ("_locale");
  CREATE INDEX "calculators_questions_order_idx" ON "calculators_questions" USING btree ("_order");
  CREATE INDEX "calculators_questions_parent_id_idx" ON "calculators_questions" USING btree ("_parent_id");
  CREATE INDEX "calculators_questions_locale_idx" ON "calculators_questions" USING btree ("_locale");
  CREATE INDEX "calculators_rels_order_idx" ON "calculators_rels" USING btree ("order");
  CREATE INDEX "calculators_rels_parent_idx" ON "calculators_rels" USING btree ("parent_id");
  CREATE INDEX "calculators_rels_path_idx" ON "calculators_rels" USING btree ("path");
  CREATE INDEX "calculators_rels_posts_id_idx" ON "calculators_rels" USING btree ("posts_id");
  CREATE INDEX "calculators_rels_knowledge_base_id_idx" ON "calculators_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "calculators_rels_case_studies_id_idx" ON "calculators_rels" USING btree ("case_studies_id");
  CREATE INDEX "calculators_rels_glossary_id_idx" ON "calculators_rels" USING btree ("glossary_id");
  CREATE INDEX "calculators_rels_calculators_id_idx" ON "calculators_rels" USING btree ("calculators_id");
  CREATE INDEX "calculators_rels_documents_id_idx" ON "calculators_rels" USING btree ("documents_id");
  CREATE INDEX "calculators_rels_code_lists_id_idx" ON "calculators_rels" USING btree ("code_lists_id");
  CREATE INDEX "calculators_rels_courses_id_idx" ON "calculators_rels" USING btree ("courses_id");
  CREATE INDEX "calculators_rels_lessons_id_idx" ON "calculators_rels" USING btree ("lessons_id");
  CREATE INDEX "calculators_rels_industries_id_idx" ON "calculators_rels" USING btree ("industries_id");
  CREATE INDEX "calculators_rels_services_id_idx" ON "calculators_rels" USING btree ("services_id");
  CREATE INDEX "calculators_rels_programs_id_idx" ON "calculators_rels" USING btree ("programs_id");
  CREATE INDEX "calculators_rels_pages_id_idx" ON "calculators_rels" USING btree ("pages_id");
  CREATE INDEX "code_lists_keywords_order_idx" ON "code_lists_keywords" USING btree ("_order");
  CREATE INDEX "code_lists_keywords_parent_id_idx" ON "code_lists_keywords" USING btree ("_parent_id");
  CREATE INDEX "code_lists_keywords_locale_idx" ON "code_lists_keywords" USING btree ("_locale");
  CREATE INDEX "code_lists_questions_order_idx" ON "code_lists_questions" USING btree ("_order");
  CREATE INDEX "code_lists_questions_parent_id_idx" ON "code_lists_questions" USING btree ("_parent_id");
  CREATE INDEX "code_lists_questions_locale_idx" ON "code_lists_questions" USING btree ("_locale");
  CREATE INDEX "code_lists_rels_order_idx" ON "code_lists_rels" USING btree ("order");
  CREATE INDEX "code_lists_rels_parent_idx" ON "code_lists_rels" USING btree ("parent_id");
  CREATE INDEX "code_lists_rels_path_idx" ON "code_lists_rels" USING btree ("path");
  CREATE INDEX "code_lists_rels_posts_id_idx" ON "code_lists_rels" USING btree ("posts_id");
  CREATE INDEX "code_lists_rels_knowledge_base_id_idx" ON "code_lists_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "code_lists_rels_case_studies_id_idx" ON "code_lists_rels" USING btree ("case_studies_id");
  CREATE INDEX "code_lists_rels_glossary_id_idx" ON "code_lists_rels" USING btree ("glossary_id");
  CREATE INDEX "code_lists_rels_calculators_id_idx" ON "code_lists_rels" USING btree ("calculators_id");
  CREATE INDEX "code_lists_rels_documents_id_idx" ON "code_lists_rels" USING btree ("documents_id");
  CREATE INDEX "code_lists_rels_code_lists_id_idx" ON "code_lists_rels" USING btree ("code_lists_id");
  CREATE INDEX "code_lists_rels_courses_id_idx" ON "code_lists_rels" USING btree ("courses_id");
  CREATE INDEX "code_lists_rels_lessons_id_idx" ON "code_lists_rels" USING btree ("lessons_id");
  CREATE INDEX "code_lists_rels_industries_id_idx" ON "code_lists_rels" USING btree ("industries_id");
  CREATE INDEX "code_lists_rels_services_id_idx" ON "code_lists_rels" USING btree ("services_id");
  CREATE INDEX "code_lists_rels_programs_id_idx" ON "code_lists_rels" USING btree ("programs_id");
  CREATE INDEX "code_lists_rels_pages_id_idx" ON "code_lists_rels" USING btree ("pages_id");
  CREATE INDEX "_code_lists_v_version_keywords_order_idx" ON "_code_lists_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_code_lists_v_version_keywords_parent_id_idx" ON "_code_lists_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_code_lists_v_version_keywords_locale_idx" ON "_code_lists_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_code_lists_v_version_questions_order_idx" ON "_code_lists_v_version_questions" USING btree ("_order");
  CREATE INDEX "_code_lists_v_version_questions_parent_id_idx" ON "_code_lists_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_code_lists_v_version_questions_locale_idx" ON "_code_lists_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_code_lists_v_rels_order_idx" ON "_code_lists_v_rels" USING btree ("order");
  CREATE INDEX "_code_lists_v_rels_parent_idx" ON "_code_lists_v_rels" USING btree ("parent_id");
  CREATE INDEX "_code_lists_v_rels_path_idx" ON "_code_lists_v_rels" USING btree ("path");
  CREATE INDEX "_code_lists_v_rels_posts_id_idx" ON "_code_lists_v_rels" USING btree ("posts_id");
  CREATE INDEX "_code_lists_v_rels_knowledge_base_id_idx" ON "_code_lists_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_code_lists_v_rels_case_studies_id_idx" ON "_code_lists_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_code_lists_v_rels_glossary_id_idx" ON "_code_lists_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_code_lists_v_rels_calculators_id_idx" ON "_code_lists_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_code_lists_v_rels_documents_id_idx" ON "_code_lists_v_rels" USING btree ("documents_id");
  CREATE INDEX "_code_lists_v_rels_code_lists_id_idx" ON "_code_lists_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_code_lists_v_rels_courses_id_idx" ON "_code_lists_v_rels" USING btree ("courses_id");
  CREATE INDEX "_code_lists_v_rels_lessons_id_idx" ON "_code_lists_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_code_lists_v_rels_industries_id_idx" ON "_code_lists_v_rels" USING btree ("industries_id");
  CREATE INDEX "_code_lists_v_rels_services_id_idx" ON "_code_lists_v_rels" USING btree ("services_id");
  CREATE INDEX "_code_lists_v_rels_programs_id_idx" ON "_code_lists_v_rels" USING btree ("programs_id");
  CREATE INDEX "_code_lists_v_rels_pages_id_idx" ON "_code_lists_v_rels" USING btree ("pages_id");
  CREATE INDEX "courses_keywords_order_idx" ON "courses_keywords" USING btree ("_order");
  CREATE INDEX "courses_keywords_parent_id_idx" ON "courses_keywords" USING btree ("_parent_id");
  CREATE INDEX "courses_keywords_locale_idx" ON "courses_keywords" USING btree ("_locale");
  CREATE INDEX "courses_questions_order_idx" ON "courses_questions" USING btree ("_order");
  CREATE INDEX "courses_questions_parent_id_idx" ON "courses_questions" USING btree ("_parent_id");
  CREATE INDEX "courses_questions_locale_idx" ON "courses_questions" USING btree ("_locale");
  CREATE INDEX "courses_rels_order_idx" ON "courses_rels" USING btree ("order");
  CREATE INDEX "courses_rels_parent_idx" ON "courses_rels" USING btree ("parent_id");
  CREATE INDEX "courses_rels_path_idx" ON "courses_rels" USING btree ("path");
  CREATE INDEX "courses_rels_posts_id_idx" ON "courses_rels" USING btree ("posts_id");
  CREATE INDEX "courses_rels_knowledge_base_id_idx" ON "courses_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "courses_rels_case_studies_id_idx" ON "courses_rels" USING btree ("case_studies_id");
  CREATE INDEX "courses_rels_glossary_id_idx" ON "courses_rels" USING btree ("glossary_id");
  CREATE INDEX "courses_rels_calculators_id_idx" ON "courses_rels" USING btree ("calculators_id");
  CREATE INDEX "courses_rels_documents_id_idx" ON "courses_rels" USING btree ("documents_id");
  CREATE INDEX "courses_rels_code_lists_id_idx" ON "courses_rels" USING btree ("code_lists_id");
  CREATE INDEX "courses_rels_courses_id_idx" ON "courses_rels" USING btree ("courses_id");
  CREATE INDEX "courses_rels_lessons_id_idx" ON "courses_rels" USING btree ("lessons_id");
  CREATE INDEX "courses_rels_industries_id_idx" ON "courses_rels" USING btree ("industries_id");
  CREATE INDEX "courses_rels_services_id_idx" ON "courses_rels" USING btree ("services_id");
  CREATE INDEX "courses_rels_programs_id_idx" ON "courses_rels" USING btree ("programs_id");
  CREATE INDEX "courses_rels_pages_id_idx" ON "courses_rels" USING btree ("pages_id");
  CREATE INDEX "_courses_v_version_keywords_order_idx" ON "_courses_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_courses_v_version_keywords_parent_id_idx" ON "_courses_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_keywords_locale_idx" ON "_courses_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_courses_v_version_questions_order_idx" ON "_courses_v_version_questions" USING btree ("_order");
  CREATE INDEX "_courses_v_version_questions_parent_id_idx" ON "_courses_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_questions_locale_idx" ON "_courses_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_courses_v_rels_order_idx" ON "_courses_v_rels" USING btree ("order");
  CREATE INDEX "_courses_v_rels_parent_idx" ON "_courses_v_rels" USING btree ("parent_id");
  CREATE INDEX "_courses_v_rels_path_idx" ON "_courses_v_rels" USING btree ("path");
  CREATE INDEX "_courses_v_rels_posts_id_idx" ON "_courses_v_rels" USING btree ("posts_id");
  CREATE INDEX "_courses_v_rels_knowledge_base_id_idx" ON "_courses_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_courses_v_rels_case_studies_id_idx" ON "_courses_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_courses_v_rels_glossary_id_idx" ON "_courses_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_courses_v_rels_calculators_id_idx" ON "_courses_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_courses_v_rels_documents_id_idx" ON "_courses_v_rels" USING btree ("documents_id");
  CREATE INDEX "_courses_v_rels_code_lists_id_idx" ON "_courses_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_courses_v_rels_courses_id_idx" ON "_courses_v_rels" USING btree ("courses_id");
  CREATE INDEX "_courses_v_rels_lessons_id_idx" ON "_courses_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_courses_v_rels_industries_id_idx" ON "_courses_v_rels" USING btree ("industries_id");
  CREATE INDEX "_courses_v_rels_services_id_idx" ON "_courses_v_rels" USING btree ("services_id");
  CREATE INDEX "_courses_v_rels_programs_id_idx" ON "_courses_v_rels" USING btree ("programs_id");
  CREATE INDEX "_courses_v_rels_pages_id_idx" ON "_courses_v_rels" USING btree ("pages_id");
  CREATE INDEX "lessons_keywords_order_idx" ON "lessons_keywords" USING btree ("_order");
  CREATE INDEX "lessons_keywords_parent_id_idx" ON "lessons_keywords" USING btree ("_parent_id");
  CREATE INDEX "lessons_keywords_locale_idx" ON "lessons_keywords" USING btree ("_locale");
  CREATE INDEX "lessons_questions_order_idx" ON "lessons_questions" USING btree ("_order");
  CREATE INDEX "lessons_questions_parent_id_idx" ON "lessons_questions" USING btree ("_parent_id");
  CREATE INDEX "lessons_questions_locale_idx" ON "lessons_questions" USING btree ("_locale");
  CREATE INDEX "lessons_rels_order_idx" ON "lessons_rels" USING btree ("order");
  CREATE INDEX "lessons_rels_parent_idx" ON "lessons_rels" USING btree ("parent_id");
  CREATE INDEX "lessons_rels_path_idx" ON "lessons_rels" USING btree ("path");
  CREATE INDEX "lessons_rels_posts_id_idx" ON "lessons_rels" USING btree ("posts_id");
  CREATE INDEX "lessons_rels_knowledge_base_id_idx" ON "lessons_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "lessons_rels_case_studies_id_idx" ON "lessons_rels" USING btree ("case_studies_id");
  CREATE INDEX "lessons_rels_glossary_id_idx" ON "lessons_rels" USING btree ("glossary_id");
  CREATE INDEX "lessons_rels_calculators_id_idx" ON "lessons_rels" USING btree ("calculators_id");
  CREATE INDEX "lessons_rels_documents_id_idx" ON "lessons_rels" USING btree ("documents_id");
  CREATE INDEX "lessons_rels_code_lists_id_idx" ON "lessons_rels" USING btree ("code_lists_id");
  CREATE INDEX "lessons_rels_courses_id_idx" ON "lessons_rels" USING btree ("courses_id");
  CREATE INDEX "lessons_rels_lessons_id_idx" ON "lessons_rels" USING btree ("lessons_id");
  CREATE INDEX "lessons_rels_industries_id_idx" ON "lessons_rels" USING btree ("industries_id");
  CREATE INDEX "lessons_rels_services_id_idx" ON "lessons_rels" USING btree ("services_id");
  CREATE INDEX "lessons_rels_programs_id_idx" ON "lessons_rels" USING btree ("programs_id");
  CREATE INDEX "lessons_rels_pages_id_idx" ON "lessons_rels" USING btree ("pages_id");
  CREATE INDEX "_lessons_v_version_keywords_order_idx" ON "_lessons_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_lessons_v_version_keywords_parent_id_idx" ON "_lessons_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_version_keywords_locale_idx" ON "_lessons_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_lessons_v_version_questions_order_idx" ON "_lessons_v_version_questions" USING btree ("_order");
  CREATE INDEX "_lessons_v_version_questions_parent_id_idx" ON "_lessons_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_version_questions_locale_idx" ON "_lessons_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_lessons_v_rels_order_idx" ON "_lessons_v_rels" USING btree ("order");
  CREATE INDEX "_lessons_v_rels_parent_idx" ON "_lessons_v_rels" USING btree ("parent_id");
  CREATE INDEX "_lessons_v_rels_path_idx" ON "_lessons_v_rels" USING btree ("path");
  CREATE INDEX "_lessons_v_rels_posts_id_idx" ON "_lessons_v_rels" USING btree ("posts_id");
  CREATE INDEX "_lessons_v_rels_knowledge_base_id_idx" ON "_lessons_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_lessons_v_rels_case_studies_id_idx" ON "_lessons_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_lessons_v_rels_glossary_id_idx" ON "_lessons_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_lessons_v_rels_calculators_id_idx" ON "_lessons_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_lessons_v_rels_documents_id_idx" ON "_lessons_v_rels" USING btree ("documents_id");
  CREATE INDEX "_lessons_v_rels_code_lists_id_idx" ON "_lessons_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_lessons_v_rels_courses_id_idx" ON "_lessons_v_rels" USING btree ("courses_id");
  CREATE INDEX "_lessons_v_rels_lessons_id_idx" ON "_lessons_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_lessons_v_rels_industries_id_idx" ON "_lessons_v_rels" USING btree ("industries_id");
  CREATE INDEX "_lessons_v_rels_services_id_idx" ON "_lessons_v_rels" USING btree ("services_id");
  CREATE INDEX "_lessons_v_rels_programs_id_idx" ON "_lessons_v_rels" USING btree ("programs_id");
  CREATE INDEX "_lessons_v_rels_pages_id_idx" ON "_lessons_v_rels" USING btree ("pages_id");
  CREATE INDEX "form_aliases_code_idx" ON "form_aliases" USING btree ("code");
  CREATE INDEX "form_aliases_updated_at_idx" ON "form_aliases" USING btree ("updated_at");
  CREATE INDEX "form_aliases_created_at_idx" ON "form_aliases" USING btree ("created_at");
  CREATE INDEX "billing_accounts_order_idx" ON "billing_accounts" USING btree ("_order");
  CREATE INDEX "billing_accounts_parent_id_idx" ON "billing_accounts" USING btree ("_parent_id");
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_service_price_groups_fk" FOREIGN KEY ("service_price_groups_id") REFERENCES "public"."service_price_groups"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_service_prices_fk" FOREIGN KEY ("service_prices_id") REFERENCES "public"."service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_form_aliases_fk" FOREIGN KEY ("form_aliases_id") REFERENCES "public"."form_aliases"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_rels_knowledge_base_id_idx" ON "pages_rels" USING btree ("knowledge_base_id","locale");
  CREATE INDEX "pages_rels_glossary_id_idx" ON "pages_rels" USING btree ("glossary_id","locale");
  CREATE INDEX "pages_rels_calculators_id_idx" ON "pages_rels" USING btree ("calculators_id","locale");
  CREATE INDEX "pages_rels_code_lists_id_idx" ON "pages_rels" USING btree ("code_lists_id","locale");
  CREATE INDEX "pages_rels_courses_id_idx" ON "pages_rels" USING btree ("courses_id","locale");
  CREATE INDEX "pages_rels_lessons_id_idx" ON "pages_rels" USING btree ("lessons_id","locale");
  CREATE INDEX "pages_rels_industries_id_idx" ON "pages_rels" USING btree ("industries_id","locale");
  CREATE INDEX "pages_rels_services_id_idx" ON "pages_rels" USING btree ("services_id","locale");
  CREATE INDEX "pages_rels_programs_id_idx" ON "pages_rels" USING btree ("programs_id","locale");
  CREATE INDEX "pages_rels_pages_id_idx" ON "pages_rels" USING btree ("pages_id","locale");
  CREATE INDEX "_pages_v_rels_knowledge_base_id_idx" ON "_pages_v_rels" USING btree ("knowledge_base_id","locale");
  CREATE INDEX "_pages_v_rels_glossary_id_idx" ON "_pages_v_rels" USING btree ("glossary_id","locale");
  CREATE INDEX "_pages_v_rels_calculators_id_idx" ON "_pages_v_rels" USING btree ("calculators_id","locale");
  CREATE INDEX "_pages_v_rels_code_lists_id_idx" ON "_pages_v_rels" USING btree ("code_lists_id","locale");
  CREATE INDEX "_pages_v_rels_courses_id_idx" ON "_pages_v_rels" USING btree ("courses_id","locale");
  CREATE INDEX "_pages_v_rels_lessons_id_idx" ON "_pages_v_rels" USING btree ("lessons_id","locale");
  CREATE INDEX "_pages_v_rels_industries_id_idx" ON "_pages_v_rels" USING btree ("industries_id","locale");
  CREATE INDEX "_pages_v_rels_services_id_idx" ON "_pages_v_rels" USING btree ("services_id","locale");
  CREATE INDEX "_pages_v_rels_programs_id_idx" ON "_pages_v_rels" USING btree ("programs_id","locale");
  CREATE INDEX "_pages_v_rels_pages_id_idx" ON "_pages_v_rels" USING btree ("pages_id","locale");
  CREATE INDEX "posts_rels_knowledge_base_id_idx" ON "posts_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "posts_rels_case_studies_id_idx" ON "posts_rels" USING btree ("case_studies_id");
  CREATE INDEX "posts_rels_glossary_id_idx" ON "posts_rels" USING btree ("glossary_id");
  CREATE INDEX "posts_rels_calculators_id_idx" ON "posts_rels" USING btree ("calculators_id");
  CREATE INDEX "posts_rels_documents_id_idx" ON "posts_rels" USING btree ("documents_id");
  CREATE INDEX "posts_rels_code_lists_id_idx" ON "posts_rels" USING btree ("code_lists_id");
  CREATE INDEX "posts_rels_courses_id_idx" ON "posts_rels" USING btree ("courses_id");
  CREATE INDEX "posts_rels_lessons_id_idx" ON "posts_rels" USING btree ("lessons_id");
  CREATE INDEX "posts_rels_industries_id_idx" ON "posts_rels" USING btree ("industries_id");
  CREATE INDEX "posts_rels_services_id_idx" ON "posts_rels" USING btree ("services_id");
  CREATE INDEX "posts_rels_programs_id_idx" ON "posts_rels" USING btree ("programs_id");
  CREATE INDEX "posts_rels_pages_id_idx" ON "posts_rels" USING btree ("pages_id");
  CREATE INDEX "_posts_v_rels_knowledge_base_id_idx" ON "_posts_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_posts_v_rels_case_studies_id_idx" ON "_posts_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_posts_v_rels_glossary_id_idx" ON "_posts_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_posts_v_rels_calculators_id_idx" ON "_posts_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_posts_v_rels_documents_id_idx" ON "_posts_v_rels" USING btree ("documents_id");
  CREATE INDEX "_posts_v_rels_code_lists_id_idx" ON "_posts_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_posts_v_rels_courses_id_idx" ON "_posts_v_rels" USING btree ("courses_id");
  CREATE INDEX "_posts_v_rels_lessons_id_idx" ON "_posts_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_posts_v_rels_industries_id_idx" ON "_posts_v_rels" USING btree ("industries_id");
  CREATE INDEX "_posts_v_rels_services_id_idx" ON "_posts_v_rels" USING btree ("services_id");
  CREATE INDEX "_posts_v_rels_programs_id_idx" ON "_posts_v_rels" USING btree ("programs_id");
  CREATE INDEX "_posts_v_rels_pages_id_idx" ON "_posts_v_rels" USING btree ("pages_id");
  CREATE INDEX "services_rels_posts_id_idx" ON "services_rels" USING btree ("posts_id");
  CREATE INDEX "services_rels_knowledge_base_id_idx" ON "services_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "services_rels_case_studies_id_idx" ON "services_rels" USING btree ("case_studies_id");
  CREATE INDEX "services_rels_glossary_id_idx" ON "services_rels" USING btree ("glossary_id");
  CREATE INDEX "services_rels_calculators_id_idx" ON "services_rels" USING btree ("calculators_id");
  CREATE INDEX "services_rels_documents_id_idx" ON "services_rels" USING btree ("documents_id");
  CREATE INDEX "services_rels_code_lists_id_idx" ON "services_rels" USING btree ("code_lists_id");
  CREATE INDEX "services_rels_courses_id_idx" ON "services_rels" USING btree ("courses_id");
  CREATE INDEX "services_rels_lessons_id_idx" ON "services_rels" USING btree ("lessons_id");
  CREATE INDEX "services_rels_industries_id_idx" ON "services_rels" USING btree ("industries_id");
  CREATE INDEX "services_rels_services_id_idx" ON "services_rels" USING btree ("services_id");
  CREATE INDEX "services_rels_programs_id_idx" ON "services_rels" USING btree ("programs_id");
  CREATE INDEX "services_rels_pages_id_idx" ON "services_rels" USING btree ("pages_id");
  CREATE INDEX "_services_v_rels_posts_id_idx" ON "_services_v_rels" USING btree ("posts_id");
  CREATE INDEX "_services_v_rels_knowledge_base_id_idx" ON "_services_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_services_v_rels_case_studies_id_idx" ON "_services_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_services_v_rels_glossary_id_idx" ON "_services_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_services_v_rels_calculators_id_idx" ON "_services_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_services_v_rels_documents_id_idx" ON "_services_v_rels" USING btree ("documents_id");
  CREATE INDEX "_services_v_rels_code_lists_id_idx" ON "_services_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_services_v_rels_courses_id_idx" ON "_services_v_rels" USING btree ("courses_id");
  CREATE INDEX "_services_v_rels_lessons_id_idx" ON "_services_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_services_v_rels_industries_id_idx" ON "_services_v_rels" USING btree ("industries_id");
  CREATE INDEX "_services_v_rels_services_id_idx" ON "_services_v_rels" USING btree ("services_id");
  CREATE INDEX "_services_v_rels_programs_id_idx" ON "_services_v_rels" USING btree ("programs_id");
  CREATE INDEX "_services_v_rels_pages_id_idx" ON "_services_v_rels" USING btree ("pages_id");
  CREATE INDEX "glossary_rels_posts_id_idx" ON "glossary_rels" USING btree ("posts_id");
  CREATE INDEX "glossary_rels_knowledge_base_id_idx" ON "glossary_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "glossary_rels_case_studies_id_idx" ON "glossary_rels" USING btree ("case_studies_id");
  CREATE INDEX "glossary_rels_documents_id_idx" ON "glossary_rels" USING btree ("documents_id");
  CREATE INDEX "glossary_rels_code_lists_id_idx" ON "glossary_rels" USING btree ("code_lists_id");
  CREATE INDEX "glossary_rels_courses_id_idx" ON "glossary_rels" USING btree ("courses_id");
  CREATE INDEX "glossary_rels_lessons_id_idx" ON "glossary_rels" USING btree ("lessons_id");
  CREATE INDEX "glossary_rels_industries_id_idx" ON "glossary_rels" USING btree ("industries_id");
  CREATE INDEX "glossary_rels_services_id_idx" ON "glossary_rels" USING btree ("services_id");
  CREATE INDEX "glossary_rels_programs_id_idx" ON "glossary_rels" USING btree ("programs_id");
  CREATE INDEX "glossary_rels_pages_id_idx" ON "glossary_rels" USING btree ("pages_id");
  CREATE INDEX "_glossary_v_rels_posts_id_idx" ON "_glossary_v_rels" USING btree ("posts_id");
  CREATE INDEX "_glossary_v_rels_knowledge_base_id_idx" ON "_glossary_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_glossary_v_rels_case_studies_id_idx" ON "_glossary_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_glossary_v_rels_documents_id_idx" ON "_glossary_v_rels" USING btree ("documents_id");
  CREATE INDEX "_glossary_v_rels_code_lists_id_idx" ON "_glossary_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_glossary_v_rels_courses_id_idx" ON "_glossary_v_rels" USING btree ("courses_id");
  CREATE INDEX "_glossary_v_rels_lessons_id_idx" ON "_glossary_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_glossary_v_rels_industries_id_idx" ON "_glossary_v_rels" USING btree ("industries_id");
  CREATE INDEX "_glossary_v_rels_services_id_idx" ON "_glossary_v_rels" USING btree ("services_id");
  CREATE INDEX "_glossary_v_rels_programs_id_idx" ON "_glossary_v_rels" USING btree ("programs_id");
  CREATE INDEX "_glossary_v_rels_pages_id_idx" ON "_glossary_v_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_service_price_groups_id_idx" ON "payload_locked_documents_rels" USING btree ("service_price_groups_id");
  CREATE INDEX "payload_locked_documents_rels_service_prices_id_idx" ON "payload_locked_documents_rels" USING btree ("service_prices_id");
  CREATE INDEX "payload_locked_documents_rels_form_aliases_id_idx" ON "payload_locked_documents_rels" USING btree ("form_aliases_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_service_prices_notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_service_prices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_team_section_people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_team_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_history_line_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_history_line" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_company_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_service_prices_notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_service_prices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_team_section_people" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_team_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_history_line_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_history_line" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_company_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "programs_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_programs_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "service_price_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "service_price_groups_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "service_prices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "service_prices_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "industries_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "industries_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "industries_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_industries_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_industries_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_industries_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "glossary_also_called" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "glossary_appears_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "glossary_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "glossary_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_glossary_v_version_also_called" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_glossary_v_version_appears_in" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_glossary_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_glossary_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "documents_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "knowledge_base_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "knowledge_base_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "knowledge_base_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_knowledge_base_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_knowledge_base_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_knowledge_base_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculators_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculators_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculators_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "code_lists_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "code_lists_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "code_lists_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_code_lists_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_code_lists_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_code_lists_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "courses_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_courses_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "lessons_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_version_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_version_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_lessons_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "form_aliases" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "billing_accounts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_service_prices_notes" CASCADE;
  DROP TABLE "pages_blocks_service_prices" CASCADE;
  DROP TABLE "pages_blocks_team_section_people" CASCADE;
  DROP TABLE "pages_blocks_team_section" CASCADE;
  DROP TABLE "pages_blocks_history_line_entries" CASCADE;
  DROP TABLE "pages_blocks_history_line" CASCADE;
  DROP TABLE "pages_blocks_company_facts" CASCADE;
  DROP TABLE "pages_keywords" CASCADE;
  DROP TABLE "pages_questions" CASCADE;
  DROP TABLE "_pages_v_blocks_service_prices_notes" CASCADE;
  DROP TABLE "_pages_v_blocks_service_prices" CASCADE;
  DROP TABLE "_pages_v_blocks_team_section_people" CASCADE;
  DROP TABLE "_pages_v_blocks_team_section" CASCADE;
  DROP TABLE "_pages_v_blocks_history_line_entries" CASCADE;
  DROP TABLE "_pages_v_blocks_history_line" CASCADE;
  DROP TABLE "_pages_v_blocks_company_facts" CASCADE;
  DROP TABLE "_pages_v_version_keywords" CASCADE;
  DROP TABLE "_pages_v_version_questions" CASCADE;
  DROP TABLE "posts_keywords" CASCADE;
  DROP TABLE "posts_questions" CASCADE;
  DROP TABLE "_posts_v_version_keywords" CASCADE;
  DROP TABLE "_posts_v_version_questions" CASCADE;
  DROP TABLE "programs_keywords" CASCADE;
  DROP TABLE "programs_questions" CASCADE;
  DROP TABLE "programs_rels" CASCADE;
  DROP TABLE "_programs_v_version_keywords" CASCADE;
  DROP TABLE "_programs_v_version_questions" CASCADE;
  DROP TABLE "_programs_v_rels" CASCADE;
  DROP TABLE "service_price_groups" CASCADE;
  DROP TABLE "service_price_groups_locales" CASCADE;
  DROP TABLE "service_prices" CASCADE;
  DROP TABLE "service_prices_locales" CASCADE;
  DROP TABLE "services_keywords" CASCADE;
  DROP TABLE "services_questions" CASCADE;
  DROP TABLE "_services_v_version_keywords" CASCADE;
  DROP TABLE "_services_v_version_questions" CASCADE;
  DROP TABLE "industries_keywords" CASCADE;
  DROP TABLE "industries_questions" CASCADE;
  DROP TABLE "industries_rels" CASCADE;
  DROP TABLE "_industries_v_version_keywords" CASCADE;
  DROP TABLE "_industries_v_version_questions" CASCADE;
  DROP TABLE "_industries_v_rels" CASCADE;
  DROP TABLE "glossary_also_called" CASCADE;
  DROP TABLE "glossary_appears_in" CASCADE;
  DROP TABLE "glossary_keywords" CASCADE;
  DROP TABLE "glossary_questions" CASCADE;
  DROP TABLE "_glossary_v_version_also_called" CASCADE;
  DROP TABLE "_glossary_v_version_appears_in" CASCADE;
  DROP TABLE "_glossary_v_version_keywords" CASCADE;
  DROP TABLE "_glossary_v_version_questions" CASCADE;
  DROP TABLE "case_studies_keywords" CASCADE;
  DROP TABLE "case_studies_questions" CASCADE;
  DROP TABLE "case_studies_rels" CASCADE;
  DROP TABLE "_case_studies_v_version_keywords" CASCADE;
  DROP TABLE "_case_studies_v_version_questions" CASCADE;
  DROP TABLE "_case_studies_v_rels" CASCADE;
  DROP TABLE "documents_keywords" CASCADE;
  DROP TABLE "documents_questions" CASCADE;
  DROP TABLE "documents_rels" CASCADE;
  DROP TABLE "knowledge_base_keywords" CASCADE;
  DROP TABLE "knowledge_base_questions" CASCADE;
  DROP TABLE "knowledge_base_rels" CASCADE;
  DROP TABLE "_knowledge_base_v_version_keywords" CASCADE;
  DROP TABLE "_knowledge_base_v_version_questions" CASCADE;
  DROP TABLE "_knowledge_base_v_rels" CASCADE;
  DROP TABLE "calculators_keywords" CASCADE;
  DROP TABLE "calculators_questions" CASCADE;
  DROP TABLE "calculators_rels" CASCADE;
  DROP TABLE "code_lists_keywords" CASCADE;
  DROP TABLE "code_lists_questions" CASCADE;
  DROP TABLE "code_lists_rels" CASCADE;
  DROP TABLE "_code_lists_v_version_keywords" CASCADE;
  DROP TABLE "_code_lists_v_version_questions" CASCADE;
  DROP TABLE "_code_lists_v_rels" CASCADE;
  DROP TABLE "courses_keywords" CASCADE;
  DROP TABLE "courses_questions" CASCADE;
  DROP TABLE "courses_rels" CASCADE;
  DROP TABLE "_courses_v_version_keywords" CASCADE;
  DROP TABLE "_courses_v_version_questions" CASCADE;
  DROP TABLE "_courses_v_rels" CASCADE;
  DROP TABLE "lessons_keywords" CASCADE;
  DROP TABLE "lessons_questions" CASCADE;
  DROP TABLE "lessons_rels" CASCADE;
  DROP TABLE "_lessons_v_version_keywords" CASCADE;
  DROP TABLE "_lessons_v_version_questions" CASCADE;
  DROP TABLE "_lessons_v_rels" CASCADE;
  DROP TABLE "form_aliases" CASCADE;
  DROP TABLE "billing_accounts" CASCADE;
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_knowledge_base_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_glossary_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_calculators_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_code_lists_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_courses_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_lessons_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_industries_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_services_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_programs_fk";
  
  ALTER TABLE "pages_rels" DROP CONSTRAINT "pages_rels_pages_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_knowledge_base_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_glossary_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_calculators_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_code_lists_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_courses_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_lessons_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_industries_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_services_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_programs_fk";
  
  ALTER TABLE "_pages_v_rels" DROP CONSTRAINT "_pages_v_rels_pages_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_knowledge_base_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_case_studies_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_glossary_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_calculators_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_documents_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_code_lists_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_courses_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_lessons_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_industries_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_services_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_programs_fk";
  
  ALTER TABLE "posts_rels" DROP CONSTRAINT "posts_rels_pages_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_knowledge_base_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_case_studies_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_glossary_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_calculators_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_documents_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_code_lists_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_courses_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_lessons_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_industries_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_services_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_programs_fk";
  
  ALTER TABLE "_posts_v_rels" DROP CONSTRAINT "_posts_v_rels_pages_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_posts_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_knowledge_base_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_case_studies_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_glossary_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_calculators_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_documents_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_code_lists_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_courses_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_lessons_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_industries_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_services_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_programs_fk";
  
  ALTER TABLE "services_rels" DROP CONSTRAINT "services_rels_pages_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_posts_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_knowledge_base_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_case_studies_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_glossary_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_calculators_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_documents_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_code_lists_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_courses_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_lessons_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_industries_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_services_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_programs_fk";
  
  ALTER TABLE "_services_v_rels" DROP CONSTRAINT "_services_v_rels_pages_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_posts_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_knowledge_base_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_case_studies_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_documents_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_code_lists_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_courses_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_lessons_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_industries_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_services_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_programs_fk";
  
  ALTER TABLE "glossary_rels" DROP CONSTRAINT "glossary_rels_pages_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_posts_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_knowledge_base_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_case_studies_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_documents_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_code_lists_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_courses_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_lessons_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_industries_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_services_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_programs_fk";
  
  ALTER TABLE "_glossary_v_rels" DROP CONSTRAINT "_glossary_v_rels_pages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_service_price_groups_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_service_prices_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_form_aliases_fk";
  
  DROP INDEX "pages_rels_knowledge_base_id_idx";
  DROP INDEX "pages_rels_glossary_id_idx";
  DROP INDEX "pages_rels_calculators_id_idx";
  DROP INDEX "pages_rels_code_lists_id_idx";
  DROP INDEX "pages_rels_courses_id_idx";
  DROP INDEX "pages_rels_lessons_id_idx";
  DROP INDEX "pages_rels_industries_id_idx";
  DROP INDEX "pages_rels_services_id_idx";
  DROP INDEX "pages_rels_programs_id_idx";
  DROP INDEX "pages_rels_pages_id_idx";
  DROP INDEX "_pages_v_rels_knowledge_base_id_idx";
  DROP INDEX "_pages_v_rels_glossary_id_idx";
  DROP INDEX "_pages_v_rels_calculators_id_idx";
  DROP INDEX "_pages_v_rels_code_lists_id_idx";
  DROP INDEX "_pages_v_rels_courses_id_idx";
  DROP INDEX "_pages_v_rels_lessons_id_idx";
  DROP INDEX "_pages_v_rels_industries_id_idx";
  DROP INDEX "_pages_v_rels_services_id_idx";
  DROP INDEX "_pages_v_rels_programs_id_idx";
  DROP INDEX "_pages_v_rels_pages_id_idx";
  DROP INDEX "posts_rels_knowledge_base_id_idx";
  DROP INDEX "posts_rels_case_studies_id_idx";
  DROP INDEX "posts_rels_glossary_id_idx";
  DROP INDEX "posts_rels_calculators_id_idx";
  DROP INDEX "posts_rels_documents_id_idx";
  DROP INDEX "posts_rels_code_lists_id_idx";
  DROP INDEX "posts_rels_courses_id_idx";
  DROP INDEX "posts_rels_lessons_id_idx";
  DROP INDEX "posts_rels_industries_id_idx";
  DROP INDEX "posts_rels_services_id_idx";
  DROP INDEX "posts_rels_programs_id_idx";
  DROP INDEX "posts_rels_pages_id_idx";
  DROP INDEX "_posts_v_rels_knowledge_base_id_idx";
  DROP INDEX "_posts_v_rels_case_studies_id_idx";
  DROP INDEX "_posts_v_rels_glossary_id_idx";
  DROP INDEX "_posts_v_rels_calculators_id_idx";
  DROP INDEX "_posts_v_rels_documents_id_idx";
  DROP INDEX "_posts_v_rels_code_lists_id_idx";
  DROP INDEX "_posts_v_rels_courses_id_idx";
  DROP INDEX "_posts_v_rels_lessons_id_idx";
  DROP INDEX "_posts_v_rels_industries_id_idx";
  DROP INDEX "_posts_v_rels_services_id_idx";
  DROP INDEX "_posts_v_rels_programs_id_idx";
  DROP INDEX "_posts_v_rels_pages_id_idx";
  DROP INDEX "services_rels_posts_id_idx";
  DROP INDEX "services_rels_knowledge_base_id_idx";
  DROP INDEX "services_rels_case_studies_id_idx";
  DROP INDEX "services_rels_glossary_id_idx";
  DROP INDEX "services_rels_calculators_id_idx";
  DROP INDEX "services_rels_documents_id_idx";
  DROP INDEX "services_rels_code_lists_id_idx";
  DROP INDEX "services_rels_courses_id_idx";
  DROP INDEX "services_rels_lessons_id_idx";
  DROP INDEX "services_rels_industries_id_idx";
  DROP INDEX "services_rels_services_id_idx";
  DROP INDEX "services_rels_programs_id_idx";
  DROP INDEX "services_rels_pages_id_idx";
  DROP INDEX "_services_v_rels_posts_id_idx";
  DROP INDEX "_services_v_rels_knowledge_base_id_idx";
  DROP INDEX "_services_v_rels_case_studies_id_idx";
  DROP INDEX "_services_v_rels_glossary_id_idx";
  DROP INDEX "_services_v_rels_calculators_id_idx";
  DROP INDEX "_services_v_rels_documents_id_idx";
  DROP INDEX "_services_v_rels_code_lists_id_idx";
  DROP INDEX "_services_v_rels_courses_id_idx";
  DROP INDEX "_services_v_rels_lessons_id_idx";
  DROP INDEX "_services_v_rels_industries_id_idx";
  DROP INDEX "_services_v_rels_services_id_idx";
  DROP INDEX "_services_v_rels_programs_id_idx";
  DROP INDEX "_services_v_rels_pages_id_idx";
  DROP INDEX "glossary_rels_posts_id_idx";
  DROP INDEX "glossary_rels_knowledge_base_id_idx";
  DROP INDEX "glossary_rels_case_studies_id_idx";
  DROP INDEX "glossary_rels_documents_id_idx";
  DROP INDEX "glossary_rels_code_lists_id_idx";
  DROP INDEX "glossary_rels_courses_id_idx";
  DROP INDEX "glossary_rels_lessons_id_idx";
  DROP INDEX "glossary_rels_industries_id_idx";
  DROP INDEX "glossary_rels_services_id_idx";
  DROP INDEX "glossary_rels_programs_id_idx";
  DROP INDEX "glossary_rels_pages_id_idx";
  DROP INDEX "_glossary_v_rels_posts_id_idx";
  DROP INDEX "_glossary_v_rels_knowledge_base_id_idx";
  DROP INDEX "_glossary_v_rels_case_studies_id_idx";
  DROP INDEX "_glossary_v_rels_documents_id_idx";
  DROP INDEX "_glossary_v_rels_code_lists_id_idx";
  DROP INDEX "_glossary_v_rels_courses_id_idx";
  DROP INDEX "_glossary_v_rels_lessons_id_idx";
  DROP INDEX "_glossary_v_rels_industries_id_idx";
  DROP INDEX "_glossary_v_rels_services_id_idx";
  DROP INDEX "_glossary_v_rels_programs_id_idx";
  DROP INDEX "_glossary_v_rels_pages_id_idx";
  DROP INDEX "payload_locked_documents_rels_service_price_groups_id_idx";
  DROP INDEX "payload_locked_documents_rels_service_prices_id_idx";
  DROP INDEX "payload_locked_documents_rels_form_aliases_id_idx";
  ALTER TABLE "pages" DROP COLUMN "hold_until_written";
  ALTER TABLE "pages_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "pages_rels" DROP COLUMN "glossary_id";
  ALTER TABLE "pages_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "pages_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "pages_rels" DROP COLUMN "courses_id";
  ALTER TABLE "pages_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "pages_rels" DROP COLUMN "industries_id";
  ALTER TABLE "pages_rels" DROP COLUMN "services_id";
  ALTER TABLE "pages_rels" DROP COLUMN "programs_id";
  ALTER TABLE "pages_rels" DROP COLUMN "pages_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hold_until_written";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "glossary_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "courses_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "industries_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "services_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "programs_id";
  ALTER TABLE "_pages_v_rels" DROP COLUMN "pages_id";
  ALTER TABLE "posts_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "posts_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "posts_rels" DROP COLUMN "glossary_id";
  ALTER TABLE "posts_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "posts_rels" DROP COLUMN "documents_id";
  ALTER TABLE "posts_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "posts_rels" DROP COLUMN "courses_id";
  ALTER TABLE "posts_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "posts_rels" DROP COLUMN "industries_id";
  ALTER TABLE "posts_rels" DROP COLUMN "services_id";
  ALTER TABLE "posts_rels" DROP COLUMN "programs_id";
  ALTER TABLE "posts_rels" DROP COLUMN "pages_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "glossary_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "documents_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "courses_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "industries_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "services_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "programs_id";
  ALTER TABLE "_posts_v_rels" DROP COLUMN "pages_id";
  ALTER TABLE "services_rels" DROP COLUMN "posts_id";
  ALTER TABLE "services_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "services_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "services_rels" DROP COLUMN "glossary_id";
  ALTER TABLE "services_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "services_rels" DROP COLUMN "documents_id";
  ALTER TABLE "services_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "services_rels" DROP COLUMN "courses_id";
  ALTER TABLE "services_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "services_rels" DROP COLUMN "industries_id";
  ALTER TABLE "services_rels" DROP COLUMN "services_id";
  ALTER TABLE "services_rels" DROP COLUMN "programs_id";
  ALTER TABLE "services_rels" DROP COLUMN "pages_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "posts_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "glossary_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "calculators_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "documents_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "courses_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "industries_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "services_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "programs_id";
  ALTER TABLE "_services_v_rels" DROP COLUMN "pages_id";
  ALTER TABLE "glossary" DROP COLUMN "has_deadline";
  ALTER TABLE "glossary" DROP COLUMN "valid_from";
  ALTER TABLE "glossary_locales" DROP COLUMN "definition";
  ALTER TABLE "glossary_locales" DROP COLUMN "legal_basis";
  ALTER TABLE "glossary_rels" DROP COLUMN "posts_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "documents_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "courses_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "industries_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "services_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "programs_id";
  ALTER TABLE "glossary_rels" DROP COLUMN "pages_id";
  ALTER TABLE "_glossary_v" DROP COLUMN "version_has_deadline";
  ALTER TABLE "_glossary_v" DROP COLUMN "version_valid_from";
  ALTER TABLE "_glossary_v_locales" DROP COLUMN "version_definition";
  ALTER TABLE "_glossary_v_locales" DROP COLUMN "version_legal_basis";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "posts_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "knowledge_base_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "case_studies_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "documents_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "code_lists_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "courses_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "lessons_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "industries_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "services_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "programs_id";
  ALTER TABLE "_glossary_v_rels" DROP COLUMN "pages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "service_price_groups_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "service_prices_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "form_aliases_id";
  ALTER TABLE "billing" DROP COLUMN "activity_code";
  DROP TYPE "public"."enum_pages_blocks_service_prices_spacing";
  DROP TYPE "public"."enum_pages_blocks_team_section_spacing";
  DROP TYPE "public"."enum_pages_blocks_history_line_spacing";
  DROP TYPE "public"."enum_pages_blocks_company_facts_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_service_prices_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_team_section_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_history_line_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_company_facts_spacing";
  DROP TYPE "public"."enum_service_prices_site";`)
}
