import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Round ten: the prices, the yearly figures and the shorter texts keep
 * their versions, so a change from `pnpm content:import` can be undone.
 *
 * The date in the name is on purpose earlier than the day it was written.
 * The two copy migrations after it write through Payload, and Payload now
 * writes a version with every change, so these tables have to be there
 * before them on a database that has run neither.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum__categories_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__series_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__service_prices_v_version_site" AS ENUM('www', 'intelligence', 'insights');
  CREATE TYPE "public"."enum__testimonials_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__documents_v_version_engine_fields_kind" AS ENUM('text', 'textarea', 'date', 'number');
  CREATE TYPE "public"."enum__documents_v_version_engine_body_kind" AS ENUM('preamble', 'title', 'text', 'point', 'dash', 'plain', 'signature');
  CREATE TYPE "public"."enum__documents_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__documents_v_version_access" AS ENUM('public', 'email', 'subscription');
  CREATE TYPE "public"."enum__calculators_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__calculators_v_version_kind" AS ENUM('neto-bruto', 'pausalni-porez', 'troskovi-prve-godine', 'pdv-prag', 'isplati-li-se', 'kursna-lista', 'test-samostalnosti');
  CREATE TYPE "public"."enum__plans_v_version_period" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__site_settings_v_version_sites_social_network" AS ENUM('linkedin', 'github', 'youtube');
  CREATE TYPE "public"."enum__site_settings_v_version_sites_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__deadlines_v_version_items_profiles" AS ENUM('pausalac', 'preduzetnik-knjige', 'doo', 'employer', 'vat');
  CREATE TYPE "public"."enum__deadlines_v_version_items_recurrence" AS ENUM('monthly', 'quarterly', 'yearly');
  CREATE TABLE "_categories_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__categories_v_version_site" DEFAULT 'www' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_categories_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_series_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__series_v_version_site" DEFAULT 'www' NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_series_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_service_price_groups_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_service_price_groups_v_locales" (
  	"version_title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_service_prices_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_group_id" integer NOT NULL,
  	"version_order" numeric DEFAULT 0,
  	"version_client_price" varchar,
  	"version_regular_price" varchar,
  	"version_online" boolean DEFAULT false,
  	"version_site" "enum__service_prices_v_version_site" DEFAULT 'www' NOT NULL,
  	"version_active" boolean DEFAULT true,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_service_prices_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_unit" varchar,
  	"version_explanation" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__testimonials_v_version_site" DEFAULT 'www' NOT NULL,
  	"version_company" varchar NOT NULL,
  	"version_person" varchar NOT NULL,
  	"version_photo_id" integer,
  	"version_logo_id" integer,
  	"version_consent_given" boolean DEFAULT false NOT NULL,
  	"version_consent_at" timestamp(3) with time zone,
  	"version_placeholder_note" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_testimonials_v_locales" (
  	"version_role" varchar,
  	"version_industry" varchar,
  	"version_quote" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_documents_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_documents_v_version_tags_locales" (
  	"tag" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_documents_v_version_engine_fields" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"kind" "enum__documents_v_version_engine_fields_kind" DEFAULT 'text' NOT NULL,
  	"required" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_documents_v_version_engine_fields_locales" (
  	"label" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_documents_v_version_engine_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum__documents_v_version_engine_body_kind" DEFAULT 'text' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_documents_v_version_engine_body_locales" (
  	"text" varchar NOT NULL,
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_documents_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_documents_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_documents_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__documents_v_version_site" DEFAULT 'www' NOT NULL,
  	"version_placeholder_note" varchar,
  	"version_popular" boolean DEFAULT false,
  	"version_access" "enum__documents_v_version_access" DEFAULT 'public' NOT NULL,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_valid_until" timestamp(3) with time zone,
  	"version_engine_type" varchar,
  	"version_engine_letterhead" boolean DEFAULT true,
  	"version_download_count" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_url" varchar,
  	"version_thumbnail_u_r_l" varchar,
  	"version_filename" varchar,
  	"version_mime_type" varchar,
  	"version_filesize" numeric,
  	"version_width" numeric,
  	"version_height" numeric,
  	"version_focal_x" numeric,
  	"version_focal_y" numeric,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_documents_v_locales" (
  	"version_title" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_description" varchar NOT NULL,
  	"version_sample" varchar,
  	"version_answers" varchar,
  	"version_category" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_documents_v_rels" (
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
  
  CREATE TABLE "_calculators_v_version_inputs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculators_v_version_inputs_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_calculators_v_version_assumptions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculators_v_version_assumptions_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_calculators_v_version_quick_amounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"amount" numeric NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculators_v_version_criteria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculators_v_version_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculators_v_version_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculators_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__calculators_v_version_site" DEFAULT 'www' NOT NULL,
  	"version_placeholder_note" varchar,
  	"version_kind" "enum__calculators_v_version_kind" NOT NULL,
  	"version_popular" boolean DEFAULT false,
  	"version_fail_threshold" numeric DEFAULT 5,
  	"version_parameters_by_year" jsonb,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_calculators_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_description" varchar NOT NULL,
  	"version_sample" varchar,
  	"version_answers" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_calculators_v_rels" (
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
  
  CREATE TABLE "_course_modules_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_course_id" integer NOT NULL,
  	"version_order" numeric DEFAULT 1,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_course_modules_v_locales" (
  	"version_title" varchar NOT NULL,
  	"version_summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_live_sessions_v_version_attendance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"present" boolean DEFAULT true,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_live_sessions_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_course_id" integer NOT NULL,
  	"version_starts_at" timestamp(3) with time zone NOT NULL,
  	"version_ends_at" timestamp(3) with time zone,
  	"version_join_link" varchar,
  	"version_meet_event_id" varchar,
  	"version_recording_lesson_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_live_sessions_v_locales" (
  	"version_title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_authors_v_version_licenses" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"number" varchar,
  	"issuer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_authors_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_photo_id" integer,
  	"version_linkedin" varchar,
  	"version_email" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_authors_v_locales" (
  	"version_slug" varchar NOT NULL,
  	"version_title" varchar,
  	"version_answer_title" varchar,
  	"version_bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_plans_v_version_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_plans_v_version_features_locales" (
  	"item" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_plans_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_price" numeric NOT NULL,
  	"version_period" "enum__plans_v_version_period" DEFAULT 'month' NOT NULL,
  	"version_active" boolean DEFAULT true,
  	"version_most_chosen" boolean DEFAULT false,
  	"version_coming_later" boolean DEFAULT false,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_plans_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_description" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_holidays_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_date" timestamp(3) with time zone NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_holidays_v_locales" (
  	"version_name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_instructors_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_photo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_instructors_v_locales" (
  	"version_slug" varchar NOT NULL,
  	"version_title" varchar,
  	"version_bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_sites_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"covers" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sites_nav_locales" (
  	"label" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_sites_footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"covers" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sites_footer_columns_links_locales" (
  	"label" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_sites_footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sites_footer_columns_locales" (
  	"heading" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v_version_sites_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"network" "enum__site_settings_v_version_sites_social_network" NOT NULL,
  	"url" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum__site_settings_v_version_sites_site" NOT NULL,
  	"contact_email" varchar DEFAULT 'office@konfirs.com' NOT NULL,
  	"contact_company_name" varchar DEFAULT 'Konfirs d.o.o. Beograd',
  	"contact_address" varchar,
  	"contact_pib" varchar,
  	"contact_mb" varchar,
  	"default_og_image_id" integer,
  	"announcement_enabled" boolean DEFAULT false,
  	"announcement_href" varchar,
  	"announcement_until" timestamp(3) with time zone,
  	"command_palette" boolean DEFAULT false,
  	"primary_cta_href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sites_locales" (
  	"tagline" varchar,
  	"contact_note" varchar,
  	"announcement_text" varchar,
  	"primary_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_calculator_parameters_v_version_years_flat_tax_coefficients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"value" numeric NOT NULL,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculator_parameters_v_version_years_flat_tax_coefficients_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_calc_activity_v" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"coefficient" numeric NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calc_activity_v_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_calculator_parameters_v_version_years_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"value" numeric NOT NULL,
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculator_parameters_v_version_years_values_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_calculator_parameters_v_version_years" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"year" numeric NOT NULL,
  	"valid_from" timestamp(3) with time zone NOT NULL,
  	"confirmed" boolean DEFAULT false,
  	"salary_minimum_base" numeric,
  	"salary_maximum_base" numeric,
  	"salary_tax_free_amount" numeric,
  	"salary_income_tax_rate" numeric,
  	"salary_pension_employee" numeric,
  	"salary_pension_employer" numeric,
  	"salary_health_employee" numeric,
  	"salary_health_employer" numeric,
  	"salary_unemployment_employee" numeric,
  	"vat_registration_threshold" numeric,
  	"vat_standard_rate" numeric,
  	"vat_reduced_rate" numeric,
  	"flat_tax_revenue_limit" numeric,
  	"formation_apr_fee_doo" numeric,
  	"formation_apr_fee_entrepreneur" numeric,
  	"formation_minimum_capital" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_calculator_parameters_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_deadlines_v_version_items_profiles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__deadlines_v_version_items_profiles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_deadlines_v_version_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"recurrence" "enum__deadlines_v_version_items_recurrence" DEFAULT 'monthly' NOT NULL,
  	"day_of_month" numeric NOT NULL,
  	"month" numeric,
  	"form_name" varchar,
  	"link" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_deadlines_v_version_items_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"authority" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_deadlines_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_billing_v_version_accounts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"bank" varchar,
  	"number" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_billing_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_company_name" varchar DEFAULT 'Konfirs d.o.o. Beograd',
  	"version_address" varchar,
  	"version_city" varchar,
  	"version_pib" varchar,
  	"version_mb" varchar,
  	"version_activity_code" varchar,
  	"version_vat_registered" boolean DEFAULT false,
  	"version_bank_name" varchar,
  	"version_bank_account" varchar,
  	"version_payment_code" varchar DEFAULT '221',
  	"version_valid_days" numeric DEFAULT 8,
  	"version_purpose" varchar DEFAULT 'Pretplata',
  	"version_signatory" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_billing_v_locales" (
  	"version_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_academy_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_retention_days" numeric,
  	"version_signature_name" varchar DEFAULT 'Veljko Stanojević',
  	"version_signature_title" varchar DEFAULT 'ovlašćeni računovođa',
  	"version_membership_number" varchar DEFAULT '008461',
  	"version_sender_email" varchar DEFAULT 'office@konfirs.com',
  	"version_fiscal_line" varchar DEFAULT 'Fiskalni račun šaljemo na ovu e-adresu.',
  	"version_place" varchar DEFAULT 'Beograd',
  	"version_lecturer" varchar DEFAULT 'Veljko Stanojević, ovlašćeni računovođa',
  	"version_number_prefix" varchar DEFAULT 'KA',
  	"version_potvrda_numbered" boolean DEFAULT true,
  	"version_signature_box" boolean DEFAULT false,
  	"version_linkedin_organisation_id" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_academy_v_locales" (
  	"version_proctoring_consent" varchar,
  	"version_proctoring_privacy" varchar,
  	"version_refund_terms" varchar,
  	"version_signing_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_document_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_free_without_account" numeric DEFAULT 1 NOT NULL,
  	"version_free_with_account" numeric DEFAULT 0 NOT NULL,
  	"version_window_days" numeric DEFAULT 30 NOT NULL,
  	"version_footer_show" boolean DEFAULT true,
  	"version_footer_line" varchar DEFAULT 'Napravljeno na konfirs.com',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_document_settings_v_locales" (
  	"version_locked_message" varchar DEFAULT 'Za sledeće dokumente potrebna je pretplata.' NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_document_settings_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer
  );
  
  ALTER TABLE "_categories_v" ADD CONSTRAINT "_categories_v_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_categories_v_locales" ADD CONSTRAINT "_categories_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_series_v" ADD CONSTRAINT "_series_v_parent_id_series_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_series_v_locales" ADD CONSTRAINT "_series_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_series_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_service_price_groups_v" ADD CONSTRAINT "_service_price_groups_v_parent_id_service_price_groups_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."service_price_groups"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_service_price_groups_v_locales" ADD CONSTRAINT "_service_price_groups_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_service_price_groups_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_service_prices_v" ADD CONSTRAINT "_service_prices_v_parent_id_service_prices_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."service_prices"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_service_prices_v" ADD CONSTRAINT "_service_prices_v_version_group_id_service_price_groups_id_fk" FOREIGN KEY ("version_group_id") REFERENCES "public"."service_price_groups"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_service_prices_v_locales" ADD CONSTRAINT "_service_prices_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_service_prices_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v_locales" ADD CONSTRAINT "_testimonials_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_testimonials_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_tags" ADD CONSTRAINT "_documents_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_tags_locales" ADD CONSTRAINT "_documents_v_version_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v_version_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_engine_fields" ADD CONSTRAINT "_documents_v_version_engine_fields_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_engine_fields_locales" ADD CONSTRAINT "_documents_v_version_engine_fields_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v_version_engine_fields"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_engine_body" ADD CONSTRAINT "_documents_v_version_engine_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_engine_body_locales" ADD CONSTRAINT "_documents_v_version_engine_body_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v_version_engine_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_keywords" ADD CONSTRAINT "_documents_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_version_questions" ADD CONSTRAINT "_documents_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v" ADD CONSTRAINT "_documents_v_parent_id_documents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_documents_v_locales" ADD CONSTRAINT "_documents_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_documents_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_documents_v_rels" ADD CONSTRAINT "_documents_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_inputs" ADD CONSTRAINT "_calculators_v_version_inputs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_inputs_locales" ADD CONSTRAINT "_calculators_v_version_inputs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v_version_inputs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_assumptions" ADD CONSTRAINT "_calculators_v_version_assumptions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_assumptions_locales" ADD CONSTRAINT "_calculators_v_version_assumptions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v_version_assumptions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_quick_amounts" ADD CONSTRAINT "_calculators_v_version_quick_amounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_criteria" ADD CONSTRAINT "_calculators_v_version_criteria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_keywords" ADD CONSTRAINT "_calculators_v_version_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_version_questions" ADD CONSTRAINT "_calculators_v_version_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v" ADD CONSTRAINT "_calculators_v_parent_id_calculators_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."calculators"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_calculators_v" ADD CONSTRAINT "_calculators_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_calculators_v_locales" ADD CONSTRAINT "_calculators_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_calculators_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_programs_fk" FOREIGN KEY ("programs_id") REFERENCES "public"."programs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculators_v_rels" ADD CONSTRAINT "_calculators_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_course_modules_v" ADD CONSTRAINT "_course_modules_v_parent_id_course_modules_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."course_modules"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_course_modules_v" ADD CONSTRAINT "_course_modules_v_version_course_id_courses_id_fk" FOREIGN KEY ("version_course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_course_modules_v_locales" ADD CONSTRAINT "_course_modules_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_course_modules_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_sessions_v_version_attendance" ADD CONSTRAINT "_live_sessions_v_version_attendance_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v_version_attendance" ADD CONSTRAINT "_live_sessions_v_version_attendance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_live_sessions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_parent_id_live_sessions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."live_sessions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_version_course_id_courses_id_fk" FOREIGN KEY ("version_course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v" ADD CONSTRAINT "_live_sessions_v_version_recording_lesson_id_lessons_id_fk" FOREIGN KEY ("version_recording_lesson_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_live_sessions_v_locales" ADD CONSTRAINT "_live_sessions_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_live_sessions_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_authors_v_version_licenses" ADD CONSTRAINT "_authors_v_version_licenses_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_authors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_authors_v" ADD CONSTRAINT "_authors_v_parent_id_authors_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_authors_v" ADD CONSTRAINT "_authors_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_authors_v_locales" ADD CONSTRAINT "_authors_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_authors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_plans_v_version_features" ADD CONSTRAINT "_plans_v_version_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_plans_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_plans_v_version_features_locales" ADD CONSTRAINT "_plans_v_version_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_plans_v_version_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_plans_v" ADD CONSTRAINT "_plans_v_parent_id_plans_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_plans_v_locales" ADD CONSTRAINT "_plans_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_plans_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_holidays_v" ADD CONSTRAINT "_holidays_v_parent_id_holidays_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."holidays"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_holidays_v_locales" ADD CONSTRAINT "_holidays_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_holidays_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_instructors_v" ADD CONSTRAINT "_instructors_v_parent_id_instructors_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."instructors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_instructors_v" ADD CONSTRAINT "_instructors_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_instructors_v_locales" ADD CONSTRAINT "_instructors_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_instructors_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_nav" ADD CONSTRAINT "_site_settings_v_version_sites_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_nav_locales" ADD CONSTRAINT "_site_settings_v_version_sites_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_footer_columns_links" ADD CONSTRAINT "_site_settings_v_version_sites_footer_columns_links_d551a4c5_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_footer_columns_links_locales" ADD CONSTRAINT "_site_settings_v_version_sites_footer_columns_links_local_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites_footer_columns_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_footer_columns" ADD CONSTRAINT "_site_settings_v_version_sites_footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_footer_columns_locales" ADD CONSTRAINT "_site_settings_v_version_sites_footer_columns_locales_par_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_social" ADD CONSTRAINT "_site_settings_v_version_sites_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites" ADD CONSTRAINT "_site_settings_v_version_sites_default_og_image_id_media_id_fk" FOREIGN KEY ("default_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites" ADD CONSTRAINT "_site_settings_v_version_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sites_locales" ADD CONSTRAINT "_site_settings_v_version_sites_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v_version_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculator_parameters_v_version_years_flat_tax_coefficients" ADD CONSTRAINT "_calculator_parameters_v_version_years_flat_tax_coe_0b42edd2_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculator_parameters_v_version_years"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculator_parameters_v_version_years_flat_tax_coefficients_locales" ADD CONSTRAINT "_calculator_parameters_v_version_years_flat_tax_coefficie_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculator_parameters_v_version_years_flat_tax_coefficients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calc_activity_v" ADD CONSTRAINT "_calc_activity_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculator_parameters_v_version_years"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calc_activity_v_locales" ADD CONSTRAINT "_calc_activity_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calc_activity_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculator_parameters_v_version_years_values" ADD CONSTRAINT "_calculator_parameters_v_version_years_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculator_parameters_v_version_years"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculator_parameters_v_version_years_values_locales" ADD CONSTRAINT "_calculator_parameters_v_version_years_values_locales_par_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculator_parameters_v_version_years_values"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_calculator_parameters_v_version_years" ADD CONSTRAINT "_calculator_parameters_v_version_years_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_calculator_parameters_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_deadlines_v_version_items_profiles" ADD CONSTRAINT "_deadlines_v_version_items_profiles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_deadlines_v_version_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_deadlines_v_version_items" ADD CONSTRAINT "_deadlines_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_deadlines_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_deadlines_v_version_items_locales" ADD CONSTRAINT "_deadlines_v_version_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_deadlines_v_version_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_billing_v_version_accounts" ADD CONSTRAINT "_billing_v_version_accounts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_billing_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_billing_v_locales" ADD CONSTRAINT "_billing_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_billing_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_academy_v_locales" ADD CONSTRAINT "_academy_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_academy_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_document_settings_v_locales" ADD CONSTRAINT "_document_settings_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_document_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_document_settings_v_rels" ADD CONSTRAINT "_document_settings_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_document_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_document_settings_v_rels" ADD CONSTRAINT "_document_settings_v_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_categories_v_parent_idx" ON "_categories_v" USING btree ("parent_id");
  CREATE INDEX "_categories_v_version_version_site_idx" ON "_categories_v" USING btree ("version_site");
  CREATE INDEX "_categories_v_version_version_updated_at_idx" ON "_categories_v" USING btree ("version_updated_at");
  CREATE INDEX "_categories_v_version_version_created_at_idx" ON "_categories_v" USING btree ("version_created_at");
  CREATE INDEX "_categories_v_created_at_idx" ON "_categories_v" USING btree ("created_at");
  CREATE INDEX "_categories_v_updated_at_idx" ON "_categories_v" USING btree ("updated_at");
  CREATE INDEX "_categories_v_version_version_slug_idx" ON "_categories_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_categories_v_locales_locale_parent_id_unique" ON "_categories_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_categories_v_locales_parent_id_idx" ON "_categories_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_series_v_parent_idx" ON "_series_v" USING btree ("parent_id");
  CREATE INDEX "_series_v_version_version_site_idx" ON "_series_v" USING btree ("version_site");
  CREATE INDEX "_series_v_version_version_updated_at_idx" ON "_series_v" USING btree ("version_updated_at");
  CREATE INDEX "_series_v_version_version_created_at_idx" ON "_series_v" USING btree ("version_created_at");
  CREATE INDEX "_series_v_created_at_idx" ON "_series_v" USING btree ("created_at");
  CREATE INDEX "_series_v_updated_at_idx" ON "_series_v" USING btree ("updated_at");
  CREATE INDEX "_series_v_version_version_slug_idx" ON "_series_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_series_v_locales_locale_parent_id_unique" ON "_series_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_series_v_locales_parent_id_idx" ON "_series_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_service_price_groups_v_parent_idx" ON "_service_price_groups_v" USING btree ("parent_id");
  CREATE INDEX "_service_price_groups_v_version_version_updated_at_idx" ON "_service_price_groups_v" USING btree ("version_updated_at");
  CREATE INDEX "_service_price_groups_v_version_version_created_at_idx" ON "_service_price_groups_v" USING btree ("version_created_at");
  CREATE INDEX "_service_price_groups_v_created_at_idx" ON "_service_price_groups_v" USING btree ("created_at");
  CREATE INDEX "_service_price_groups_v_updated_at_idx" ON "_service_price_groups_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_service_price_groups_v_locales_locale_parent_id_unique" ON "_service_price_groups_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_service_price_groups_v_locales_parent_id_idx" ON "_service_price_groups_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_service_prices_v_parent_idx" ON "_service_prices_v" USING btree ("parent_id");
  CREATE INDEX "_service_prices_v_version_version_group_idx" ON "_service_prices_v" USING btree ("version_group_id");
  CREATE INDEX "_service_prices_v_version_version_updated_at_idx" ON "_service_prices_v" USING btree ("version_updated_at");
  CREATE INDEX "_service_prices_v_version_version_created_at_idx" ON "_service_prices_v" USING btree ("version_created_at");
  CREATE INDEX "_service_prices_v_created_at_idx" ON "_service_prices_v" USING btree ("created_at");
  CREATE INDEX "_service_prices_v_updated_at_idx" ON "_service_prices_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_service_prices_v_locales_locale_parent_id_unique" ON "_service_prices_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_service_prices_v_locales_parent_id_idx" ON "_service_prices_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version_site_idx" ON "_testimonials_v" USING btree ("version_site");
  CREATE INDEX "_testimonials_v_version_version_photo_idx" ON "_testimonials_v" USING btree ("version_photo_id");
  CREATE INDEX "_testimonials_v_version_version_logo_idx" ON "_testimonials_v" USING btree ("version_logo_id");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_testimonials_v_locales_locale_parent_id_unique" ON "_testimonials_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_testimonials_v_locales_parent_id_idx" ON "_testimonials_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_tags_order_idx" ON "_documents_v_version_tags" USING btree ("_order");
  CREATE INDEX "_documents_v_version_tags_parent_id_idx" ON "_documents_v_version_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_documents_v_version_tags_locales_locale_parent_id_unique" ON "_documents_v_version_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_documents_v_version_tags_locales_parent_id_idx" ON "_documents_v_version_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_engine_fields_order_idx" ON "_documents_v_version_engine_fields" USING btree ("_order");
  CREATE INDEX "_documents_v_version_engine_fields_parent_id_idx" ON "_documents_v_version_engine_fields" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_documents_v_version_engine_fields_locales_locale_parent_id_" ON "_documents_v_version_engine_fields_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_documents_v_version_engine_fields_locales_parent_id_idx" ON "_documents_v_version_engine_fields_locales" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_engine_body_order_idx" ON "_documents_v_version_engine_body" USING btree ("_order");
  CREATE INDEX "_documents_v_version_engine_body_parent_id_idx" ON "_documents_v_version_engine_body" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_documents_v_version_engine_body_locales_locale_parent_id_un" ON "_documents_v_version_engine_body_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_documents_v_version_engine_body_locales_parent_id_idx" ON "_documents_v_version_engine_body_locales" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_keywords_order_idx" ON "_documents_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_documents_v_version_keywords_parent_id_idx" ON "_documents_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_keywords_locale_idx" ON "_documents_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_documents_v_version_questions_order_idx" ON "_documents_v_version_questions" USING btree ("_order");
  CREATE INDEX "_documents_v_version_questions_parent_id_idx" ON "_documents_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_version_questions_locale_idx" ON "_documents_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_documents_v_parent_idx" ON "_documents_v" USING btree ("parent_id");
  CREATE INDEX "_documents_v_version_version_site_idx" ON "_documents_v" USING btree ("version_site");
  CREATE INDEX "_documents_v_version_version_access_idx" ON "_documents_v" USING btree ("version_access");
  CREATE INDEX "_documents_v_version_version_updated_at_idx" ON "_documents_v" USING btree ("version_updated_at");
  CREATE INDEX "_documents_v_version_version_created_at_idx" ON "_documents_v" USING btree ("version_created_at");
  CREATE INDEX "_documents_v_version_version_filename_idx" ON "_documents_v" USING btree ("version_filename");
  CREATE INDEX "_documents_v_created_at_idx" ON "_documents_v" USING btree ("created_at");
  CREATE INDEX "_documents_v_updated_at_idx" ON "_documents_v" USING btree ("updated_at");
  CREATE INDEX "_documents_v_version_version_slug_idx" ON "_documents_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "_documents_v_version_version_category_idx" ON "_documents_v_locales" USING btree ("version_category","_locale");
  CREATE UNIQUE INDEX "_documents_v_locales_locale_parent_id_unique" ON "_documents_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_documents_v_locales_parent_id_idx" ON "_documents_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_documents_v_rels_order_idx" ON "_documents_v_rels" USING btree ("order");
  CREATE INDEX "_documents_v_rels_parent_idx" ON "_documents_v_rels" USING btree ("parent_id");
  CREATE INDEX "_documents_v_rels_path_idx" ON "_documents_v_rels" USING btree ("path");
  CREATE INDEX "_documents_v_rels_posts_id_idx" ON "_documents_v_rels" USING btree ("posts_id");
  CREATE INDEX "_documents_v_rels_knowledge_base_id_idx" ON "_documents_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_documents_v_rels_case_studies_id_idx" ON "_documents_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_documents_v_rels_glossary_id_idx" ON "_documents_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_documents_v_rels_calculators_id_idx" ON "_documents_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_documents_v_rels_documents_id_idx" ON "_documents_v_rels" USING btree ("documents_id");
  CREATE INDEX "_documents_v_rels_code_lists_id_idx" ON "_documents_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_documents_v_rels_courses_id_idx" ON "_documents_v_rels" USING btree ("courses_id");
  CREATE INDEX "_documents_v_rels_lessons_id_idx" ON "_documents_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_documents_v_rels_industries_id_idx" ON "_documents_v_rels" USING btree ("industries_id");
  CREATE INDEX "_documents_v_rels_services_id_idx" ON "_documents_v_rels" USING btree ("services_id");
  CREATE INDEX "_documents_v_rels_programs_id_idx" ON "_documents_v_rels" USING btree ("programs_id");
  CREATE INDEX "_documents_v_rels_pages_id_idx" ON "_documents_v_rels" USING btree ("pages_id");
  CREATE INDEX "_calculators_v_version_inputs_order_idx" ON "_calculators_v_version_inputs" USING btree ("_order");
  CREATE INDEX "_calculators_v_version_inputs_parent_id_idx" ON "_calculators_v_version_inputs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_calculators_v_version_inputs_locales_locale_parent_id_uniqu" ON "_calculators_v_version_inputs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_calculators_v_version_inputs_locales_parent_id_idx" ON "_calculators_v_version_inputs_locales" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_version_assumptions_order_idx" ON "_calculators_v_version_assumptions" USING btree ("_order");
  CREATE INDEX "_calculators_v_version_assumptions_parent_id_idx" ON "_calculators_v_version_assumptions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_calculators_v_version_assumptions_locales_locale_parent_id_" ON "_calculators_v_version_assumptions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_calculators_v_version_assumptions_locales_parent_id_idx" ON "_calculators_v_version_assumptions_locales" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_version_quick_amounts_order_idx" ON "_calculators_v_version_quick_amounts" USING btree ("_order");
  CREATE INDEX "_calculators_v_version_quick_amounts_parent_id_idx" ON "_calculators_v_version_quick_amounts" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_version_criteria_order_idx" ON "_calculators_v_version_criteria" USING btree ("_order");
  CREATE INDEX "_calculators_v_version_criteria_parent_id_idx" ON "_calculators_v_version_criteria" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_version_criteria_locale_idx" ON "_calculators_v_version_criteria" USING btree ("_locale");
  CREATE INDEX "_calculators_v_version_keywords_order_idx" ON "_calculators_v_version_keywords" USING btree ("_order");
  CREATE INDEX "_calculators_v_version_keywords_parent_id_idx" ON "_calculators_v_version_keywords" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_version_keywords_locale_idx" ON "_calculators_v_version_keywords" USING btree ("_locale");
  CREATE INDEX "_calculators_v_version_questions_order_idx" ON "_calculators_v_version_questions" USING btree ("_order");
  CREATE INDEX "_calculators_v_version_questions_parent_id_idx" ON "_calculators_v_version_questions" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_version_questions_locale_idx" ON "_calculators_v_version_questions" USING btree ("_locale");
  CREATE INDEX "_calculators_v_parent_idx" ON "_calculators_v" USING btree ("parent_id");
  CREATE INDEX "_calculators_v_version_version_site_idx" ON "_calculators_v" USING btree ("version_site");
  CREATE INDEX "_calculators_v_version_seo_version_seo_og_image_idx" ON "_calculators_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_calculators_v_version_version_updated_at_idx" ON "_calculators_v" USING btree ("version_updated_at");
  CREATE INDEX "_calculators_v_version_version_created_at_idx" ON "_calculators_v" USING btree ("version_created_at");
  CREATE INDEX "_calculators_v_created_at_idx" ON "_calculators_v" USING btree ("created_at");
  CREATE INDEX "_calculators_v_updated_at_idx" ON "_calculators_v" USING btree ("updated_at");
  CREATE INDEX "_calculators_v_version_version_slug_idx" ON "_calculators_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_calculators_v_locales_locale_parent_id_unique" ON "_calculators_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_calculators_v_locales_parent_id_idx" ON "_calculators_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_calculators_v_rels_order_idx" ON "_calculators_v_rels" USING btree ("order");
  CREATE INDEX "_calculators_v_rels_parent_idx" ON "_calculators_v_rels" USING btree ("parent_id");
  CREATE INDEX "_calculators_v_rels_path_idx" ON "_calculators_v_rels" USING btree ("path");
  CREATE INDEX "_calculators_v_rels_posts_id_idx" ON "_calculators_v_rels" USING btree ("posts_id");
  CREATE INDEX "_calculators_v_rels_knowledge_base_id_idx" ON "_calculators_v_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "_calculators_v_rels_case_studies_id_idx" ON "_calculators_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "_calculators_v_rels_glossary_id_idx" ON "_calculators_v_rels" USING btree ("glossary_id");
  CREATE INDEX "_calculators_v_rels_calculators_id_idx" ON "_calculators_v_rels" USING btree ("calculators_id");
  CREATE INDEX "_calculators_v_rels_documents_id_idx" ON "_calculators_v_rels" USING btree ("documents_id");
  CREATE INDEX "_calculators_v_rels_code_lists_id_idx" ON "_calculators_v_rels" USING btree ("code_lists_id");
  CREATE INDEX "_calculators_v_rels_courses_id_idx" ON "_calculators_v_rels" USING btree ("courses_id");
  CREATE INDEX "_calculators_v_rels_lessons_id_idx" ON "_calculators_v_rels" USING btree ("lessons_id");
  CREATE INDEX "_calculators_v_rels_industries_id_idx" ON "_calculators_v_rels" USING btree ("industries_id");
  CREATE INDEX "_calculators_v_rels_services_id_idx" ON "_calculators_v_rels" USING btree ("services_id");
  CREATE INDEX "_calculators_v_rels_programs_id_idx" ON "_calculators_v_rels" USING btree ("programs_id");
  CREATE INDEX "_calculators_v_rels_pages_id_idx" ON "_calculators_v_rels" USING btree ("pages_id");
  CREATE INDEX "_course_modules_v_parent_idx" ON "_course_modules_v" USING btree ("parent_id");
  CREATE INDEX "_course_modules_v_version_version__order_idx" ON "_course_modules_v" USING btree ("version__order");
  CREATE INDEX "_course_modules_v_version_version_course_idx" ON "_course_modules_v" USING btree ("version_course_id");
  CREATE INDEX "_course_modules_v_version_version_updated_at_idx" ON "_course_modules_v" USING btree ("version_updated_at");
  CREATE INDEX "_course_modules_v_version_version_created_at_idx" ON "_course_modules_v" USING btree ("version_created_at");
  CREATE INDEX "_course_modules_v_created_at_idx" ON "_course_modules_v" USING btree ("created_at");
  CREATE INDEX "_course_modules_v_updated_at_idx" ON "_course_modules_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_course_modules_v_locales_locale_parent_id_unique" ON "_course_modules_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_course_modules_v_locales_parent_id_idx" ON "_course_modules_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_live_sessions_v_version_attendance_order_idx" ON "_live_sessions_v_version_attendance" USING btree ("_order");
  CREATE INDEX "_live_sessions_v_version_attendance_parent_id_idx" ON "_live_sessions_v_version_attendance" USING btree ("_parent_id");
  CREATE INDEX "_live_sessions_v_version_attendance_user_idx" ON "_live_sessions_v_version_attendance" USING btree ("user_id");
  CREATE INDEX "_live_sessions_v_parent_idx" ON "_live_sessions_v" USING btree ("parent_id");
  CREATE INDEX "_live_sessions_v_version_version_course_idx" ON "_live_sessions_v" USING btree ("version_course_id");
  CREATE INDEX "_live_sessions_v_version_version_recording_lesson_idx" ON "_live_sessions_v" USING btree ("version_recording_lesson_id");
  CREATE INDEX "_live_sessions_v_version_version_updated_at_idx" ON "_live_sessions_v" USING btree ("version_updated_at");
  CREATE INDEX "_live_sessions_v_version_version_created_at_idx" ON "_live_sessions_v" USING btree ("version_created_at");
  CREATE INDEX "_live_sessions_v_created_at_idx" ON "_live_sessions_v" USING btree ("created_at");
  CREATE INDEX "_live_sessions_v_updated_at_idx" ON "_live_sessions_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_live_sessions_v_locales_locale_parent_id_unique" ON "_live_sessions_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_live_sessions_v_locales_parent_id_idx" ON "_live_sessions_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_authors_v_version_licenses_order_idx" ON "_authors_v_version_licenses" USING btree ("_order");
  CREATE INDEX "_authors_v_version_licenses_parent_id_idx" ON "_authors_v_version_licenses" USING btree ("_parent_id");
  CREATE INDEX "_authors_v_parent_idx" ON "_authors_v" USING btree ("parent_id");
  CREATE INDEX "_authors_v_version_version_photo_idx" ON "_authors_v" USING btree ("version_photo_id");
  CREATE INDEX "_authors_v_version_version_updated_at_idx" ON "_authors_v" USING btree ("version_updated_at");
  CREATE INDEX "_authors_v_version_version_created_at_idx" ON "_authors_v" USING btree ("version_created_at");
  CREATE INDEX "_authors_v_created_at_idx" ON "_authors_v" USING btree ("created_at");
  CREATE INDEX "_authors_v_updated_at_idx" ON "_authors_v" USING btree ("updated_at");
  CREATE INDEX "_authors_v_version_version_slug_idx" ON "_authors_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_authors_v_locales_locale_parent_id_unique" ON "_authors_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_authors_v_locales_parent_id_idx" ON "_authors_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_plans_v_version_features_order_idx" ON "_plans_v_version_features" USING btree ("_order");
  CREATE INDEX "_plans_v_version_features_parent_id_idx" ON "_plans_v_version_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_plans_v_version_features_locales_locale_parent_id_unique" ON "_plans_v_version_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_plans_v_version_features_locales_parent_id_idx" ON "_plans_v_version_features_locales" USING btree ("_parent_id");
  CREATE INDEX "_plans_v_parent_idx" ON "_plans_v" USING btree ("parent_id");
  CREATE INDEX "_plans_v_version_version_updated_at_idx" ON "_plans_v" USING btree ("version_updated_at");
  CREATE INDEX "_plans_v_version_version_created_at_idx" ON "_plans_v" USING btree ("version_created_at");
  CREATE INDEX "_plans_v_created_at_idx" ON "_plans_v" USING btree ("created_at");
  CREATE INDEX "_plans_v_updated_at_idx" ON "_plans_v" USING btree ("updated_at");
  CREATE INDEX "_plans_v_version_version_slug_idx" ON "_plans_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_plans_v_locales_locale_parent_id_unique" ON "_plans_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_plans_v_locales_parent_id_idx" ON "_plans_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_holidays_v_parent_idx" ON "_holidays_v" USING btree ("parent_id");
  CREATE INDEX "_holidays_v_version_version_date_idx" ON "_holidays_v" USING btree ("version_date");
  CREATE INDEX "_holidays_v_version_version_updated_at_idx" ON "_holidays_v" USING btree ("version_updated_at");
  CREATE INDEX "_holidays_v_version_version_created_at_idx" ON "_holidays_v" USING btree ("version_created_at");
  CREATE INDEX "_holidays_v_created_at_idx" ON "_holidays_v" USING btree ("created_at");
  CREATE INDEX "_holidays_v_updated_at_idx" ON "_holidays_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_holidays_v_locales_locale_parent_id_unique" ON "_holidays_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_holidays_v_locales_parent_id_idx" ON "_holidays_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_instructors_v_parent_idx" ON "_instructors_v" USING btree ("parent_id");
  CREATE INDEX "_instructors_v_version_version_photo_idx" ON "_instructors_v" USING btree ("version_photo_id");
  CREATE INDEX "_instructors_v_version_version_updated_at_idx" ON "_instructors_v" USING btree ("version_updated_at");
  CREATE INDEX "_instructors_v_version_version_created_at_idx" ON "_instructors_v" USING btree ("version_created_at");
  CREATE INDEX "_instructors_v_created_at_idx" ON "_instructors_v" USING btree ("created_at");
  CREATE INDEX "_instructors_v_updated_at_idx" ON "_instructors_v" USING btree ("updated_at");
  CREATE INDEX "_instructors_v_version_version_slug_idx" ON "_instructors_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_instructors_v_locales_locale_parent_id_unique" ON "_instructors_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_instructors_v_locales_parent_id_idx" ON "_instructors_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_nav_order_idx" ON "_site_settings_v_version_sites_nav" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_nav_parent_id_idx" ON "_site_settings_v_version_sites_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_settings_v_version_sites_nav_locales_locale_parent_id_" ON "_site_settings_v_version_sites_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_nav_locales_parent_id_idx" ON "_site_settings_v_version_sites_nav_locales" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_footer_columns_links_order_idx" ON "_site_settings_v_version_sites_footer_columns_links" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_footer_columns_link_8aeb7115_idx" ON "_site_settings_v_version_sites_footer_columns_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_settings_v_version_sites_footer_columns_links_locales_" ON "_site_settings_v_version_sites_footer_columns_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_footer_columns_links_loca_idx" ON "_site_settings_v_version_sites_footer_columns_links_locales" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_footer_columns_order_idx" ON "_site_settings_v_version_sites_footer_columns" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_footer_columns_parent_id_idx" ON "_site_settings_v_version_sites_footer_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_site_settings_v_version_sites_footer_columns_locales_locale" ON "_site_settings_v_version_sites_footer_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_footer_columns_locales_pa_idx" ON "_site_settings_v_version_sites_footer_columns_locales" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_social_order_idx" ON "_site_settings_v_version_sites_social" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_social_parent_id_idx" ON "_site_settings_v_version_sites_social" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_order_idx" ON "_site_settings_v_version_sites" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sites_parent_id_idx" ON "_site_settings_v_version_sites" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_default_og_image_idx" ON "_site_settings_v_version_sites" USING btree ("default_og_image_id");
  CREATE UNIQUE INDEX "_site_settings_v_version_sites_locales_locale_parent_id_uniq" ON "_site_settings_v_version_sites_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_site_settings_v_version_sites_locales_parent_id_idx" ON "_site_settings_v_version_sites_locales" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX "_calculator_parameters_v_version_years_flat_tax_co_e2d6661c_idx" ON "_calculator_parameters_v_version_years_flat_tax_coefficients" USING btree ("_order");
  CREATE INDEX "_calculator_parameters_v_version_years_flat_tax_co_0791c98c_idx" ON "_calculator_parameters_v_version_years_flat_tax_coefficients" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_calculator_parameters_v_version_years_flat_tax_coefficien_1" ON "_calculator_parameters_v_version_years_flat_tax_coefficients_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_calculator_parameters_v_version_years_flat_tax_coeffici_idx" ON "_calculator_parameters_v_version_years_flat_tax_coefficients_locales" USING btree ("_parent_id");
  CREATE INDEX "_calc_activity_v_order_idx" ON "_calc_activity_v" USING btree ("_order");
  CREATE INDEX "_calc_activity_v_parent_id_idx" ON "_calc_activity_v" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_calc_activity_v_locales_locale_parent_id_unique" ON "_calc_activity_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_calc_activity_v_locales_parent_id_idx" ON "_calc_activity_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_calculator_parameters_v_version_years_values_order_idx" ON "_calculator_parameters_v_version_years_values" USING btree ("_order");
  CREATE INDEX "_calculator_parameters_v_version_years_values_parent_id_idx" ON "_calculator_parameters_v_version_years_values" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_calculator_parameters_v_version_years_values_locales_locale" ON "_calculator_parameters_v_version_years_values_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_calculator_parameters_v_version_years_values_locales_pa_idx" ON "_calculator_parameters_v_version_years_values_locales" USING btree ("_parent_id");
  CREATE INDEX "_calculator_parameters_v_version_years_order_idx" ON "_calculator_parameters_v_version_years" USING btree ("_order");
  CREATE INDEX "_calculator_parameters_v_version_years_parent_id_idx" ON "_calculator_parameters_v_version_years" USING btree ("_parent_id");
  CREATE INDEX "_calculator_parameters_v_created_at_idx" ON "_calculator_parameters_v" USING btree ("created_at");
  CREATE INDEX "_calculator_parameters_v_updated_at_idx" ON "_calculator_parameters_v" USING btree ("updated_at");
  CREATE INDEX "_deadlines_v_version_items_profiles_order_idx" ON "_deadlines_v_version_items_profiles" USING btree ("order");
  CREATE INDEX "_deadlines_v_version_items_profiles_parent_idx" ON "_deadlines_v_version_items_profiles" USING btree ("parent_id");
  CREATE INDEX "_deadlines_v_version_items_order_idx" ON "_deadlines_v_version_items" USING btree ("_order");
  CREATE INDEX "_deadlines_v_version_items_parent_id_idx" ON "_deadlines_v_version_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_deadlines_v_version_items_locales_locale_parent_id_unique" ON "_deadlines_v_version_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_deadlines_v_version_items_locales_parent_id_idx" ON "_deadlines_v_version_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_deadlines_v_created_at_idx" ON "_deadlines_v" USING btree ("created_at");
  CREATE INDEX "_deadlines_v_updated_at_idx" ON "_deadlines_v" USING btree ("updated_at");
  CREATE INDEX "_billing_v_version_accounts_order_idx" ON "_billing_v_version_accounts" USING btree ("_order");
  CREATE INDEX "_billing_v_version_accounts_parent_id_idx" ON "_billing_v_version_accounts" USING btree ("_parent_id");
  CREATE INDEX "_billing_v_created_at_idx" ON "_billing_v" USING btree ("created_at");
  CREATE INDEX "_billing_v_updated_at_idx" ON "_billing_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_billing_v_locales_locale_parent_id_unique" ON "_billing_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_billing_v_locales_parent_id_idx" ON "_billing_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_academy_v_created_at_idx" ON "_academy_v" USING btree ("created_at");
  CREATE INDEX "_academy_v_updated_at_idx" ON "_academy_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_academy_v_locales_locale_parent_id_unique" ON "_academy_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_academy_v_locales_parent_id_idx" ON "_academy_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_document_settings_v_created_at_idx" ON "_document_settings_v" USING btree ("created_at");
  CREATE INDEX "_document_settings_v_updated_at_idx" ON "_document_settings_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_document_settings_v_locales_locale_parent_id_unique" ON "_document_settings_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_document_settings_v_locales_parent_id_idx" ON "_document_settings_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_document_settings_v_rels_order_idx" ON "_document_settings_v_rels" USING btree ("order");
  CREATE INDEX "_document_settings_v_rels_parent_idx" ON "_document_settings_v_rels" USING btree ("parent_id");
  CREATE INDEX "_document_settings_v_rels_path_idx" ON "_document_settings_v_rels" USING btree ("path");
  CREATE INDEX "_document_settings_v_rels_plans_id_idx" ON "_document_settings_v_rels" USING btree ("plans_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "_categories_v" CASCADE;
  DROP TABLE "_categories_v_locales" CASCADE;
  DROP TABLE "_series_v" CASCADE;
  DROP TABLE "_series_v_locales" CASCADE;
  DROP TABLE "_service_price_groups_v" CASCADE;
  DROP TABLE "_service_price_groups_v_locales" CASCADE;
  DROP TABLE "_service_prices_v" CASCADE;
  DROP TABLE "_service_prices_v_locales" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  DROP TABLE "_testimonials_v_locales" CASCADE;
  DROP TABLE "_documents_v_version_tags" CASCADE;
  DROP TABLE "_documents_v_version_tags_locales" CASCADE;
  DROP TABLE "_documents_v_version_engine_fields" CASCADE;
  DROP TABLE "_documents_v_version_engine_fields_locales" CASCADE;
  DROP TABLE "_documents_v_version_engine_body" CASCADE;
  DROP TABLE "_documents_v_version_engine_body_locales" CASCADE;
  DROP TABLE "_documents_v_version_keywords" CASCADE;
  DROP TABLE "_documents_v_version_questions" CASCADE;
  DROP TABLE "_documents_v" CASCADE;
  DROP TABLE "_documents_v_locales" CASCADE;
  DROP TABLE "_documents_v_rels" CASCADE;
  DROP TABLE "_calculators_v_version_inputs" CASCADE;
  DROP TABLE "_calculators_v_version_inputs_locales" CASCADE;
  DROP TABLE "_calculators_v_version_assumptions" CASCADE;
  DROP TABLE "_calculators_v_version_assumptions_locales" CASCADE;
  DROP TABLE "_calculators_v_version_quick_amounts" CASCADE;
  DROP TABLE "_calculators_v_version_criteria" CASCADE;
  DROP TABLE "_calculators_v_version_keywords" CASCADE;
  DROP TABLE "_calculators_v_version_questions" CASCADE;
  DROP TABLE "_calculators_v" CASCADE;
  DROP TABLE "_calculators_v_locales" CASCADE;
  DROP TABLE "_calculators_v_rels" CASCADE;
  DROP TABLE "_course_modules_v" CASCADE;
  DROP TABLE "_course_modules_v_locales" CASCADE;
  DROP TABLE "_live_sessions_v_version_attendance" CASCADE;
  DROP TABLE "_live_sessions_v" CASCADE;
  DROP TABLE "_live_sessions_v_locales" CASCADE;
  DROP TABLE "_authors_v_version_licenses" CASCADE;
  DROP TABLE "_authors_v" CASCADE;
  DROP TABLE "_authors_v_locales" CASCADE;
  DROP TABLE "_plans_v_version_features" CASCADE;
  DROP TABLE "_plans_v_version_features_locales" CASCADE;
  DROP TABLE "_plans_v" CASCADE;
  DROP TABLE "_plans_v_locales" CASCADE;
  DROP TABLE "_holidays_v" CASCADE;
  DROP TABLE "_holidays_v_locales" CASCADE;
  DROP TABLE "_instructors_v" CASCADE;
  DROP TABLE "_instructors_v_locales" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_nav" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_nav_locales" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_footer_columns_links" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_footer_columns_links_locales" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_footer_columns" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_footer_columns_locales" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_social" CASCADE;
  DROP TABLE "_site_settings_v_version_sites" CASCADE;
  DROP TABLE "_site_settings_v_version_sites_locales" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TABLE "_calculator_parameters_v_version_years_flat_tax_coefficients" CASCADE;
  DROP TABLE "_calculator_parameters_v_version_years_flat_tax_coefficients_locales" CASCADE;
  DROP TABLE "_calc_activity_v" CASCADE;
  DROP TABLE "_calc_activity_v_locales" CASCADE;
  DROP TABLE "_calculator_parameters_v_version_years_values" CASCADE;
  DROP TABLE "_calculator_parameters_v_version_years_values_locales" CASCADE;
  DROP TABLE "_calculator_parameters_v_version_years" CASCADE;
  DROP TABLE "_calculator_parameters_v" CASCADE;
  DROP TABLE "_deadlines_v_version_items_profiles" CASCADE;
  DROP TABLE "_deadlines_v_version_items" CASCADE;
  DROP TABLE "_deadlines_v_version_items_locales" CASCADE;
  DROP TABLE "_deadlines_v" CASCADE;
  DROP TABLE "_billing_v_version_accounts" CASCADE;
  DROP TABLE "_billing_v" CASCADE;
  DROP TABLE "_billing_v_locales" CASCADE;
  DROP TABLE "_academy_v" CASCADE;
  DROP TABLE "_academy_v_locales" CASCADE;
  DROP TABLE "_document_settings_v" CASCADE;
  DROP TABLE "_document_settings_v_locales" CASCADE;
  DROP TABLE "_document_settings_v_rels" CASCADE;
  DROP TYPE "public"."enum__categories_v_version_site";
  DROP TYPE "public"."enum__series_v_version_site";
  DROP TYPE "public"."enum__service_prices_v_version_site";
  DROP TYPE "public"."enum__testimonials_v_version_site";
  DROP TYPE "public"."enum__documents_v_version_engine_fields_kind";
  DROP TYPE "public"."enum__documents_v_version_engine_body_kind";
  DROP TYPE "public"."enum__documents_v_version_site";
  DROP TYPE "public"."enum__documents_v_version_access";
  DROP TYPE "public"."enum__calculators_v_version_site";
  DROP TYPE "public"."enum__calculators_v_version_kind";
  DROP TYPE "public"."enum__plans_v_version_period";
  DROP TYPE "public"."enum__site_settings_v_version_sites_social_network";
  DROP TYPE "public"."enum__site_settings_v_version_sites_site";
  DROP TYPE "public"."enum__deadlines_v_version_items_profiles";
  DROP TYPE "public"."enum__deadlines_v_version_items_recurrence";`)
}
