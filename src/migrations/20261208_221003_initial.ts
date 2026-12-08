import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_pages_blocks_value_cards_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_timeline_cards_items_tone" AS ENUM('us', 'you');
  CREATE TYPE "public"."enum_pages_blocks_module_section_side" AS ENUM('right', 'left');
  CREATE TYPE "public"."enum_pages_blocks_asset_section_side" AS ENUM('right', 'left');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_variant" AS ENUM('default', 'narrow', 'callout');
  CREATE TYPE "public"."enum_pages_blocks_faq_variant" AS ENUM('accordion', 'plain');
  CREATE TYPE "public"."enum_pages_blocks_proof_variant" AS ENUM('single', 'grid', 'quoteWithLogo');
  CREATE TYPE "public"."enum_pages_blocks_calculator_variant" AS ENUM('embedded', 'linked');
  CREATE TYPE "public"."enum_pages_blocks_document_list_variant" AS ENUM('list', 'cards');
  CREATE TYPE "public"."enum_pages_blocks_document_list_choose_by" AS ENUM('manual', 'category');
  CREATE TYPE "public"."enum_pages_blocks_form_variant" AS ENUM('inline', 'boxed');
  CREATE TYPE "public"."enum_pages_blocks_form_form_kind" AS ENUM('intake', 'prelazak', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro-trial', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  CREATE TYPE "public"."enum_pages_blocks_post_list_variant" AS ENUM('latest', 'featured', 'series');
  CREATE TYPE "public"."enum_pages_blocks_glossary_list_variant" AS ENUM('alphabet', 'compact');
  CREATE TYPE "public"."enum_pages_blocks_comparison_table_rows_cells_tone" AS ENUM('neutral', 'good', 'bad');
  CREATE TYPE "public"."enum_pages_blocks_comparison_table_variant" AS ENUM('twoColumn', 'multiColumn');
  CREATE TYPE "public"."enum_pages_blocks_stats_row_variant" AS ENUM('three', 'four', 'inline');
  CREATE TYPE "public"."enum_pages_blocks_logo_strip_variant" AS ENUM('static', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_case_study_list_variant" AS ENUM('cards', 'list');
  CREATE TYPE "public"."enum_pages_blocks_kb_list_variant" AS ENUM('latest', 'topic');
  CREATE TYPE "public"."enum_pages_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_value_cards_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_cards_items_tone" AS ENUM('us', 'you');
  CREATE TYPE "public"."enum__pages_v_blocks_module_section_side" AS ENUM('right', 'left');
  CREATE TYPE "public"."enum__pages_v_blocks_asset_section_side" AS ENUM('right', 'left');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_variant" AS ENUM('default', 'narrow', 'callout');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_variant" AS ENUM('accordion', 'plain');
  CREATE TYPE "public"."enum__pages_v_blocks_proof_variant" AS ENUM('single', 'grid', 'quoteWithLogo');
  CREATE TYPE "public"."enum__pages_v_blocks_calculator_variant" AS ENUM('embedded', 'linked');
  CREATE TYPE "public"."enum__pages_v_blocks_document_list_variant" AS ENUM('list', 'cards');
  CREATE TYPE "public"."enum__pages_v_blocks_document_list_choose_by" AS ENUM('manual', 'category');
  CREATE TYPE "public"."enum__pages_v_blocks_form_variant" AS ENUM('inline', 'boxed');
  CREATE TYPE "public"."enum__pages_v_blocks_form_form_kind" AS ENUM('intake', 'prelazak', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro-trial', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  CREATE TYPE "public"."enum__pages_v_blocks_post_list_variant" AS ENUM('latest', 'featured', 'series');
  CREATE TYPE "public"."enum__pages_v_blocks_glossary_list_variant" AS ENUM('alphabet', 'compact');
  CREATE TYPE "public"."enum__pages_v_blocks_comparison_table_rows_cells_tone" AS ENUM('neutral', 'good', 'bad');
  CREATE TYPE "public"."enum__pages_v_blocks_comparison_table_variant" AS ENUM('twoColumn', 'multiColumn');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_row_variant" AS ENUM('three', 'four', 'inline');
  CREATE TYPE "public"."enum__pages_v_blocks_logo_strip_variant" AS ENUM('static', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_case_study_list_variant" AS ENUM('cards', 'list');
  CREATE TYPE "public"."enum__pages_v_blocks_kb_list_variant" AS ENUM('latest', 'topic');
  CREATE TYPE "public"."enum__pages_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_posts_cross_site_links_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_posts_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_posts_cta" AS ENUM('intake', 'books-review', 'one-question', 'liro-trial', 'trial-report', 'newsletter', 'none');
  CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_cross_site_links_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__posts_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__posts_v_version_cta" AS ENUM('intake', 'books-review', 'one-question', 'liro-trial', 'trial-report', 'newsletter', 'none');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_categories_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_series_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_services_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_services_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__services_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__services_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__services_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_industries_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__industries_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__industries_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_glossary_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_glossary_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__glossary_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__glossary_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__glossary_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_case_studies_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_case_studies_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__case_studies_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__case_studies_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__case_studies_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_testimonials_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_documents_engine_fields_kind" AS ENUM('text', 'textarea', 'date', 'number');
  CREATE TYPE "public"."enum_documents_engine_body_kind" AS ENUM('preamble', 'title', 'text', 'point', 'dash', 'plain', 'signature');
  CREATE TYPE "public"."enum_documents_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_documents_access" AS ENUM('public', 'email', 'subscription');
  CREATE TYPE "public"."enum_knowledge_base_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_knowledge_base_access" AS ENUM('public', 'email', 'subscription');
  CREATE TYPE "public"."enum_knowledge_base_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__knowledge_base_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__knowledge_base_v_version_access" AS ENUM('public', 'email', 'subscription');
  CREATE TYPE "public"."enum__knowledge_base_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__knowledge_base_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_calculators_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_calculators_kind" AS ENUM('neto-bruto', 'pausalni-porez', 'troskovi-prve-godine', 'pdv-prag', 'isplati-li-se', 'kursna-lista');
  CREATE TYPE "public"."enum_code_lists_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_code_lists_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__code_lists_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__code_lists_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__code_lists_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_events_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_events_kind" AS ENUM('petak-pitanja', 'webinar', 'course-intake');
  CREATE TYPE "public"."enum_events_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__events_v_version_kind" AS ENUM('petak-pitanja', 'webinar', 'course-intake');
  CREATE TYPE "public"."enum__events_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_courses_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_courses_audience" AS ENUM('owners', 'accountants');
  CREATE TYPE "public"."enum_courses_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__courses_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__courses_v_version_audience" AS ENUM('owners', 'accountants');
  CREATE TYPE "public"."enum__courses_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__courses_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_lessons_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_lessons_access" AS ENUM('public', 'email', 'subscription');
  CREATE TYPE "public"."enum_lessons_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__lessons_v_version_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum__lessons_v_version_access" AS ENUM('public', 'email', 'subscription');
  CREATE TYPE "public"."enum__lessons_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__lessons_v_published_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_users_roles" AS ENUM('member', 'editor', 'admin');
  CREATE TYPE "public"."enum_users_sites" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_users_customer_type" AS ENUM('company', 'individual');
  CREATE TYPE "public"."enum_users_locale" AS ENUM('sr', 'en');
  CREATE TYPE "public"."enum_leads_kind" AS ENUM('intake', 'prelazak', 'contact', 'books-review', 'one-question', 'cfo', 'diagnostics', 'trial-report', 'liro-trial', 'liro-partner', 'academy-interest', 'friday-question', 'kalkulator', 'newsletter');
  CREATE TYPE "public"."enum_leads_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_leads_status" AS ENUM('new', 'answered', 'won', 'lost');
  CREATE TYPE "public"."enum_private_uploads_asked_for" AS ENUM('bruto-bilans', 'bilans', 'prijave', 'ugovor', 'kartice', 'other');
  CREATE TYPE "public"."enum_private_uploads_scan_status" AS ENUM('not-scanned', 'clean', 'infected', 'failed');
  CREATE TYPE "public"."enum_plans_period" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_subscriptions_status" AS ENUM('pending', 'active', 'expired', 'cancelled');
  CREATE TYPE "public"."enum_orders_status" AS ENUM('issued', 'paid', 'cancelled');
  CREATE TYPE "public"."enum_newsletters_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_newsletters_status" AS ENUM('draft', 'sending', 'sent');
  CREATE TYPE "public"."enum_user_events_kind" AS ENUM('page_view', 'calculator_used', 'document_downloaded', 'kb_opened', 'form_submitted', 'cta_clicked', 'search', 'login', '2fa_enrolled', '2fa_failed', 'recovery_used', 'password_changed', 'newsletter_confirmed', 'newsletter_unsubscribed', 'order_placed', 'subscription_activated');
  CREATE TYPE "public"."enum_user_events_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_auth_attempts_action" AS ENUM('login', 'totp', 'recovery', 'reset', 'register');
  CREATE TYPE "public"."enum_redirects_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'exchange-rates', 'company-register');
  CREATE TYPE "public"."enum_site_settings_sites_social_network" AS ENUM('linkedin', 'github', 'youtube');
  CREATE TYPE "public"."enum_site_settings_sites_site" AS ENUM('www', 'liro', 'intelligence', 'insights', 'akademija');
  CREATE TYPE "public"."enum_deadlines_items_profiles" AS ENUM('pausalac', 'preduzetnik-knjige', 'doo', 'employer', 'vat');
  CREATE TYPE "public"."enum_deadlines_items_recurrence" AS ENUM('monthly', 'quarterly', 'yearly');
  CREATE TABLE "pages_blocks_hero_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"primary_cta_href" varchar,
  	"secondary_cta_href" varchar,
  	"asset" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_band_locales" (
  	"label" varchar,
  	"heading" varchar,
  	"lead" varchar,
  	"primary_cta_label" varchar,
  	"secondary_cta_label" varchar,
  	"reassurance" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_value_cards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"asset" varchar
  );
  
  CREATE TABLE "pages_blocks_value_cards_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_value_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"columns" "enum_pages_blocks_value_cards_columns" DEFAULT '3',
  	"cta_href" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_value_cards_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_product_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"wordmark" boolean DEFAULT true,
  	"cta_href" varchar,
  	"asset" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_product_band_locales" (
  	"heading" varchar,
  	"lead" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_timeline_cards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"tone" "enum_pages_blocks_timeline_cards_items_tone" DEFAULT 'us'
  );
  
  CREATE TABLE "pages_blocks_timeline_cards_items_locales" (
  	"when" varchar,
  	"who" varchar,
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_timeline_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_timeline_cards_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_factor_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_factor_list_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_factor_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_href" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_factor_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"cta_label" varchar,
  	"list_heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_step_line_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_step_line_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_step_line" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_step_line_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_module_section_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_module_section_bullets_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_module_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"second_asset" varchar,
  	"third_asset" varchar,
  	"side" "enum_pages_blocks_module_section_side" DEFAULT 'right',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_module_section_locales" (
  	"label" varchar,
  	"heading" varchar,
  	"lead" varchar,
  	"badge" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_price_list_plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_price_list_plans_features_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_price_list_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"cta_href" varchar,
  	"highlight" boolean DEFAULT false
  );
  
  CREATE TABLE "pages_blocks_price_list_plans_locales" (
  	"name" varchar,
  	"price" varchar,
  	"per" varchar,
  	"note" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_price_list_extras_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar
  );
  
  CREATE TABLE "pages_blocks_price_list_extras_items_locales" (
  	"label" varchar,
  	"price" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_price_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_price_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"extras_heading" varchar,
  	"extras_note" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_report_example_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"asset" varchar,
  	"demo_url" varchar
  );
  
  CREATE TABLE "pages_blocks_report_example_cards_locales" (
  	"title" varchar,
  	"text" varchar,
  	"for_whom" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_report_example" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_report_example_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_compare_two_left_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar
  );
  
  CREATE TABLE "pages_blocks_compare_two_left_rows_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_compare_two_right_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar
  );
  
  CREATE TABLE "pages_blocks_compare_two_right_lines_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_compare_two" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_compare_two_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"left_title" varchar,
  	"right_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_people_section_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar
  );
  
  CREATE TABLE "pages_blocks_people_section_people_locales" (
  	"name" varchar,
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_people_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_people_section_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_asset_section_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_asset_section_bullets_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_asset_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"cta_href" varchar,
  	"side" "enum_pages_blocks_asset_section_side" DEFAULT 'right',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_asset_section_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_cta_panel" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"cta_href" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_panel_locales" (
  	"heading" varchar,
  	"lead" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_rich_text_variant" DEFAULT 'default',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text_locales" (
  	"heading" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq_items_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_faq_variant" DEFAULT 'accordion',
  	"emit_json_ld" boolean DEFAULT true,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_proof" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_proof_variant" DEFAULT 'single',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_proof_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_calculator" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_calculator_variant" DEFAULT 'embedded',
  	"calculator_id" integer,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_calculator_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_document_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_document_list_variant" DEFAULT 'list',
  	"choose_by" "enum_pages_blocks_document_list_choose_by" DEFAULT 'manual',
  	"category" varchar,
  	"limit" numeric DEFAULT 12,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_document_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_form_variant" DEFAULT 'inline',
  	"form_kind" "enum_pages_blocks_form_form_kind",
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_form_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"what_happens_next" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_post_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_post_list_variant" DEFAULT 'latest',
  	"count" numeric DEFAULT 3,
  	"category_id" integer,
  	"series_id" integer,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_post_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_glossary_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_glossary_list_variant" DEFAULT 'alphabet',
  	"limit" numeric DEFAULT 0,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_glossary_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_comparison_table_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlighted" boolean DEFAULT false
  );
  
  CREATE TABLE "pages_blocks_comparison_table_columns_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_comparison_table_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tone" "enum_pages_blocks_comparison_table_rows_cells_tone" DEFAULT 'neutral'
  );
  
  CREATE TABLE "pages_blocks_comparison_table_rows_cells_locales" (
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_comparison_table_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_comparison_table_rows_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_comparison_table_variant" DEFAULT 'twoColumn',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_comparison_table_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_stats_row_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_stats_row_stats_locales" (
  	"value" varchar,
  	"label" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_stats_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_stats_row_variant" DEFAULT 'three',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_row_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_logo_strip_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer
  );
  
  CREATE TABLE "pages_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_logo_strip_variant" DEFAULT 'static',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_strip_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_case_study_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_case_study_list_variant" DEFAULT 'cards',
  	"limit" numeric DEFAULT 3,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_case_study_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_kb_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_kb_list_variant" DEFAULT 'latest',
  	"topic" varchar,
  	"limit" numeric DEFAULT 6,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_kb_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_pages_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_locales" (
  	"title" varchar,
  	"slug" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"testimonials_id" integer,
  	"documents_id" integer,
  	"posts_id" integer,
  	"case_studies_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_hero_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"primary_cta_href" varchar,
  	"secondary_cta_href" varchar,
  	"asset" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_band_locales" (
  	"label" varchar,
  	"heading" varchar,
  	"lead" varchar,
  	"primary_cta_label" varchar,
  	"secondary_cta_label" varchar,
  	"reassurance" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_value_cards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_value_cards_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_value_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"columns" "enum__pages_v_blocks_value_cards_columns" DEFAULT '3',
  	"cta_href" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_value_cards_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_product_band" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"wordmark" boolean DEFAULT true,
  	"cta_href" varchar,
  	"asset" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_product_band_locales" (
  	"heading" varchar,
  	"lead" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_cards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"tone" "enum__pages_v_blocks_timeline_cards_items_tone" DEFAULT 'us',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_cards_items_locales" (
  	"when" varchar,
  	"who" varchar,
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_cards_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_factor_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_factor_list_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_factor_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_href" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_factor_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"cta_label" varchar,
  	"list_heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_step_line_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_step_line_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_step_line" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_step_line_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_module_section_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_module_section_bullets_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_module_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"second_asset" varchar,
  	"third_asset" varchar,
  	"side" "enum__pages_v_blocks_module_section_side" DEFAULT 'right',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_module_section_locales" (
  	"label" varchar,
  	"heading" varchar,
  	"lead" varchar,
  	"badge" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_plans_features_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"cta_href" varchar,
  	"highlight" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_plans_locales" (
  	"name" varchar,
  	"price" varchar,
  	"per" varchar,
  	"note" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_extras_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_extras_items_locales" (
  	"label" varchar,
  	"price" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_price_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"extras_heading" varchar,
  	"extras_note" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_report_example_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"asset" varchar,
  	"demo_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_report_example_cards_locales" (
  	"title" varchar,
  	"text" varchar,
  	"for_whom" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_report_example" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_report_example_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_compare_two_left_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_compare_two_left_rows_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_compare_two_right_lines" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_compare_two_right_lines_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_compare_two" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_compare_two_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"left_title" varchar,
  	"right_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_people_section_people" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_people_section_people_locales" (
  	"name" varchar,
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_people_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_people_section_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_asset_section_bullets" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_asset_section_bullets_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_asset_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"asset" varchar,
  	"cta_href" varchar,
  	"side" "enum__pages_v_blocks_asset_section_side" DEFAULT 'right',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_asset_section_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_cta_panel" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_href" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta_panel_locales" (
  	"heading" varchar,
  	"lead" varchar,
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_rich_text_variant" DEFAULT 'default',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text_locales" (
  	"heading" varchar,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_items_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_faq_variant" DEFAULT 'accordion',
  	"emit_json_ld" boolean DEFAULT true,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_proof" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_proof_variant" DEFAULT 'single',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_proof_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_calculator" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_calculator_variant" DEFAULT 'embedded',
  	"calculator_id" integer,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_calculator_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_document_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_document_list_variant" DEFAULT 'list',
  	"choose_by" "enum__pages_v_blocks_document_list_choose_by" DEFAULT 'manual',
  	"category" varchar,
  	"limit" numeric DEFAULT 12,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_document_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_form_variant" DEFAULT 'inline',
  	"form_kind" "enum__pages_v_blocks_form_form_kind",
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_form_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"what_happens_next" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_post_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_post_list_variant" DEFAULT 'latest',
  	"count" numeric DEFAULT 3,
  	"category_id" integer,
  	"series_id" integer,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_post_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_glossary_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_glossary_list_variant" DEFAULT 'alphabet',
  	"limit" numeric DEFAULT 0,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_glossary_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"highlighted" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_columns_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_rows_cells" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tone" "enum__pages_v_blocks_comparison_table_rows_cells_tone" DEFAULT 'neutral',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_rows_cells_locales" (
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_rows_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_comparison_table_variant" DEFAULT 'twoColumn',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_comparison_table_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_stats_row_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_row_stats_locales" (
  	"value" varchar,
  	"label" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_stats_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_stats_row_variant" DEFAULT 'three',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_row_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_logo_strip_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_logo_strip_variant" DEFAULT 'static',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_strip_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_case_study_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_case_study_list_variant" DEFAULT 'cards',
  	"limit" numeric DEFAULT 3,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_case_study_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_kb_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_kb_list_variant" DEFAULT 'latest',
  	"topic" varchar,
  	"limit" numeric DEFAULT 6,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_kb_list_locales" (
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__pages_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__pages_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_pages_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"testimonials_id" integer,
  	"documents_id" integer,
  	"posts_id" integer,
  	"case_studies_id" integer
  );
  
  CREATE TABLE "posts_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "posts_tags_locales" (
  	"tag" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "posts_cross_site_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"site" "enum_posts_cross_site_links_site",
  	"url" varchar
  );
  
  CREATE TABLE "posts_cross_site_links_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "posts_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "posts_faq_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_posts_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"cover_id" integer,
  	"author_id" integer,
  	"reviewer_id" integer,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"category_id" integer,
  	"series_id" integer,
  	"series_order" numeric,
  	"cta" "enum_posts_cta" DEFAULT 'intake',
  	"published_at" timestamp(3) with time zone,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "posts_locales" (
  	"title" varchar,
  	"slug" varchar,
  	"tldr" varchar,
  	"excerpt" varchar,
  	"body" jsonb,
  	"validity_note" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "posts_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer
  );
  
  CREATE TABLE "_posts_v_version_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_v_version_tags_locales" (
  	"tag" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v_version_cross_site_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum__posts_v_version_cross_site_links_site",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_v_version_cross_site_links_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_v_version_faq_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__posts_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_cover_id" integer,
  	"version_author_id" integer,
  	"version_reviewer_id" integer,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_valid_until" timestamp(3) with time zone,
  	"version_category_id" integer,
  	"version_series_id" integer,
  	"version_series_order" numeric,
  	"version_cta" "enum__posts_v_version_cta" DEFAULT 'intake',
  	"version_published_at" timestamp(3) with time zone,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__posts_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_tldr" varchar,
  	"version_excerpt" varchar,
  	"version_body" jsonb,
  	"version_validity_note" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"posts_id" integer
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_categories_site" DEFAULT 'www' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "categories_locales" (
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "series" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_series_site" DEFAULT 'www' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "series_locales" (
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "services_pricing_includes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "services_pricing_includes_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "services_pricing_excludes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "services_pricing_excludes_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "services_pricing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"highlighted" boolean DEFAULT false
  );
  
  CREATE TABLE "services_pricing_locales" (
  	"name" varchar,
  	"price" varchar,
  	"period" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "services_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "services_process_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "services_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "services_faq_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "services" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_services_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_services_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "services_locales" (
  	"name" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "services_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"testimonials_id" integer
  );
  
  CREATE TABLE "_services_v_version_pricing_includes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_pricing_includes_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v_version_pricing_excludes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_pricing_excludes_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v_version_pricing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"highlighted" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_pricing_locales" (
  	"name" varchar,
  	"price" varchar,
  	"period" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v_version_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_process_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v_version_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_faq_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__services_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__services_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__services_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_services_v_locales" (
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_services_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"testimonials_id" integer
  );
  
  CREATE TABLE "industries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"placeholder_note" varchar,
  	"code" varchar,
  	"fiscalization" boolean DEFAULT false,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_industries_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "industries_locales" (
  	"name" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"specifics" jsonb,
  	"typical_mistakes" jsonb,
  	"vat_notes" varchar,
  	"body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_industries_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_placeholder_note" varchar,
  	"version_code" varchar,
  	"version_fiscalization" boolean DEFAULT false,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__industries_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__industries_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_industries_v_locales" (
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_specifics" jsonb,
  	"version_typical_mistakes" jsonb,
  	"version_vat_notes" varchar,
  	"version_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "glossary" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_glossary_site" DEFAULT 'insights',
  	"placeholder_note" varchar,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_glossary_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "glossary_locales" (
  	"term" varchar,
  	"slug" varchar,
  	"one_liner" varchar,
  	"body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "glossary_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"glossary_id" integer
  );
  
  CREATE TABLE "_glossary_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__glossary_v_version_site" DEFAULT 'insights',
  	"version_placeholder_note" varchar,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__glossary_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__glossary_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_glossary_v_locales" (
  	"version_term" varchar,
  	"version_slug" varchar,
  	"version_one_liner" varchar,
  	"version_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_glossary_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"glossary_id" integer
  );
  
  CREATE TABLE "case_studies_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "case_studies_metrics_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "case_studies" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_case_studies_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"company" varchar,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_case_studies_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "case_studies_locales" (
  	"title" varchar,
  	"slug" varchar,
  	"industry" varchar,
  	"problem" varchar,
  	"what_we_did" varchar,
  	"body" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_case_studies_v_version_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_version_metrics_locales" (
  	"label" varchar,
  	"value" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_case_studies_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__case_studies_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_company" varchar,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__case_studies_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__case_studies_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_case_studies_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_industry" varchar,
  	"version_problem" varchar,
  	"version_what_we_did" varchar,
  	"version_body" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_testimonials_site" DEFAULT 'www' NOT NULL,
  	"company" varchar NOT NULL,
  	"person" varchar NOT NULL,
  	"photo_id" integer,
  	"logo_id" integer,
  	"consent_given" boolean DEFAULT false NOT NULL,
  	"consent_at" timestamp(3) with time zone,
  	"placeholder_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "testimonials_locales" (
  	"role" varchar,
  	"industry" varchar,
  	"quote" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "documents_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "documents_tags_locales" (
  	"tag" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "documents_engine_fields" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"kind" "enum_documents_engine_fields_kind" DEFAULT 'text' NOT NULL,
  	"required" boolean DEFAULT true
  );
  
  CREATE TABLE "documents_engine_fields_locales" (
  	"label" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "documents_engine_body" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"kind" "enum_documents_engine_body_kind" DEFAULT 'text' NOT NULL
  );
  
  CREATE TABLE "documents_engine_body_locales" (
  	"text" varchar NOT NULL,
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_documents_site" DEFAULT 'www' NOT NULL,
  	"placeholder_note" varchar,
  	"access" "enum_documents_access" DEFAULT 'public' NOT NULL,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"engine_type" varchar,
  	"engine_number" varchar,
  	"engine_letterhead" boolean DEFAULT true,
  	"download_count" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "documents_locales" (
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"category" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "knowledge_base_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "knowledge_base_topics_locales" (
  	"topic" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "knowledge_base" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_knowledge_base_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"date" timestamp(3) with time zone,
  	"access" "enum_knowledge_base_access" DEFAULT 'subscription',
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"file_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_knowledge_base_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "knowledge_base_locales" (
  	"title" varchar,
  	"slug" varchar,
  	"source" varchar,
  	"summary" varchar,
  	"body" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_knowledge_base_v_version_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_knowledge_base_v_version_topics_locales" (
  	"topic" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_knowledge_base_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__knowledge_base_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_access" "enum__knowledge_base_v_version_access" DEFAULT 'subscription',
  	"version_valid_from" timestamp(3) with time zone,
  	"version_valid_until" timestamp(3) with time zone,
  	"version_file_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__knowledge_base_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__knowledge_base_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_knowledge_base_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_source" varchar,
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "calculators_assumptions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "calculators_assumptions_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "calculators" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_calculators_site" DEFAULT 'www' NOT NULL,
  	"placeholder_note" varchar,
  	"kind" "enum_calculators_kind" NOT NULL,
  	"parameters_by_year" jsonb,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "calculators_locales" (
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "code_lists" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_code_lists_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"authority" varchar,
  	"authority_url" varchar,
  	"valid_from" timestamp(3) with time zone,
  	"data" varchar,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_code_lists_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "code_lists_locales" (
  	"name" varchar,
  	"slug" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_code_lists_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__code_lists_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_authority" varchar,
  	"version_authority_url" varchar,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_data" varchar,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__code_lists_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__code_lists_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_code_lists_v_locales" (
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_intro" varchar,
  	"version_note" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_events_site" DEFAULT 'www',
  	"placeholder_note" varchar,
  	"kind" "enum_events_kind" DEFAULT 'petak-pitanja',
  	"date" timestamp(3) with time zone,
  	"form_kind" varchar,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_events_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "events_locales" (
  	"name" varchar,
  	"slug" varchar,
  	"description" varchar,
  	"archive" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_events_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__events_v_version_site" DEFAULT 'www',
  	"version_placeholder_note" varchar,
  	"version_kind" "enum__events_v_version_kind" DEFAULT 'petak-pitanja',
  	"version_date" timestamp(3) with time zone,
  	"version_form_kind" varchar,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__events_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__events_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_events_v_locales" (
  	"version_name" varchar,
  	"version_slug" varchar,
  	"version_description" varchar,
  	"version_archive" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"credit" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_wide_url" varchar,
  	"sizes_wide_width" numeric,
  	"sizes_wide_height" numeric,
  	"sizes_wide_mime_type" varchar,
  	"sizes_wide_filesize" numeric,
  	"sizes_wide_filename" varchar,
  	"sizes_avif_card_url" varchar,
  	"sizes_avif_card_width" numeric,
  	"sizes_avif_card_height" numeric,
  	"sizes_avif_card_mime_type" varchar,
  	"sizes_avif_card_filesize" numeric,
  	"sizes_avif_card_filename" varchar,
  	"sizes_avif_wide_url" varchar,
  	"sizes_avif_wide_width" numeric,
  	"sizes_avif_wide_height" numeric,
  	"sizes_avif_wide_mime_type" varchar,
  	"sizes_avif_wide_filesize" numeric,
  	"sizes_avif_wide_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "courses_syllabus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "courses_syllabus_locales" (
  	"title" varchar,
  	"text" varchar,
  	"duration" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "courses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_courses_site" DEFAULT 'akademija',
  	"placeholder_note" varchar,
  	"audience" "enum_courses_audience" DEFAULT 'owners',
  	"certificate" boolean DEFAULT false,
  	"cover_id" integer,
  	"seo_noindex" boolean DEFAULT false,
  	"seo_og_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_courses_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "courses_locales" (
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"body" jsonb,
  	"price" varchar,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_courses_v_version_syllabus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_courses_v_version_syllabus_locales" (
  	"title" varchar,
  	"text" varchar,
  	"duration" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_courses_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__courses_v_version_site" DEFAULT 'akademija',
  	"version_placeholder_note" varchar,
  	"version_audience" "enum__courses_v_version_audience" DEFAULT 'owners',
  	"version_certificate" boolean DEFAULT false,
  	"version_cover_id" integer,
  	"version_seo_noindex" boolean DEFAULT false,
  	"version_seo_og_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__courses_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__courses_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_courses_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"version_price" varchar,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "lessons" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_lessons_site" DEFAULT 'akademija',
  	"placeholder_note" varchar,
  	"course_id" integer,
  	"order" numeric DEFAULT 1,
  	"access" "enum_lessons_access" DEFAULT 'public',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_lessons_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "lessons_locales" (
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"body" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_lessons_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_site" "enum__lessons_v_version_site" DEFAULT 'akademija',
  	"version_placeholder_note" varchar,
  	"version_course_id" integer,
  	"version_order" numeric DEFAULT 1,
  	"version_access" "enum__lessons_v_version_access" DEFAULT 'public',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__lessons_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__lessons_v_published_locale",
  	"latest" boolean
  );
  
  CREATE TABLE "_lessons_v_locales" (
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "users_roles" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_roles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_sites" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_users_sites",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "users_recovery_codes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hash" varchar NOT NULL,
  	"used_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "users_trusted_devices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"device_hash" varchar NOT NULL,
  	"trusted_at" timestamp(3) with time zone NOT NULL,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"company" varchar,
  	"pib" varchar,
  	"customer_type" "enum_users_customer_type" DEFAULT 'company' NOT NULL,
  	"locale" "enum_users_locale" DEFAULT 'sr',
  	"newsletter" boolean DEFAULT false,
  	"newsletter_consent_at" timestamp(3) with time zone,
  	"newsletter_token" varchar,
  	"event_tracking_consent" boolean DEFAULT false,
  	"event_tracking_consent_at" timestamp(3) with time zone,
  	"totp_secret" varchar,
  	"totp_pending_secret" varchar,
  	"totp_enrolled_at" timestamp(3) with time zone,
  	"totp_last_step" numeric,
  	"deletion_requested_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"_verified" boolean,
  	"_verificationtoken" varchar,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "authors_licenses" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"number" varchar,
  	"issuer" varchar
  );
  
  CREATE TABLE "authors" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"photo_id" integer,
  	"linkedin" varchar,
  	"email" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "authors_locales" (
  	"slug" varchar NOT NULL,
  	"title" varchar,
  	"bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "leads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_leads_kind" NOT NULL,
  	"site" "enum_leads_site" DEFAULT 'www' NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"company" varchar,
  	"pib" varchar,
  	"message" varchar,
  	"payload" jsonb,
  	"user_id" integer,
  	"status" "enum_leads_status" DEFAULT 'new' NOT NULL,
  	"assigned_to_id" integer,
  	"answered_at" timestamp(3) with time zone,
  	"closed_at" timestamp(3) with time zone,
  	"source_url" varchar,
  	"utm" jsonb,
  	"consent_at" timestamp(3) with time zone NOT NULL,
  	"newsletter_opt_in" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "leads_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"private_uploads_id" integer
  );
  
  CREATE TABLE "private_uploads" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"lead_id" integer,
  	"owner_id" integer,
  	"asked_for" "enum_private_uploads_asked_for",
  	"original_name" varchar,
  	"scan_status" "enum_private_uploads_scan_status" DEFAULT 'not-scanned',
  	"delete_after" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "plans_features_locales" (
  	"item" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "plans" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"price" numeric NOT NULL,
  	"period" "enum_plans_period" DEFAULT 'month' NOT NULL,
  	"active" boolean DEFAULT true,
  	"most_chosen" boolean DEFAULT false,
  	"coming_later" boolean DEFAULT false,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "plans_locales" (
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "subscriptions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"plan_id" integer NOT NULL,
  	"status" "enum_subscriptions_status" DEFAULT 'pending' NOT NULL,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"order_id" integer,
  	"activated_by_id" integer,
  	"notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"plan_id" integer NOT NULL,
  	"amount" numeric NOT NULL,
  	"currency" varchar DEFAULT 'RSD' NOT NULL,
  	"status" "enum_orders_status" DEFAULT 'issued' NOT NULL,
  	"proforma_number" varchar,
  	"proforma_pdf_id" integer,
  	"ips_qr" varchar,
  	"valid_until" timestamp(3) with time zone,
  	"paid_at" timestamp(3) with time zone,
  	"payment_reference" varchar,
  	"requires_fiscal_receipt" boolean DEFAULT false,
  	"fiscal_receipt_ref" varchar,
  	"buyer_name" varchar,
  	"buyer_address" varchar,
  	"buyer_city" varchar,
  	"buyer_pib" varchar,
  	"buyer_mb" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "newsletters" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_newsletters_site" DEFAULT 'www' NOT NULL,
  	"status" "enum_newsletters_status" DEFAULT 'draft' NOT NULL,
  	"sent_at" timestamp(3) with time zone,
  	"sent_count" numeric DEFAULT 0,
  	"cursor" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "newsletters_locales" (
  	"subject" varchar NOT NULL,
  	"preheader" varchar,
  	"body" jsonb NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "user_events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_user_events_kind" NOT NULL,
  	"user_id" integer,
  	"session_id" varchar,
  	"site" "enum_user_events_site" NOT NULL,
  	"path" varchar,
  	"meta" jsonb,
  	"at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "auth_attempts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"action" "enum_auth_attempts_action" NOT NULL,
  	"key" varchar NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site" "enum_redirects_site" DEFAULT 'www' NOT NULL,
  	"from" varchar NOT NULL,
  	"to" varchar NOT NULL,
  	"permanent" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"meta" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer,
  	"categories_id" integer,
  	"series_id" integer,
  	"services_id" integer,
  	"industries_id" integer,
  	"glossary_id" integer,
  	"case_studies_id" integer,
  	"testimonials_id" integer,
  	"documents_id" integer,
  	"knowledge_base_id" integer,
  	"calculators_id" integer,
  	"code_lists_id" integer,
  	"events_id" integer,
  	"media_id" integer,
  	"courses_id" integer,
  	"lessons_id" integer,
  	"users_id" integer,
  	"authors_id" integer,
  	"leads_id" integer,
  	"private_uploads_id" integer,
  	"plans_id" integer,
  	"subscriptions_id" integer,
  	"orders_id" integer,
  	"newsletters_id" integer,
  	"user_events_id" integer,
  	"auth_attempts_id" integer,
  	"redirects_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_nav_locales" (
  	"label" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_footer_columns_links_locales" (
  	"label" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_footer_columns_locales" (
  	"heading" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" "enum_site_settings_sites_social_network" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_sites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"site" "enum_site_settings_sites_site" NOT NULL,
  	"contact_email" varchar DEFAULT 'office@konfirs.com' NOT NULL,
  	"contact_company_name" varchar DEFAULT 'Konfirs d.o.o. Beograd',
  	"contact_address" varchar,
  	"contact_pib" varchar,
  	"contact_mb" varchar,
  	"default_og_image_id" integer,
  	"announcement_enabled" boolean DEFAULT false,
  	"announcement_href" varchar,
  	"announcement_until" timestamp(3) with time zone,
  	"primary_cta_href" varchar
  );
  
  CREATE TABLE "site_settings_sites_locales" (
  	"tagline" varchar,
  	"contact_note" varchar,
  	"announcement_text" varchar,
  	"primary_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "calculator_parameters_years_flat_tax_municipality_groups" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"group" varchar NOT NULL,
  	"coefficient" numeric NOT NULL,
  	"municipalities" varchar
  );
  
  CREATE TABLE "calc_activity" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"coefficient" numeric NOT NULL
  );
  
  CREATE TABLE "calc_activity_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "calculator_parameters_years" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"year" numeric NOT NULL,
  	"valid_from" timestamp(3) with time zone NOT NULL,
  	"confirmed" boolean DEFAULT false,
  	"salary_minimum_gross" numeric,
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
  	"formation_seal_and_bank" numeric,
  	"formation_minimum_capital" numeric,
  	"raw" jsonb
  );
  
  CREATE TABLE "calculator_parameters" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "deadlines_items_profiles" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_deadlines_items_profiles",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "deadlines_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"recurrence" "enum_deadlines_items_recurrence" DEFAULT 'monthly' NOT NULL,
  	"day_of_month" numeric NOT NULL,
  	"month" numeric,
  	"form_name" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "deadlines_items_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"authority" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "deadlines" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "billing" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"company_name" varchar DEFAULT 'Konfirs d.o.o. Beograd',
  	"address" varchar,
  	"city" varchar,
  	"pib" varchar,
  	"mb" varchar,
  	"vat_registered" boolean DEFAULT false,
  	"bank_name" varchar,
  	"bank_account" varchar,
  	"payment_code" varchar DEFAULT '221',
  	"valid_days" numeric DEFAULT 8,
  	"purpose" varchar DEFAULT 'Pretplata',
  	"signatory" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "billing_locales" (
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload_jobs_stats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"stats" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "pages_blocks_hero_band" ADD CONSTRAINT "pages_blocks_hero_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_band_locales" ADD CONSTRAINT "pages_blocks_hero_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_value_cards_items" ADD CONSTRAINT "pages_blocks_value_cards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_value_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_value_cards_items_locales" ADD CONSTRAINT "pages_blocks_value_cards_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_value_cards_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_value_cards" ADD CONSTRAINT "pages_blocks_value_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_value_cards_locales" ADD CONSTRAINT "pages_blocks_value_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_value_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_product_band" ADD CONSTRAINT "pages_blocks_product_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_product_band_locales" ADD CONSTRAINT "pages_blocks_product_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_product_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_cards_items" ADD CONSTRAINT "pages_blocks_timeline_cards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_cards_items_locales" ADD CONSTRAINT "pages_blocks_timeline_cards_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline_cards_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_cards" ADD CONSTRAINT "pages_blocks_timeline_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_cards_locales" ADD CONSTRAINT "pages_blocks_timeline_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_factor_list_items" ADD CONSTRAINT "pages_blocks_factor_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_factor_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_factor_list_items_locales" ADD CONSTRAINT "pages_blocks_factor_list_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_factor_list_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_factor_list" ADD CONSTRAINT "pages_blocks_factor_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_factor_list_locales" ADD CONSTRAINT "pages_blocks_factor_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_factor_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_step_line_items" ADD CONSTRAINT "pages_blocks_step_line_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_step_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_step_line_items_locales" ADD CONSTRAINT "pages_blocks_step_line_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_step_line_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_step_line" ADD CONSTRAINT "pages_blocks_step_line_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_step_line_locales" ADD CONSTRAINT "pages_blocks_step_line_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_step_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section_bullets" ADD CONSTRAINT "pages_blocks_module_section_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_module_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section_bullets_locales" ADD CONSTRAINT "pages_blocks_module_section_bullets_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_module_section_bullets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section" ADD CONSTRAINT "pages_blocks_module_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_module_section_locales" ADD CONSTRAINT "pages_blocks_module_section_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_module_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_plans_features" ADD CONSTRAINT "pages_blocks_price_list_plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_plans_features_locales" ADD CONSTRAINT "pages_blocks_price_list_plans_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_plans_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_plans" ADD CONSTRAINT "pages_blocks_price_list_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_plans_locales" ADD CONSTRAINT "pages_blocks_price_list_plans_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_extras_items" ADD CONSTRAINT "pages_blocks_price_list_extras_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_extras_items_locales" ADD CONSTRAINT "pages_blocks_price_list_extras_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_extras_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list" ADD CONSTRAINT "pages_blocks_price_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_locales" ADD CONSTRAINT "pages_blocks_price_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_report_example_cards" ADD CONSTRAINT "pages_blocks_report_example_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_report_example"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_report_example_cards_locales" ADD CONSTRAINT "pages_blocks_report_example_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_report_example_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_report_example" ADD CONSTRAINT "pages_blocks_report_example_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_report_example_locales" ADD CONSTRAINT "pages_blocks_report_example_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_report_example"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_compare_two_left_rows" ADD CONSTRAINT "pages_blocks_compare_two_left_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_compare_two"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_compare_two_left_rows_locales" ADD CONSTRAINT "pages_blocks_compare_two_left_rows_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_compare_two_left_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_compare_two_right_lines" ADD CONSTRAINT "pages_blocks_compare_two_right_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_compare_two"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_compare_two_right_lines_locales" ADD CONSTRAINT "pages_blocks_compare_two_right_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_compare_two_right_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_compare_two" ADD CONSTRAINT "pages_blocks_compare_two_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_compare_two_locales" ADD CONSTRAINT "pages_blocks_compare_two_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_compare_two"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_people_section_people" ADD CONSTRAINT "pages_blocks_people_section_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_people_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_people_section_people_locales" ADD CONSTRAINT "pages_blocks_people_section_people_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_people_section_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_people_section" ADD CONSTRAINT "pages_blocks_people_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_people_section_locales" ADD CONSTRAINT "pages_blocks_people_section_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_people_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_asset_section_bullets" ADD CONSTRAINT "pages_blocks_asset_section_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_asset_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_asset_section_bullets_locales" ADD CONSTRAINT "pages_blocks_asset_section_bullets_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_asset_section_bullets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_asset_section" ADD CONSTRAINT "pages_blocks_asset_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_asset_section_locales" ADD CONSTRAINT "pages_blocks_asset_section_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_asset_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_panel" ADD CONSTRAINT "pages_blocks_cta_panel_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_panel_locales" ADD CONSTRAINT "pages_blocks_cta_panel_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cta_panel"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text_locales" ADD CONSTRAINT "pages_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items" ADD CONSTRAINT "pages_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_items_locales" ADD CONSTRAINT "pages_blocks_faq_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_locales" ADD CONSTRAINT "pages_blocks_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_proof" ADD CONSTRAINT "pages_blocks_proof_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_proof_locales" ADD CONSTRAINT "pages_blocks_proof_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_proof"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_calculator" ADD CONSTRAINT "pages_blocks_calculator_calculator_id_calculators_id_fk" FOREIGN KEY ("calculator_id") REFERENCES "public"."calculators"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_calculator" ADD CONSTRAINT "pages_blocks_calculator_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_calculator_locales" ADD CONSTRAINT "pages_blocks_calculator_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_calculator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_document_list" ADD CONSTRAINT "pages_blocks_document_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_document_list_locales" ADD CONSTRAINT "pages_blocks_document_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_document_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_form" ADD CONSTRAINT "pages_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_form_locales" ADD CONSTRAINT "pages_blocks_form_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_post_list" ADD CONSTRAINT "pages_blocks_post_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_post_list" ADD CONSTRAINT "pages_blocks_post_list_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_post_list" ADD CONSTRAINT "pages_blocks_post_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_post_list_locales" ADD CONSTRAINT "pages_blocks_post_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_post_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_glossary_list" ADD CONSTRAINT "pages_blocks_glossary_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_glossary_list_locales" ADD CONSTRAINT "pages_blocks_glossary_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_glossary_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_columns" ADD CONSTRAINT "pages_blocks_comparison_table_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_columns_locales" ADD CONSTRAINT "pages_blocks_comparison_table_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_rows_cells" ADD CONSTRAINT "pages_blocks_comparison_table_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_rows_cells_locales" ADD CONSTRAINT "pages_blocks_comparison_table_rows_cells_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table_rows_cells"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_rows" ADD CONSTRAINT "pages_blocks_comparison_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_rows_locales" ADD CONSTRAINT "pages_blocks_comparison_table_rows_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table" ADD CONSTRAINT "pages_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_locales" ADD CONSTRAINT "pages_blocks_comparison_table_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_row_stats" ADD CONSTRAINT "pages_blocks_stats_row_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_row_stats_locales" ADD CONSTRAINT "pages_blocks_stats_row_stats_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats_row_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_row" ADD CONSTRAINT "pages_blocks_stats_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_row_locales" ADD CONSTRAINT "pages_blocks_stats_row_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip_logos" ADD CONSTRAINT "pages_blocks_logo_strip_logos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip_logos" ADD CONSTRAINT "pages_blocks_logo_strip_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_logo_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip" ADD CONSTRAINT "pages_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip_locales" ADD CONSTRAINT "pages_blocks_logo_strip_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_logo_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_study_list" ADD CONSTRAINT "pages_blocks_case_study_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_study_list_locales" ADD CONSTRAINT "pages_blocks_case_study_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_case_study_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_kb_list" ADD CONSTRAINT "pages_blocks_kb_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_kb_list_locales" ADD CONSTRAINT "pages_blocks_kb_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_kb_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_band" ADD CONSTRAINT "_pages_v_blocks_hero_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_band_locales" ADD CONSTRAINT "_pages_v_blocks_hero_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_value_cards_items" ADD CONSTRAINT "_pages_v_blocks_value_cards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_value_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_value_cards_items_locales" ADD CONSTRAINT "_pages_v_blocks_value_cards_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_value_cards_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_value_cards" ADD CONSTRAINT "_pages_v_blocks_value_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_value_cards_locales" ADD CONSTRAINT "_pages_v_blocks_value_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_value_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_product_band" ADD CONSTRAINT "_pages_v_blocks_product_band_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_product_band_locales" ADD CONSTRAINT "_pages_v_blocks_product_band_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_product_band"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_cards_items" ADD CONSTRAINT "_pages_v_blocks_timeline_cards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_cards_items_locales" ADD CONSTRAINT "_pages_v_blocks_timeline_cards_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline_cards_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_cards" ADD CONSTRAINT "_pages_v_blocks_timeline_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_cards_locales" ADD CONSTRAINT "_pages_v_blocks_timeline_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_factor_list_items" ADD CONSTRAINT "_pages_v_blocks_factor_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_factor_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_factor_list_items_locales" ADD CONSTRAINT "_pages_v_blocks_factor_list_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_factor_list_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_factor_list" ADD CONSTRAINT "_pages_v_blocks_factor_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_factor_list_locales" ADD CONSTRAINT "_pages_v_blocks_factor_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_factor_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_step_line_items" ADD CONSTRAINT "_pages_v_blocks_step_line_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_step_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_step_line_items_locales" ADD CONSTRAINT "_pages_v_blocks_step_line_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_step_line_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_step_line" ADD CONSTRAINT "_pages_v_blocks_step_line_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_step_line_locales" ADD CONSTRAINT "_pages_v_blocks_step_line_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_step_line"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section_bullets" ADD CONSTRAINT "_pages_v_blocks_module_section_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_module_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section_bullets_locales" ADD CONSTRAINT "_pages_v_blocks_module_section_bullets_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_module_section_bullets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section" ADD CONSTRAINT "_pages_v_blocks_module_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_module_section_locales" ADD CONSTRAINT "_pages_v_blocks_module_section_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_module_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_plans_features" ADD CONSTRAINT "_pages_v_blocks_price_list_plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_plans_features_locales" ADD CONSTRAINT "_pages_v_blocks_price_list_plans_features_locales_parent__fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_plans_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_plans" ADD CONSTRAINT "_pages_v_blocks_price_list_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_plans_locales" ADD CONSTRAINT "_pages_v_blocks_price_list_plans_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items" ADD CONSTRAINT "_pages_v_blocks_price_list_extras_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items_locales" ADD CONSTRAINT "_pages_v_blocks_price_list_extras_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_extras_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list" ADD CONSTRAINT "_pages_v_blocks_price_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_locales" ADD CONSTRAINT "_pages_v_blocks_price_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_report_example_cards" ADD CONSTRAINT "_pages_v_blocks_report_example_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_report_example"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_report_example_cards_locales" ADD CONSTRAINT "_pages_v_blocks_report_example_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_report_example_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_report_example" ADD CONSTRAINT "_pages_v_blocks_report_example_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_report_example_locales" ADD CONSTRAINT "_pages_v_blocks_report_example_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_report_example"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_compare_two_left_rows" ADD CONSTRAINT "_pages_v_blocks_compare_two_left_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_compare_two"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_compare_two_left_rows_locales" ADD CONSTRAINT "_pages_v_blocks_compare_two_left_rows_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_compare_two_left_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_compare_two_right_lines" ADD CONSTRAINT "_pages_v_blocks_compare_two_right_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_compare_two"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_compare_two_right_lines_locales" ADD CONSTRAINT "_pages_v_blocks_compare_two_right_lines_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_compare_two_right_lines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_compare_two" ADD CONSTRAINT "_pages_v_blocks_compare_two_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_compare_two_locales" ADD CONSTRAINT "_pages_v_blocks_compare_two_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_compare_two"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_section_people" ADD CONSTRAINT "_pages_v_blocks_people_section_people_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_people_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_section_people_locales" ADD CONSTRAINT "_pages_v_blocks_people_section_people_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_people_section_people"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_section" ADD CONSTRAINT "_pages_v_blocks_people_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_people_section_locales" ADD CONSTRAINT "_pages_v_blocks_people_section_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_people_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_asset_section_bullets" ADD CONSTRAINT "_pages_v_blocks_asset_section_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_asset_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_asset_section_bullets_locales" ADD CONSTRAINT "_pages_v_blocks_asset_section_bullets_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_asset_section_bullets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_asset_section" ADD CONSTRAINT "_pages_v_blocks_asset_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_asset_section_locales" ADD CONSTRAINT "_pages_v_blocks_asset_section_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_asset_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta_panel" ADD CONSTRAINT "_pages_v_blocks_cta_panel_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta_panel_locales" ADD CONSTRAINT "_pages_v_blocks_cta_panel_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cta_panel"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text_locales" ADD CONSTRAINT "_pages_v_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_items" ADD CONSTRAINT "_pages_v_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_items_locales" ADD CONSTRAINT "_pages_v_blocks_faq_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_locales" ADD CONSTRAINT "_pages_v_blocks_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_proof" ADD CONSTRAINT "_pages_v_blocks_proof_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_proof_locales" ADD CONSTRAINT "_pages_v_blocks_proof_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_proof"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_calculator" ADD CONSTRAINT "_pages_v_blocks_calculator_calculator_id_calculators_id_fk" FOREIGN KEY ("calculator_id") REFERENCES "public"."calculators"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_calculator" ADD CONSTRAINT "_pages_v_blocks_calculator_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_calculator_locales" ADD CONSTRAINT "_pages_v_blocks_calculator_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_calculator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_document_list" ADD CONSTRAINT "_pages_v_blocks_document_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_document_list_locales" ADD CONSTRAINT "_pages_v_blocks_document_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_document_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form" ADD CONSTRAINT "_pages_v_blocks_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_form_locales" ADD CONSTRAINT "_pages_v_blocks_form_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_post_list" ADD CONSTRAINT "_pages_v_blocks_post_list_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_post_list" ADD CONSTRAINT "_pages_v_blocks_post_list_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_post_list" ADD CONSTRAINT "_pages_v_blocks_post_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_post_list_locales" ADD CONSTRAINT "_pages_v_blocks_post_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_post_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_glossary_list" ADD CONSTRAINT "_pages_v_blocks_glossary_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_glossary_list_locales" ADD CONSTRAINT "_pages_v_blocks_glossary_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_glossary_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_columns" ADD CONSTRAINT "_pages_v_blocks_comparison_table_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_columns_locales" ADD CONSTRAINT "_pages_v_blocks_comparison_table_columns_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_rows_cells" ADD CONSTRAINT "_pages_v_blocks_comparison_table_rows_cells_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_rows_cells_locales" ADD CONSTRAINT "_pages_v_blocks_comparison_table_rows_cells_locales_paren_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table_rows_cells"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_rows" ADD CONSTRAINT "_pages_v_blocks_comparison_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_rows_locales" ADD CONSTRAINT "_pages_v_blocks_comparison_table_rows_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table" ADD CONSTRAINT "_pages_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_locales" ADD CONSTRAINT "_pages_v_blocks_comparison_table_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_row_stats" ADD CONSTRAINT "_pages_v_blocks_stats_row_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_row_stats_locales" ADD CONSTRAINT "_pages_v_blocks_stats_row_stats_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats_row_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_row" ADD CONSTRAINT "_pages_v_blocks_stats_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_row_locales" ADD CONSTRAINT "_pages_v_blocks_stats_row_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats_row"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip_logos" ADD CONSTRAINT "_pages_v_blocks_logo_strip_logos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip_logos" ADD CONSTRAINT "_pages_v_blocks_logo_strip_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_logo_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip" ADD CONSTRAINT "_pages_v_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip_locales" ADD CONSTRAINT "_pages_v_blocks_logo_strip_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_logo_strip"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_study_list" ADD CONSTRAINT "_pages_v_blocks_case_study_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_study_list_locales" ADD CONSTRAINT "_pages_v_blocks_case_study_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_case_study_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_kb_list" ADD CONSTRAINT "_pages_v_blocks_kb_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_kb_list_locales" ADD CONSTRAINT "_pages_v_blocks_kb_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_kb_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_tags" ADD CONSTRAINT "posts_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_tags_locales" ADD CONSTRAINT "posts_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_cross_site_links" ADD CONSTRAINT "posts_cross_site_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_cross_site_links_locales" ADD CONSTRAINT "posts_cross_site_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_cross_site_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_faq" ADD CONSTRAINT "posts_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_faq_locales" ADD CONSTRAINT "posts_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_authors_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_reviewer_id_authors_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_series_id_series_id_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_locales" ADD CONSTRAINT "posts_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_rels" ADD CONSTRAINT "posts_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_tags" ADD CONSTRAINT "_posts_v_version_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_tags_locales" ADD CONSTRAINT "_posts_v_version_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v_version_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_cross_site_links" ADD CONSTRAINT "_posts_v_version_cross_site_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_cross_site_links_locales" ADD CONSTRAINT "_posts_v_version_cross_site_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v_version_cross_site_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_faq" ADD CONSTRAINT "_posts_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_faq_locales" ADD CONSTRAINT "_posts_v_version_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v_version_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_author_id_authors_id_fk" FOREIGN KEY ("version_author_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_reviewer_id_authors_id_fk" FOREIGN KEY ("version_reviewer_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_category_id_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_series_id_series_id_fk" FOREIGN KEY ("version_series_id") REFERENCES "public"."series"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_locales" ADD CONSTRAINT "_posts_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories_locales" ADD CONSTRAINT "categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "series_locales" ADD CONSTRAINT "series_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_includes" ADD CONSTRAINT "services_pricing_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_includes_locales" ADD CONSTRAINT "services_pricing_includes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing_includes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_excludes" ADD CONSTRAINT "services_pricing_excludes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_excludes_locales" ADD CONSTRAINT "services_pricing_excludes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing_excludes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing" ADD CONSTRAINT "services_pricing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_locales" ADD CONSTRAINT "services_pricing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_process" ADD CONSTRAINT "services_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_process_locales" ADD CONSTRAINT "services_process_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_process"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_faq" ADD CONSTRAINT "services_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_faq_locales" ADD CONSTRAINT "services_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services" ADD CONSTRAINT "services_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services_locales" ADD CONSTRAINT "services_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_rels" ADD CONSTRAINT "services_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_includes" ADD CONSTRAINT "_services_v_version_pricing_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_includes_locales" ADD CONSTRAINT "_services_v_version_pricing_includes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing_includes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_excludes" ADD CONSTRAINT "_services_v_version_pricing_excludes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_excludes_locales" ADD CONSTRAINT "_services_v_version_pricing_excludes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing_excludes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing" ADD CONSTRAINT "_services_v_version_pricing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_locales" ADD CONSTRAINT "_services_v_version_pricing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_process" ADD CONSTRAINT "_services_v_version_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_process_locales" ADD CONSTRAINT "_services_v_version_process_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_process"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_faq" ADD CONSTRAINT "_services_v_version_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_faq_locales" ADD CONSTRAINT "_services_v_version_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v" ADD CONSTRAINT "_services_v_parent_id_services_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v" ADD CONSTRAINT "_services_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_services_v_locales" ADD CONSTRAINT "_services_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_rels" ADD CONSTRAINT "_services_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "industries" ADD CONSTRAINT "industries_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "industries_locales" ADD CONSTRAINT "industries_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_industries_v" ADD CONSTRAINT "_industries_v_parent_id_industries_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."industries"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_industries_v" ADD CONSTRAINT "_industries_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_industries_v_locales" ADD CONSTRAINT "_industries_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_industries_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary" ADD CONSTRAINT "glossary_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "glossary_locales" ADD CONSTRAINT "glossary_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "glossary_rels" ADD CONSTRAINT "glossary_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v" ADD CONSTRAINT "_glossary_v_parent_id_glossary_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."glossary"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_glossary_v" ADD CONSTRAINT "_glossary_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_glossary_v_locales" ADD CONSTRAINT "_glossary_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_glossary_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_glossary_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_glossary_v_rels" ADD CONSTRAINT "_glossary_v_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_metrics" ADD CONSTRAINT "case_studies_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_metrics_locales" ADD CONSTRAINT "case_studies_metrics_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "case_studies_locales" ADD CONSTRAINT "case_studies_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_metrics" ADD CONSTRAINT "_case_studies_v_version_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_metrics_locales" ADD CONSTRAINT "_case_studies_v_version_metrics_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v_version_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_parent_id_case_studies_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."case_studies"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v_locales" ADD CONSTRAINT "_case_studies_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials_locales" ADD CONSTRAINT "testimonials_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_tags" ADD CONSTRAINT "documents_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_tags_locales" ADD CONSTRAINT "documents_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_engine_fields" ADD CONSTRAINT "documents_engine_fields_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_engine_fields_locales" ADD CONSTRAINT "documents_engine_fields_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents_engine_fields"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_engine_body" ADD CONSTRAINT "documents_engine_body_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_engine_body_locales" ADD CONSTRAINT "documents_engine_body_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents_engine_body"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_locales" ADD CONSTRAINT "documents_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_topics" ADD CONSTRAINT "knowledge_base_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base_topics_locales" ADD CONSTRAINT "knowledge_base_topics_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."knowledge_base_topics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "knowledge_base" ADD CONSTRAINT "knowledge_base_file_id_documents_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "knowledge_base_locales" ADD CONSTRAINT "knowledge_base_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_version_topics" ADD CONSTRAINT "_knowledge_base_v_version_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_knowledge_base_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_version_topics_locales" ADD CONSTRAINT "_knowledge_base_v_version_topics_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_knowledge_base_v_version_topics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v" ADD CONSTRAINT "_knowledge_base_v_parent_id_knowledge_base_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."knowledge_base"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v" ADD CONSTRAINT "_knowledge_base_v_version_file_id_documents_id_fk" FOREIGN KEY ("version_file_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_knowledge_base_v_locales" ADD CONSTRAINT "_knowledge_base_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_knowledge_base_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_assumptions" ADD CONSTRAINT "calculators_assumptions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_assumptions_locales" ADD CONSTRAINT "calculators_assumptions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators_assumptions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators" ADD CONSTRAINT "calculators_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "calculators_locales" ADD CONSTRAINT "calculators_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "code_lists" ADD CONSTRAINT "code_lists_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "code_lists_locales" ADD CONSTRAINT "code_lists_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_code_lists_v" ADD CONSTRAINT "_code_lists_v_parent_id_code_lists_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."code_lists"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_code_lists_v" ADD CONSTRAINT "_code_lists_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_code_lists_v_locales" ADD CONSTRAINT "_code_lists_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_code_lists_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_locales" ADD CONSTRAINT "events_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_parent_id_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_locales" ADD CONSTRAINT "_events_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_syllabus" ADD CONSTRAINT "courses_syllabus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses_syllabus_locales" ADD CONSTRAINT "courses_syllabus_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses_syllabus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "courses" ADD CONSTRAINT "courses_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "courses" ADD CONSTRAINT "courses_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "courses_locales" ADD CONSTRAINT "courses_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_syllabus" ADD CONSTRAINT "_courses_v_version_syllabus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v_version_syllabus_locales" ADD CONSTRAINT "_courses_v_version_syllabus_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v_version_syllabus"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_parent_id_courses_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v" ADD CONSTRAINT "_courses_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_courses_v_locales" ADD CONSTRAINT "_courses_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_courses_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "lessons" ADD CONSTRAINT "lessons_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "lessons_locales" ADD CONSTRAINT "lessons_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_parent_id_lessons_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."lessons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v" ADD CONSTRAINT "_lessons_v_version_course_id_courses_id_fk" FOREIGN KEY ("version_course_id") REFERENCES "public"."courses"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_lessons_v_locales" ADD CONSTRAINT "_lessons_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_lessons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sites" ADD CONSTRAINT "users_sites_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_recovery_codes" ADD CONSTRAINT "users_recovery_codes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_trusted_devices" ADD CONSTRAINT "users_trusted_devices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "authors_licenses" ADD CONSTRAINT "authors_licenses_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "authors" ADD CONSTRAINT "authors_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "authors_locales" ADD CONSTRAINT "authors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leads" ADD CONSTRAINT "leads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leads" ADD CONSTRAINT "leads_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "leads_rels" ADD CONSTRAINT "leads_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "leads_rels" ADD CONSTRAINT "leads_rels_private_uploads_fk" FOREIGN KEY ("private_uploads_id") REFERENCES "public"."private_uploads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "private_uploads" ADD CONSTRAINT "private_uploads_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "private_uploads" ADD CONSTRAINT "private_uploads_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "plans_features" ADD CONSTRAINT "plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plans_features_locales" ADD CONSTRAINT "plans_features_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."plans_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plans_locales" ADD CONSTRAINT "plans_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_activated_by_id_users_id_fk" FOREIGN KEY ("activated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_proforma_pdf_id_documents_id_fk" FOREIGN KEY ("proforma_pdf_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "newsletters_locales" ADD CONSTRAINT "newsletters_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."newsletters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "user_events" ADD CONSTRAINT "user_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_series_fk" FOREIGN KEY ("series_id") REFERENCES "public"."series"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_industries_fk" FOREIGN KEY ("industries_id") REFERENCES "public"."industries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_glossary_fk" FOREIGN KEY ("glossary_id") REFERENCES "public"."glossary"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_case_studies_fk" FOREIGN KEY ("case_studies_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_knowledge_base_fk" FOREIGN KEY ("knowledge_base_id") REFERENCES "public"."knowledge_base"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_calculators_fk" FOREIGN KEY ("calculators_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_code_lists_fk" FOREIGN KEY ("code_lists_id") REFERENCES "public"."code_lists"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_lessons_fk" FOREIGN KEY ("lessons_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_authors_fk" FOREIGN KEY ("authors_id") REFERENCES "public"."authors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_leads_fk" FOREIGN KEY ("leads_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_private_uploads_fk" FOREIGN KEY ("private_uploads_id") REFERENCES "public"."private_uploads"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_subscriptions_fk" FOREIGN KEY ("subscriptions_id") REFERENCES "public"."subscriptions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_newsletters_fk" FOREIGN KEY ("newsletters_id") REFERENCES "public"."newsletters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_user_events_fk" FOREIGN KEY ("user_events_id") REFERENCES "public"."user_events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_auth_attempts_fk" FOREIGN KEY ("auth_attempts_id") REFERENCES "public"."auth_attempts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_nav" ADD CONSTRAINT "site_settings_sites_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_nav_locales" ADD CONSTRAINT "site_settings_sites_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_footer_columns_links" ADD CONSTRAINT "site_settings_sites_footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_footer_columns_links_locales" ADD CONSTRAINT "site_settings_sites_footer_columns_links_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites_footer_columns_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_footer_columns" ADD CONSTRAINT "site_settings_sites_footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_footer_columns_locales" ADD CONSTRAINT "site_settings_sites_footer_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_social" ADD CONSTRAINT "site_settings_sites_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites" ADD CONSTRAINT "site_settings_sites_default_og_image_id_media_id_fk" FOREIGN KEY ("default_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_sites" ADD CONSTRAINT "site_settings_sites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sites_locales" ADD CONSTRAINT "site_settings_sites_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings_sites"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculator_parameters_years_flat_tax_municipality_groups" ADD CONSTRAINT "calculator_parameters_years_flat_tax_municipality_g_68a4897a_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculator_parameters_years"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calc_activity" ADD CONSTRAINT "calc_activity_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculator_parameters_years"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calc_activity_locales" ADD CONSTRAINT "calc_activity_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calc_activity"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculator_parameters_years" ADD CONSTRAINT "calculator_parameters_years_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculator_parameters"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "deadlines_items_profiles" ADD CONSTRAINT "deadlines_items_profiles_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."deadlines_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "deadlines_items" ADD CONSTRAINT "deadlines_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."deadlines"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "deadlines_items_locales" ADD CONSTRAINT "deadlines_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."deadlines_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "billing_locales" ADD CONSTRAINT "billing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."billing"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_band_order_idx" ON "pages_blocks_hero_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_band_parent_id_idx" ON "pages_blocks_hero_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_band_path_idx" ON "pages_blocks_hero_band" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_hero_band_locales_locale_parent_id_unique" ON "pages_blocks_hero_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_hero_band_locales_parent_id_idx" ON "pages_blocks_hero_band_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_value_cards_items_order_idx" ON "pages_blocks_value_cards_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_value_cards_items_parent_id_idx" ON "pages_blocks_value_cards_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_value_cards_items_locales_locale_parent_id_uniq" ON "pages_blocks_value_cards_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_value_cards_items_locales_parent_id_idx" ON "pages_blocks_value_cards_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_value_cards_order_idx" ON "pages_blocks_value_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_value_cards_parent_id_idx" ON "pages_blocks_value_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_value_cards_path_idx" ON "pages_blocks_value_cards" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_value_cards_locales_locale_parent_id_unique" ON "pages_blocks_value_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_value_cards_locales_parent_id_idx" ON "pages_blocks_value_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_product_band_order_idx" ON "pages_blocks_product_band" USING btree ("_order");
  CREATE INDEX "pages_blocks_product_band_parent_id_idx" ON "pages_blocks_product_band" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_product_band_path_idx" ON "pages_blocks_product_band" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_product_band_locales_locale_parent_id_unique" ON "pages_blocks_product_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_product_band_locales_parent_id_idx" ON "pages_blocks_product_band_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_cards_items_order_idx" ON "pages_blocks_timeline_cards_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_cards_items_parent_id_idx" ON "pages_blocks_timeline_cards_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_timeline_cards_items_locales_locale_parent_id_u" ON "pages_blocks_timeline_cards_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_timeline_cards_items_locales_parent_id_idx" ON "pages_blocks_timeline_cards_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_cards_order_idx" ON "pages_blocks_timeline_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_cards_parent_id_idx" ON "pages_blocks_timeline_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_cards_path_idx" ON "pages_blocks_timeline_cards" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_timeline_cards_locales_locale_parent_id_unique" ON "pages_blocks_timeline_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_timeline_cards_locales_parent_id_idx" ON "pages_blocks_timeline_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_factor_list_items_order_idx" ON "pages_blocks_factor_list_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_factor_list_items_parent_id_idx" ON "pages_blocks_factor_list_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_factor_list_items_locales_locale_parent_id_uniq" ON "pages_blocks_factor_list_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_factor_list_items_locales_parent_id_idx" ON "pages_blocks_factor_list_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_factor_list_order_idx" ON "pages_blocks_factor_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_factor_list_parent_id_idx" ON "pages_blocks_factor_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_factor_list_path_idx" ON "pages_blocks_factor_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_factor_list_locales_locale_parent_id_unique" ON "pages_blocks_factor_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_factor_list_locales_parent_id_idx" ON "pages_blocks_factor_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_step_line_items_order_idx" ON "pages_blocks_step_line_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_step_line_items_parent_id_idx" ON "pages_blocks_step_line_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_step_line_items_locales_locale_parent_id_unique" ON "pages_blocks_step_line_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_step_line_items_locales_parent_id_idx" ON "pages_blocks_step_line_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_step_line_order_idx" ON "pages_blocks_step_line" USING btree ("_order");
  CREATE INDEX "pages_blocks_step_line_parent_id_idx" ON "pages_blocks_step_line" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_step_line_path_idx" ON "pages_blocks_step_line" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_step_line_locales_locale_parent_id_unique" ON "pages_blocks_step_line_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_step_line_locales_parent_id_idx" ON "pages_blocks_step_line_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_module_section_bullets_order_idx" ON "pages_blocks_module_section_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_module_section_bullets_parent_id_idx" ON "pages_blocks_module_section_bullets" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_module_section_bullets_locales_locale_parent_id" ON "pages_blocks_module_section_bullets_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_module_section_bullets_locales_parent_id_idx" ON "pages_blocks_module_section_bullets_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_module_section_order_idx" ON "pages_blocks_module_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_module_section_parent_id_idx" ON "pages_blocks_module_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_module_section_path_idx" ON "pages_blocks_module_section" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_module_section_locales_locale_parent_id_unique" ON "pages_blocks_module_section_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_module_section_locales_parent_id_idx" ON "pages_blocks_module_section_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_plans_features_order_idx" ON "pages_blocks_price_list_plans_features" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_plans_features_parent_id_idx" ON "pages_blocks_price_list_plans_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_price_list_plans_features_locales_locale_parent" ON "pages_blocks_price_list_plans_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_price_list_plans_features_locales_parent_id_idx" ON "pages_blocks_price_list_plans_features_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_plans_order_idx" ON "pages_blocks_price_list_plans" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_plans_parent_id_idx" ON "pages_blocks_price_list_plans" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_price_list_plans_locales_locale_parent_id_uniqu" ON "pages_blocks_price_list_plans_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_price_list_plans_locales_parent_id_idx" ON "pages_blocks_price_list_plans_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_extras_items_order_idx" ON "pages_blocks_price_list_extras_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_extras_items_parent_id_idx" ON "pages_blocks_price_list_extras_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_price_list_extras_items_locales_locale_parent_i" ON "pages_blocks_price_list_extras_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_price_list_extras_items_locales_parent_id_idx" ON "pages_blocks_price_list_extras_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_order_idx" ON "pages_blocks_price_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_parent_id_idx" ON "pages_blocks_price_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_path_idx" ON "pages_blocks_price_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_price_list_locales_locale_parent_id_unique" ON "pages_blocks_price_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_price_list_locales_parent_id_idx" ON "pages_blocks_price_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_report_example_cards_order_idx" ON "pages_blocks_report_example_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_report_example_cards_parent_id_idx" ON "pages_blocks_report_example_cards" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_report_example_cards_locales_locale_parent_id_u" ON "pages_blocks_report_example_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_report_example_cards_locales_parent_id_idx" ON "pages_blocks_report_example_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_report_example_order_idx" ON "pages_blocks_report_example" USING btree ("_order");
  CREATE INDEX "pages_blocks_report_example_parent_id_idx" ON "pages_blocks_report_example" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_report_example_path_idx" ON "pages_blocks_report_example" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_report_example_locales_locale_parent_id_unique" ON "pages_blocks_report_example_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_report_example_locales_parent_id_idx" ON "pages_blocks_report_example_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_compare_two_left_rows_order_idx" ON "pages_blocks_compare_two_left_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_compare_two_left_rows_parent_id_idx" ON "pages_blocks_compare_two_left_rows" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_compare_two_left_rows_locales_locale_parent_id_" ON "pages_blocks_compare_two_left_rows_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_compare_two_left_rows_locales_parent_id_idx" ON "pages_blocks_compare_two_left_rows_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_compare_two_right_lines_order_idx" ON "pages_blocks_compare_two_right_lines" USING btree ("_order");
  CREATE INDEX "pages_blocks_compare_two_right_lines_parent_id_idx" ON "pages_blocks_compare_two_right_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_compare_two_right_lines_locales_locale_parent_i" ON "pages_blocks_compare_two_right_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_compare_two_right_lines_locales_parent_id_idx" ON "pages_blocks_compare_two_right_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_compare_two_order_idx" ON "pages_blocks_compare_two" USING btree ("_order");
  CREATE INDEX "pages_blocks_compare_two_parent_id_idx" ON "pages_blocks_compare_two" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_compare_two_path_idx" ON "pages_blocks_compare_two" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_compare_two_locales_locale_parent_id_unique" ON "pages_blocks_compare_two_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_compare_two_locales_parent_id_idx" ON "pages_blocks_compare_two_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_section_people_order_idx" ON "pages_blocks_people_section_people" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_section_people_parent_id_idx" ON "pages_blocks_people_section_people" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_people_section_people_locales_locale_parent_id_" ON "pages_blocks_people_section_people_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_people_section_people_locales_parent_id_idx" ON "pages_blocks_people_section_people_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_section_order_idx" ON "pages_blocks_people_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_people_section_parent_id_idx" ON "pages_blocks_people_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_people_section_path_idx" ON "pages_blocks_people_section" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_people_section_locales_locale_parent_id_unique" ON "pages_blocks_people_section_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_people_section_locales_parent_id_idx" ON "pages_blocks_people_section_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_asset_section_bullets_order_idx" ON "pages_blocks_asset_section_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_asset_section_bullets_parent_id_idx" ON "pages_blocks_asset_section_bullets" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_asset_section_bullets_locales_locale_parent_id_" ON "pages_blocks_asset_section_bullets_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_asset_section_bullets_locales_parent_id_idx" ON "pages_blocks_asset_section_bullets_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_asset_section_order_idx" ON "pages_blocks_asset_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_asset_section_parent_id_idx" ON "pages_blocks_asset_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_asset_section_path_idx" ON "pages_blocks_asset_section" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_asset_section_locales_locale_parent_id_unique" ON "pages_blocks_asset_section_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_asset_section_locales_parent_id_idx" ON "pages_blocks_asset_section_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_panel_order_idx" ON "pages_blocks_cta_panel" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_panel_parent_id_idx" ON "pages_blocks_cta_panel" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_panel_path_idx" ON "pages_blocks_cta_panel" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_cta_panel_locales_locale_parent_id_unique" ON "pages_blocks_cta_panel_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cta_panel_locales_parent_id_idx" ON "pages_blocks_cta_panel_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_rich_text_locales_locale_parent_id_unique" ON "pages_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_rich_text_locales_parent_id_idx" ON "pages_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_items_order_idx" ON "pages_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_items_parent_id_idx" ON "pages_blocks_faq_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_faq_items_locales_locale_parent_id_unique" ON "pages_blocks_faq_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_faq_items_locales_parent_id_idx" ON "pages_blocks_faq_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_faq_locales_locale_parent_id_unique" ON "pages_blocks_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_faq_locales_parent_id_idx" ON "pages_blocks_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_proof_order_idx" ON "pages_blocks_proof" USING btree ("_order");
  CREATE INDEX "pages_blocks_proof_parent_id_idx" ON "pages_blocks_proof" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_proof_path_idx" ON "pages_blocks_proof" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_proof_locales_locale_parent_id_unique" ON "pages_blocks_proof_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_proof_locales_parent_id_idx" ON "pages_blocks_proof_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_calculator_order_idx" ON "pages_blocks_calculator" USING btree ("_order");
  CREATE INDEX "pages_blocks_calculator_parent_id_idx" ON "pages_blocks_calculator" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_calculator_path_idx" ON "pages_blocks_calculator" USING btree ("_path");
  CREATE INDEX "pages_blocks_calculator_calculator_idx" ON "pages_blocks_calculator" USING btree ("calculator_id");
  CREATE UNIQUE INDEX "pages_blocks_calculator_locales_locale_parent_id_unique" ON "pages_blocks_calculator_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_calculator_locales_parent_id_idx" ON "pages_blocks_calculator_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_document_list_order_idx" ON "pages_blocks_document_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_document_list_parent_id_idx" ON "pages_blocks_document_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_document_list_path_idx" ON "pages_blocks_document_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_document_list_locales_locale_parent_id_unique" ON "pages_blocks_document_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_document_list_locales_parent_id_idx" ON "pages_blocks_document_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_form_order_idx" ON "pages_blocks_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_form_parent_id_idx" ON "pages_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_form_path_idx" ON "pages_blocks_form" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_form_locales_locale_parent_id_unique" ON "pages_blocks_form_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_form_locales_parent_id_idx" ON "pages_blocks_form_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_post_list_order_idx" ON "pages_blocks_post_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_post_list_parent_id_idx" ON "pages_blocks_post_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_post_list_path_idx" ON "pages_blocks_post_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_post_list_category_idx" ON "pages_blocks_post_list" USING btree ("category_id");
  CREATE INDEX "pages_blocks_post_list_series_idx" ON "pages_blocks_post_list" USING btree ("series_id");
  CREATE UNIQUE INDEX "pages_blocks_post_list_locales_locale_parent_id_unique" ON "pages_blocks_post_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_post_list_locales_parent_id_idx" ON "pages_blocks_post_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_glossary_list_order_idx" ON "pages_blocks_glossary_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_glossary_list_parent_id_idx" ON "pages_blocks_glossary_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_glossary_list_path_idx" ON "pages_blocks_glossary_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_glossary_list_locales_locale_parent_id_unique" ON "pages_blocks_glossary_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_glossary_list_locales_parent_id_idx" ON "pages_blocks_glossary_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_columns_order_idx" ON "pages_blocks_comparison_table_columns" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparison_table_columns_parent_id_idx" ON "pages_blocks_comparison_table_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_comparison_table_columns_locales_locale_parent_" ON "pages_blocks_comparison_table_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_columns_locales_parent_id_idx" ON "pages_blocks_comparison_table_columns_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_rows_cells_order_idx" ON "pages_blocks_comparison_table_rows_cells" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparison_table_rows_cells_parent_id_idx" ON "pages_blocks_comparison_table_rows_cells" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_comparison_table_rows_cells_locales_locale_pare" ON "pages_blocks_comparison_table_rows_cells_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_rows_cells_locales_parent__idx" ON "pages_blocks_comparison_table_rows_cells_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_rows_order_idx" ON "pages_blocks_comparison_table_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparison_table_rows_parent_id_idx" ON "pages_blocks_comparison_table_rows" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_comparison_table_rows_locales_locale_parent_id_" ON "pages_blocks_comparison_table_rows_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_rows_locales_parent_id_idx" ON "pages_blocks_comparison_table_rows_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_order_idx" ON "pages_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparison_table_parent_id_idx" ON "pages_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_path_idx" ON "pages_blocks_comparison_table" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_comparison_table_locales_locale_parent_id_uniqu" ON "pages_blocks_comparison_table_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_locales_parent_id_idx" ON "pages_blocks_comparison_table_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_row_stats_order_idx" ON "pages_blocks_stats_row_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_row_stats_parent_id_idx" ON "pages_blocks_stats_row_stats" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_stats_row_stats_locales_locale_parent_id_unique" ON "pages_blocks_stats_row_stats_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_stats_row_stats_locales_parent_id_idx" ON "pages_blocks_stats_row_stats_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_row_order_idx" ON "pages_blocks_stats_row" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_row_parent_id_idx" ON "pages_blocks_stats_row" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_row_path_idx" ON "pages_blocks_stats_row" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_stats_row_locales_locale_parent_id_unique" ON "pages_blocks_stats_row_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_stats_row_locales_parent_id_idx" ON "pages_blocks_stats_row_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_logos_order_idx" ON "pages_blocks_logo_strip_logos" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_strip_logos_parent_id_idx" ON "pages_blocks_logo_strip_logos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_logos_image_idx" ON "pages_blocks_logo_strip_logos" USING btree ("image_id");
  CREATE INDEX "pages_blocks_logo_strip_order_idx" ON "pages_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_strip_parent_id_idx" ON "pages_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_path_idx" ON "pages_blocks_logo_strip" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_logo_strip_locales_locale_parent_id_unique" ON "pages_blocks_logo_strip_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_locales_parent_id_idx" ON "pages_blocks_logo_strip_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_study_list_order_idx" ON "pages_blocks_case_study_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_study_list_parent_id_idx" ON "pages_blocks_case_study_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_study_list_path_idx" ON "pages_blocks_case_study_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_case_study_list_locales_locale_parent_id_unique" ON "pages_blocks_case_study_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_case_study_list_locales_parent_id_idx" ON "pages_blocks_case_study_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_kb_list_order_idx" ON "pages_blocks_kb_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_kb_list_parent_id_idx" ON "pages_blocks_kb_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_kb_list_path_idx" ON "pages_blocks_kb_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_kb_list_locales_locale_parent_id_unique" ON "pages_blocks_kb_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_kb_list_locales_parent_id_idx" ON "pages_blocks_kb_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_site_idx" ON "pages" USING btree ("site");
  CREATE INDEX "pages_seo_seo_og_image_idx" ON "pages" USING btree ("seo_og_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_slug_idx" ON "pages_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "pages_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_testimonials_id_idx" ON "pages_rels" USING btree ("testimonials_id");
  CREATE INDEX "pages_rels_documents_id_idx" ON "pages_rels" USING btree ("documents_id");
  CREATE INDEX "pages_rels_posts_id_idx" ON "pages_rels" USING btree ("posts_id");
  CREATE INDEX "pages_rels_case_studies_id_idx" ON "pages_rels" USING btree ("case_studies_id");
  CREATE INDEX "_pages_v_blocks_hero_band_order_idx" ON "_pages_v_blocks_hero_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_band_parent_id_idx" ON "_pages_v_blocks_hero_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_band_path_idx" ON "_pages_v_blocks_hero_band" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_hero_band_locales_locale_parent_id_unique" ON "_pages_v_blocks_hero_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_band_locales_parent_id_idx" ON "_pages_v_blocks_hero_band_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_value_cards_items_order_idx" ON "_pages_v_blocks_value_cards_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_value_cards_items_parent_id_idx" ON "_pages_v_blocks_value_cards_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_value_cards_items_locales_locale_parent_id_u" ON "_pages_v_blocks_value_cards_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_value_cards_items_locales_parent_id_idx" ON "_pages_v_blocks_value_cards_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_value_cards_order_idx" ON "_pages_v_blocks_value_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_value_cards_parent_id_idx" ON "_pages_v_blocks_value_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_value_cards_path_idx" ON "_pages_v_blocks_value_cards" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_value_cards_locales_locale_parent_id_unique" ON "_pages_v_blocks_value_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_value_cards_locales_parent_id_idx" ON "_pages_v_blocks_value_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_product_band_order_idx" ON "_pages_v_blocks_product_band" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_product_band_parent_id_idx" ON "_pages_v_blocks_product_band" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_product_band_path_idx" ON "_pages_v_blocks_product_band" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_product_band_locales_locale_parent_id_unique" ON "_pages_v_blocks_product_band_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_product_band_locales_parent_id_idx" ON "_pages_v_blocks_product_band_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_cards_items_order_idx" ON "_pages_v_blocks_timeline_cards_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_cards_items_parent_id_idx" ON "_pages_v_blocks_timeline_cards_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_timeline_cards_items_locales_locale_parent_i" ON "_pages_v_blocks_timeline_cards_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_cards_items_locales_parent_id_idx" ON "_pages_v_blocks_timeline_cards_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_cards_order_idx" ON "_pages_v_blocks_timeline_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_cards_parent_id_idx" ON "_pages_v_blocks_timeline_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_cards_path_idx" ON "_pages_v_blocks_timeline_cards" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_timeline_cards_locales_locale_parent_id_uniq" ON "_pages_v_blocks_timeline_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_cards_locales_parent_id_idx" ON "_pages_v_blocks_timeline_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_factor_list_items_order_idx" ON "_pages_v_blocks_factor_list_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_factor_list_items_parent_id_idx" ON "_pages_v_blocks_factor_list_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_factor_list_items_locales_locale_parent_id_u" ON "_pages_v_blocks_factor_list_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_factor_list_items_locales_parent_id_idx" ON "_pages_v_blocks_factor_list_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_factor_list_order_idx" ON "_pages_v_blocks_factor_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_factor_list_parent_id_idx" ON "_pages_v_blocks_factor_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_factor_list_path_idx" ON "_pages_v_blocks_factor_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_factor_list_locales_locale_parent_id_unique" ON "_pages_v_blocks_factor_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_factor_list_locales_parent_id_idx" ON "_pages_v_blocks_factor_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_step_line_items_order_idx" ON "_pages_v_blocks_step_line_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_step_line_items_parent_id_idx" ON "_pages_v_blocks_step_line_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_step_line_items_locales_locale_parent_id_uni" ON "_pages_v_blocks_step_line_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_step_line_items_locales_parent_id_idx" ON "_pages_v_blocks_step_line_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_step_line_order_idx" ON "_pages_v_blocks_step_line" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_step_line_parent_id_idx" ON "_pages_v_blocks_step_line" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_step_line_path_idx" ON "_pages_v_blocks_step_line" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_step_line_locales_locale_parent_id_unique" ON "_pages_v_blocks_step_line_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_step_line_locales_parent_id_idx" ON "_pages_v_blocks_step_line_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_module_section_bullets_order_idx" ON "_pages_v_blocks_module_section_bullets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_module_section_bullets_parent_id_idx" ON "_pages_v_blocks_module_section_bullets" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_module_section_bullets_locales_locale_parent" ON "_pages_v_blocks_module_section_bullets_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_module_section_bullets_locales_parent_id_idx" ON "_pages_v_blocks_module_section_bullets_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_module_section_order_idx" ON "_pages_v_blocks_module_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_module_section_parent_id_idx" ON "_pages_v_blocks_module_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_module_section_path_idx" ON "_pages_v_blocks_module_section" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_module_section_locales_locale_parent_id_uniq" ON "_pages_v_blocks_module_section_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_module_section_locales_parent_id_idx" ON "_pages_v_blocks_module_section_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_plans_features_order_idx" ON "_pages_v_blocks_price_list_plans_features" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_plans_features_parent_id_idx" ON "_pages_v_blocks_price_list_plans_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_price_list_plans_features_locales_locale_par" ON "_pages_v_blocks_price_list_plans_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_plans_features_locales_parent_idx" ON "_pages_v_blocks_price_list_plans_features_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_plans_order_idx" ON "_pages_v_blocks_price_list_plans" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_plans_parent_id_idx" ON "_pages_v_blocks_price_list_plans" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_price_list_plans_locales_locale_parent_id_un" ON "_pages_v_blocks_price_list_plans_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_plans_locales_parent_id_idx" ON "_pages_v_blocks_price_list_plans_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_order_idx" ON "_pages_v_blocks_price_list_extras_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_parent_id_idx" ON "_pages_v_blocks_price_list_extras_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_price_list_extras_items_locales_locale_paren" ON "_pages_v_blocks_price_list_extras_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_locales_parent_i_idx" ON "_pages_v_blocks_price_list_extras_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_order_idx" ON "_pages_v_blocks_price_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_parent_id_idx" ON "_pages_v_blocks_price_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_path_idx" ON "_pages_v_blocks_price_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_price_list_locales_locale_parent_id_unique" ON "_pages_v_blocks_price_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_locales_parent_id_idx" ON "_pages_v_blocks_price_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_report_example_cards_order_idx" ON "_pages_v_blocks_report_example_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_report_example_cards_parent_id_idx" ON "_pages_v_blocks_report_example_cards" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_report_example_cards_locales_locale_parent_i" ON "_pages_v_blocks_report_example_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_report_example_cards_locales_parent_id_idx" ON "_pages_v_blocks_report_example_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_report_example_order_idx" ON "_pages_v_blocks_report_example" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_report_example_parent_id_idx" ON "_pages_v_blocks_report_example" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_report_example_path_idx" ON "_pages_v_blocks_report_example" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_report_example_locales_locale_parent_id_uniq" ON "_pages_v_blocks_report_example_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_report_example_locales_parent_id_idx" ON "_pages_v_blocks_report_example_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_left_rows_order_idx" ON "_pages_v_blocks_compare_two_left_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_compare_two_left_rows_parent_id_idx" ON "_pages_v_blocks_compare_two_left_rows" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_compare_two_left_rows_locales_locale_parent_" ON "_pages_v_blocks_compare_two_left_rows_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_left_rows_locales_parent_id_idx" ON "_pages_v_blocks_compare_two_left_rows_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_right_lines_order_idx" ON "_pages_v_blocks_compare_two_right_lines" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_compare_two_right_lines_parent_id_idx" ON "_pages_v_blocks_compare_two_right_lines" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_compare_two_right_lines_locales_locale_paren" ON "_pages_v_blocks_compare_two_right_lines_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_right_lines_locales_parent_i_idx" ON "_pages_v_blocks_compare_two_right_lines_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_order_idx" ON "_pages_v_blocks_compare_two" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_compare_two_parent_id_idx" ON "_pages_v_blocks_compare_two" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_path_idx" ON "_pages_v_blocks_compare_two" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_compare_two_locales_locale_parent_id_unique" ON "_pages_v_blocks_compare_two_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_compare_two_locales_parent_id_idx" ON "_pages_v_blocks_compare_two_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_section_people_order_idx" ON "_pages_v_blocks_people_section_people" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_section_people_parent_id_idx" ON "_pages_v_blocks_people_section_people" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_people_section_people_locales_locale_parent_" ON "_pages_v_blocks_people_section_people_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_people_section_people_locales_parent_id_idx" ON "_pages_v_blocks_people_section_people_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_section_order_idx" ON "_pages_v_blocks_people_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_people_section_parent_id_idx" ON "_pages_v_blocks_people_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_people_section_path_idx" ON "_pages_v_blocks_people_section" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_people_section_locales_locale_parent_id_uniq" ON "_pages_v_blocks_people_section_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_people_section_locales_parent_id_idx" ON "_pages_v_blocks_people_section_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_asset_section_bullets_order_idx" ON "_pages_v_blocks_asset_section_bullets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_asset_section_bullets_parent_id_idx" ON "_pages_v_blocks_asset_section_bullets" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_asset_section_bullets_locales_locale_parent_" ON "_pages_v_blocks_asset_section_bullets_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_asset_section_bullets_locales_parent_id_idx" ON "_pages_v_blocks_asset_section_bullets_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_asset_section_order_idx" ON "_pages_v_blocks_asset_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_asset_section_parent_id_idx" ON "_pages_v_blocks_asset_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_asset_section_path_idx" ON "_pages_v_blocks_asset_section" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_asset_section_locales_locale_parent_id_uniqu" ON "_pages_v_blocks_asset_section_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_asset_section_locales_parent_id_idx" ON "_pages_v_blocks_asset_section_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_panel_order_idx" ON "_pages_v_blocks_cta_panel" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_panel_parent_id_idx" ON "_pages_v_blocks_cta_panel" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_panel_path_idx" ON "_pages_v_blocks_cta_panel" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_cta_panel_locales_locale_parent_id_unique" ON "_pages_v_blocks_cta_panel_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_panel_locales_parent_id_idx" ON "_pages_v_blocks_cta_panel_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_rich_text_locales_locale_parent_id_unique" ON "_pages_v_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_locales_parent_id_idx" ON "_pages_v_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_items_order_idx" ON "_pages_v_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_items_parent_id_idx" ON "_pages_v_blocks_faq_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_faq_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_faq_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_items_locales_parent_id_idx" ON "_pages_v_blocks_faq_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_order_idx" ON "_pages_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_parent_id_idx" ON "_pages_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_path_idx" ON "_pages_v_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_faq_locales_locale_parent_id_unique" ON "_pages_v_blocks_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_locales_parent_id_idx" ON "_pages_v_blocks_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_proof_order_idx" ON "_pages_v_blocks_proof" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_proof_parent_id_idx" ON "_pages_v_blocks_proof" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_proof_path_idx" ON "_pages_v_blocks_proof" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_proof_locales_locale_parent_id_unique" ON "_pages_v_blocks_proof_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_proof_locales_parent_id_idx" ON "_pages_v_blocks_proof_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_order_idx" ON "_pages_v_blocks_calculator" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_calculator_parent_id_idx" ON "_pages_v_blocks_calculator" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_path_idx" ON "_pages_v_blocks_calculator" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_calculator_calculator_idx" ON "_pages_v_blocks_calculator" USING btree ("calculator_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_calculator_locales_locale_parent_id_unique" ON "_pages_v_blocks_calculator_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_locales_parent_id_idx" ON "_pages_v_blocks_calculator_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_document_list_order_idx" ON "_pages_v_blocks_document_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_document_list_parent_id_idx" ON "_pages_v_blocks_document_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_document_list_path_idx" ON "_pages_v_blocks_document_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_document_list_locales_locale_parent_id_uniqu" ON "_pages_v_blocks_document_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_document_list_locales_parent_id_idx" ON "_pages_v_blocks_document_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_form_order_idx" ON "_pages_v_blocks_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_form_parent_id_idx" ON "_pages_v_blocks_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_form_path_idx" ON "_pages_v_blocks_form" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_form_locales_locale_parent_id_unique" ON "_pages_v_blocks_form_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_form_locales_parent_id_idx" ON "_pages_v_blocks_form_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_post_list_order_idx" ON "_pages_v_blocks_post_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_post_list_parent_id_idx" ON "_pages_v_blocks_post_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_post_list_path_idx" ON "_pages_v_blocks_post_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_post_list_category_idx" ON "_pages_v_blocks_post_list" USING btree ("category_id");
  CREATE INDEX "_pages_v_blocks_post_list_series_idx" ON "_pages_v_blocks_post_list" USING btree ("series_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_post_list_locales_locale_parent_id_unique" ON "_pages_v_blocks_post_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_post_list_locales_parent_id_idx" ON "_pages_v_blocks_post_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_glossary_list_order_idx" ON "_pages_v_blocks_glossary_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_glossary_list_parent_id_idx" ON "_pages_v_blocks_glossary_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_glossary_list_path_idx" ON "_pages_v_blocks_glossary_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_glossary_list_locales_locale_parent_id_uniqu" ON "_pages_v_blocks_glossary_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_glossary_list_locales_parent_id_idx" ON "_pages_v_blocks_glossary_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_columns_order_idx" ON "_pages_v_blocks_comparison_table_columns" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_comparison_table_columns_parent_id_idx" ON "_pages_v_blocks_comparison_table_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_comparison_table_columns_locales_locale_pare" ON "_pages_v_blocks_comparison_table_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_columns_locales_parent__idx" ON "_pages_v_blocks_comparison_table_columns_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_cells_order_idx" ON "_pages_v_blocks_comparison_table_rows_cells" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_cells_parent_id_idx" ON "_pages_v_blocks_comparison_table_rows_cells" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_comparison_table_rows_cells_locales_locale_p" ON "_pages_v_blocks_comparison_table_rows_cells_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_cells_locales_pare_idx" ON "_pages_v_blocks_comparison_table_rows_cells_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_order_idx" ON "_pages_v_blocks_comparison_table_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_parent_id_idx" ON "_pages_v_blocks_comparison_table_rows" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_comparison_table_rows_locales_locale_parent_" ON "_pages_v_blocks_comparison_table_rows_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_locales_parent_id_idx" ON "_pages_v_blocks_comparison_table_rows_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_order_idx" ON "_pages_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_comparison_table_parent_id_idx" ON "_pages_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_path_idx" ON "_pages_v_blocks_comparison_table" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_comparison_table_locales_locale_parent_id_un" ON "_pages_v_blocks_comparison_table_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_locales_parent_id_idx" ON "_pages_v_blocks_comparison_table_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_stats_order_idx" ON "_pages_v_blocks_stats_row_stats" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_row_stats_parent_id_idx" ON "_pages_v_blocks_stats_row_stats" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_stats_row_stats_locales_locale_parent_id_uni" ON "_pages_v_blocks_stats_row_stats_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_stats_locales_parent_id_idx" ON "_pages_v_blocks_stats_row_stats_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_order_idx" ON "_pages_v_blocks_stats_row" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_row_parent_id_idx" ON "_pages_v_blocks_stats_row" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_path_idx" ON "_pages_v_blocks_stats_row" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_stats_row_locales_locale_parent_id_unique" ON "_pages_v_blocks_stats_row_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_row_locales_parent_id_idx" ON "_pages_v_blocks_stats_row_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_logos_order_idx" ON "_pages_v_blocks_logo_strip_logos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_strip_logos_parent_id_idx" ON "_pages_v_blocks_logo_strip_logos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_logos_image_idx" ON "_pages_v_blocks_logo_strip_logos" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_order_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_strip_parent_id_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_path_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_logo_strip_locales_locale_parent_id_unique" ON "_pages_v_blocks_logo_strip_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_locales_parent_id_idx" ON "_pages_v_blocks_logo_strip_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_study_list_order_idx" ON "_pages_v_blocks_case_study_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_case_study_list_parent_id_idx" ON "_pages_v_blocks_case_study_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_study_list_path_idx" ON "_pages_v_blocks_case_study_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_case_study_list_locales_locale_parent_id_uni" ON "_pages_v_blocks_case_study_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_case_study_list_locales_parent_id_idx" ON "_pages_v_blocks_case_study_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_kb_list_order_idx" ON "_pages_v_blocks_kb_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_kb_list_parent_id_idx" ON "_pages_v_blocks_kb_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_kb_list_path_idx" ON "_pages_v_blocks_kb_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_kb_list_locales_locale_parent_id_unique" ON "_pages_v_blocks_kb_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_kb_list_locales_parent_id_idx" ON "_pages_v_blocks_kb_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_site_idx" ON "_pages_v" USING btree ("version_site");
  CREATE INDEX "_pages_v_version_seo_version_seo_og_image_idx" ON "_pages_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_snapshot_idx" ON "_pages_v" USING btree ("snapshot");
  CREATE INDEX "_pages_v_published_locale_idx" ON "_pages_v" USING btree ("published_locale");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_testimonials_id_idx" ON "_pages_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_pages_v_rels_documents_id_idx" ON "_pages_v_rels" USING btree ("documents_id");
  CREATE INDEX "_pages_v_rels_posts_id_idx" ON "_pages_v_rels" USING btree ("posts_id");
  CREATE INDEX "_pages_v_rels_case_studies_id_idx" ON "_pages_v_rels" USING btree ("case_studies_id");
  CREATE INDEX "posts_tags_order_idx" ON "posts_tags" USING btree ("_order");
  CREATE INDEX "posts_tags_parent_id_idx" ON "posts_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "posts_tags_locales_locale_parent_id_unique" ON "posts_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_tags_locales_parent_id_idx" ON "posts_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "posts_cross_site_links_order_idx" ON "posts_cross_site_links" USING btree ("_order");
  CREATE INDEX "posts_cross_site_links_parent_id_idx" ON "posts_cross_site_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "posts_cross_site_links_locales_locale_parent_id_unique" ON "posts_cross_site_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_cross_site_links_locales_parent_id_idx" ON "posts_cross_site_links_locales" USING btree ("_parent_id");
  CREATE INDEX "posts_faq_order_idx" ON "posts_faq" USING btree ("_order");
  CREATE INDEX "posts_faq_parent_id_idx" ON "posts_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "posts_faq_locales_locale_parent_id_unique" ON "posts_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_faq_locales_parent_id_idx" ON "posts_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "posts_site_idx" ON "posts" USING btree ("site");
  CREATE INDEX "posts_cover_idx" ON "posts" USING btree ("cover_id");
  CREATE INDEX "posts_author_idx" ON "posts" USING btree ("author_id");
  CREATE INDEX "posts_reviewer_idx" ON "posts" USING btree ("reviewer_id");
  CREATE INDEX "posts_category_idx" ON "posts" USING btree ("category_id");
  CREATE INDEX "posts_series_idx" ON "posts" USING btree ("series_id");
  CREATE INDEX "posts_seo_seo_og_image_idx" ON "posts" USING btree ("seo_og_image_id");
  CREATE INDEX "posts_updated_at_idx" ON "posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "posts_slug_idx" ON "posts_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "posts_locales_locale_parent_id_unique" ON "posts_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_locales_parent_id_idx" ON "posts_locales" USING btree ("_parent_id");
  CREATE INDEX "posts_rels_order_idx" ON "posts_rels" USING btree ("order");
  CREATE INDEX "posts_rels_parent_idx" ON "posts_rels" USING btree ("parent_id");
  CREATE INDEX "posts_rels_path_idx" ON "posts_rels" USING btree ("path");
  CREATE INDEX "posts_rels_posts_id_idx" ON "posts_rels" USING btree ("posts_id");
  CREATE INDEX "_posts_v_version_tags_order_idx" ON "_posts_v_version_tags" USING btree ("_order");
  CREATE INDEX "_posts_v_version_tags_parent_id_idx" ON "_posts_v_version_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_posts_v_version_tags_locales_locale_parent_id_unique" ON "_posts_v_version_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_version_tags_locales_parent_id_idx" ON "_posts_v_version_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_cross_site_links_order_idx" ON "_posts_v_version_cross_site_links" USING btree ("_order");
  CREATE INDEX "_posts_v_version_cross_site_links_parent_id_idx" ON "_posts_v_version_cross_site_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_posts_v_version_cross_site_links_locales_locale_parent_id_u" ON "_posts_v_version_cross_site_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_version_cross_site_links_locales_parent_id_idx" ON "_posts_v_version_cross_site_links_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_faq_order_idx" ON "_posts_v_version_faq" USING btree ("_order");
  CREATE INDEX "_posts_v_version_faq_parent_id_idx" ON "_posts_v_version_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_posts_v_version_faq_locales_locale_parent_id_unique" ON "_posts_v_version_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_version_faq_locales_parent_id_idx" ON "_posts_v_version_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_site_idx" ON "_posts_v" USING btree ("version_site");
  CREATE INDEX "_posts_v_version_version_cover_idx" ON "_posts_v" USING btree ("version_cover_id");
  CREATE INDEX "_posts_v_version_version_author_idx" ON "_posts_v" USING btree ("version_author_id");
  CREATE INDEX "_posts_v_version_version_reviewer_idx" ON "_posts_v" USING btree ("version_reviewer_id");
  CREATE INDEX "_posts_v_version_version_category_idx" ON "_posts_v" USING btree ("version_category_id");
  CREATE INDEX "_posts_v_version_version_series_idx" ON "_posts_v" USING btree ("version_series_id");
  CREATE INDEX "_posts_v_version_seo_version_seo_og_image_idx" ON "_posts_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_snapshot_idx" ON "_posts_v" USING btree ("snapshot");
  CREATE INDEX "_posts_v_published_locale_idx" ON "_posts_v" USING btree ("published_locale");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_posts_v_locales_locale_parent_id_unique" ON "_posts_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_locales_parent_id_idx" ON "_posts_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_rels_order_idx" ON "_posts_v_rels" USING btree ("order");
  CREATE INDEX "_posts_v_rels_parent_idx" ON "_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_v_rels_path_idx" ON "_posts_v_rels" USING btree ("path");
  CREATE INDEX "_posts_v_rels_posts_id_idx" ON "_posts_v_rels" USING btree ("posts_id");
  CREATE INDEX "categories_site_idx" ON "categories" USING btree ("site");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE INDEX "categories_slug_idx" ON "categories_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "categories_locales_locale_parent_id_unique" ON "categories_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "categories_locales_parent_id_idx" ON "categories_locales" USING btree ("_parent_id");
  CREATE INDEX "series_site_idx" ON "series" USING btree ("site");
  CREATE INDEX "series_updated_at_idx" ON "series" USING btree ("updated_at");
  CREATE INDEX "series_created_at_idx" ON "series" USING btree ("created_at");
  CREATE INDEX "series_slug_idx" ON "series_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "series_locales_locale_parent_id_unique" ON "series_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "series_locales_parent_id_idx" ON "series_locales" USING btree ("_parent_id");
  CREATE INDEX "services_pricing_includes_order_idx" ON "services_pricing_includes" USING btree ("_order");
  CREATE INDEX "services_pricing_includes_parent_id_idx" ON "services_pricing_includes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "services_pricing_includes_locales_locale_parent_id_unique" ON "services_pricing_includes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_pricing_includes_locales_parent_id_idx" ON "services_pricing_includes_locales" USING btree ("_parent_id");
  CREATE INDEX "services_pricing_excludes_order_idx" ON "services_pricing_excludes" USING btree ("_order");
  CREATE INDEX "services_pricing_excludes_parent_id_idx" ON "services_pricing_excludes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "services_pricing_excludes_locales_locale_parent_id_unique" ON "services_pricing_excludes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_pricing_excludes_locales_parent_id_idx" ON "services_pricing_excludes_locales" USING btree ("_parent_id");
  CREATE INDEX "services_pricing_order_idx" ON "services_pricing" USING btree ("_order");
  CREATE INDEX "services_pricing_parent_id_idx" ON "services_pricing" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "services_pricing_locales_locale_parent_id_unique" ON "services_pricing_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_pricing_locales_parent_id_idx" ON "services_pricing_locales" USING btree ("_parent_id");
  CREATE INDEX "services_process_order_idx" ON "services_process" USING btree ("_order");
  CREATE INDEX "services_process_parent_id_idx" ON "services_process" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "services_process_locales_locale_parent_id_unique" ON "services_process_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_process_locales_parent_id_idx" ON "services_process_locales" USING btree ("_parent_id");
  CREATE INDEX "services_faq_order_idx" ON "services_faq" USING btree ("_order");
  CREATE INDEX "services_faq_parent_id_idx" ON "services_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "services_faq_locales_locale_parent_id_unique" ON "services_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_faq_locales_parent_id_idx" ON "services_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "services_site_idx" ON "services" USING btree ("site");
  CREATE INDEX "services_seo_seo_og_image_idx" ON "services" USING btree ("seo_og_image_id");
  CREATE INDEX "services_updated_at_idx" ON "services" USING btree ("updated_at");
  CREATE INDEX "services_created_at_idx" ON "services" USING btree ("created_at");
  CREATE INDEX "services__status_idx" ON "services" USING btree ("_status");
  CREATE INDEX "services_slug_idx" ON "services_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "services_locales_locale_parent_id_unique" ON "services_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "services_locales_parent_id_idx" ON "services_locales" USING btree ("_parent_id");
  CREATE INDEX "services_rels_order_idx" ON "services_rels" USING btree ("order");
  CREATE INDEX "services_rels_parent_idx" ON "services_rels" USING btree ("parent_id");
  CREATE INDEX "services_rels_path_idx" ON "services_rels" USING btree ("path");
  CREATE INDEX "services_rels_testimonials_id_idx" ON "services_rels" USING btree ("testimonials_id");
  CREATE INDEX "_services_v_version_pricing_includes_order_idx" ON "_services_v_version_pricing_includes" USING btree ("_order");
  CREATE INDEX "_services_v_version_pricing_includes_parent_id_idx" ON "_services_v_version_pricing_includes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_services_v_version_pricing_includes_locales_locale_parent_i" ON "_services_v_version_pricing_includes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_version_pricing_includes_locales_parent_id_idx" ON "_services_v_version_pricing_includes_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_pricing_excludes_order_idx" ON "_services_v_version_pricing_excludes" USING btree ("_order");
  CREATE INDEX "_services_v_version_pricing_excludes_parent_id_idx" ON "_services_v_version_pricing_excludes" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_services_v_version_pricing_excludes_locales_locale_parent_i" ON "_services_v_version_pricing_excludes_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_version_pricing_excludes_locales_parent_id_idx" ON "_services_v_version_pricing_excludes_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_pricing_order_idx" ON "_services_v_version_pricing" USING btree ("_order");
  CREATE INDEX "_services_v_version_pricing_parent_id_idx" ON "_services_v_version_pricing" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_services_v_version_pricing_locales_locale_parent_id_unique" ON "_services_v_version_pricing_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_version_pricing_locales_parent_id_idx" ON "_services_v_version_pricing_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_process_order_idx" ON "_services_v_version_process" USING btree ("_order");
  CREATE INDEX "_services_v_version_process_parent_id_idx" ON "_services_v_version_process" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_services_v_version_process_locales_locale_parent_id_unique" ON "_services_v_version_process_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_version_process_locales_parent_id_idx" ON "_services_v_version_process_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_faq_order_idx" ON "_services_v_version_faq" USING btree ("_order");
  CREATE INDEX "_services_v_version_faq_parent_id_idx" ON "_services_v_version_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_services_v_version_faq_locales_locale_parent_id_unique" ON "_services_v_version_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_version_faq_locales_parent_id_idx" ON "_services_v_version_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_parent_idx" ON "_services_v" USING btree ("parent_id");
  CREATE INDEX "_services_v_version_version_site_idx" ON "_services_v" USING btree ("version_site");
  CREATE INDEX "_services_v_version_seo_version_seo_og_image_idx" ON "_services_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_services_v_version_version_updated_at_idx" ON "_services_v" USING btree ("version_updated_at");
  CREATE INDEX "_services_v_version_version_created_at_idx" ON "_services_v" USING btree ("version_created_at");
  CREATE INDEX "_services_v_version_version__status_idx" ON "_services_v" USING btree ("version__status");
  CREATE INDEX "_services_v_created_at_idx" ON "_services_v" USING btree ("created_at");
  CREATE INDEX "_services_v_updated_at_idx" ON "_services_v" USING btree ("updated_at");
  CREATE INDEX "_services_v_snapshot_idx" ON "_services_v" USING btree ("snapshot");
  CREATE INDEX "_services_v_published_locale_idx" ON "_services_v" USING btree ("published_locale");
  CREATE INDEX "_services_v_latest_idx" ON "_services_v" USING btree ("latest");
  CREATE INDEX "_services_v_version_version_slug_idx" ON "_services_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_services_v_locales_locale_parent_id_unique" ON "_services_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_services_v_locales_parent_id_idx" ON "_services_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_services_v_rels_order_idx" ON "_services_v_rels" USING btree ("order");
  CREATE INDEX "_services_v_rels_parent_idx" ON "_services_v_rels" USING btree ("parent_id");
  CREATE INDEX "_services_v_rels_path_idx" ON "_services_v_rels" USING btree ("path");
  CREATE INDEX "_services_v_rels_testimonials_id_idx" ON "_services_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "industries_code_idx" ON "industries" USING btree ("code");
  CREATE INDEX "industries_seo_seo_og_image_idx" ON "industries" USING btree ("seo_og_image_id");
  CREATE INDEX "industries_updated_at_idx" ON "industries" USING btree ("updated_at");
  CREATE INDEX "industries_created_at_idx" ON "industries" USING btree ("created_at");
  CREATE INDEX "industries__status_idx" ON "industries" USING btree ("_status");
  CREATE INDEX "industries_slug_idx" ON "industries_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "industries_locales_locale_parent_id_unique" ON "industries_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "industries_locales_parent_id_idx" ON "industries_locales" USING btree ("_parent_id");
  CREATE INDEX "_industries_v_parent_idx" ON "_industries_v" USING btree ("parent_id");
  CREATE INDEX "_industries_v_version_version_code_idx" ON "_industries_v" USING btree ("version_code");
  CREATE INDEX "_industries_v_version_seo_version_seo_og_image_idx" ON "_industries_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_industries_v_version_version_updated_at_idx" ON "_industries_v" USING btree ("version_updated_at");
  CREATE INDEX "_industries_v_version_version_created_at_idx" ON "_industries_v" USING btree ("version_created_at");
  CREATE INDEX "_industries_v_version_version__status_idx" ON "_industries_v" USING btree ("version__status");
  CREATE INDEX "_industries_v_created_at_idx" ON "_industries_v" USING btree ("created_at");
  CREATE INDEX "_industries_v_updated_at_idx" ON "_industries_v" USING btree ("updated_at");
  CREATE INDEX "_industries_v_snapshot_idx" ON "_industries_v" USING btree ("snapshot");
  CREATE INDEX "_industries_v_published_locale_idx" ON "_industries_v" USING btree ("published_locale");
  CREATE INDEX "_industries_v_latest_idx" ON "_industries_v" USING btree ("latest");
  CREATE INDEX "_industries_v_version_version_slug_idx" ON "_industries_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_industries_v_locales_locale_parent_id_unique" ON "_industries_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_industries_v_locales_parent_id_idx" ON "_industries_v_locales" USING btree ("_parent_id");
  CREATE INDEX "glossary_site_idx" ON "glossary" USING btree ("site");
  CREATE INDEX "glossary_seo_seo_og_image_idx" ON "glossary" USING btree ("seo_og_image_id");
  CREATE INDEX "glossary_updated_at_idx" ON "glossary" USING btree ("updated_at");
  CREATE INDEX "glossary_created_at_idx" ON "glossary" USING btree ("created_at");
  CREATE INDEX "glossary__status_idx" ON "glossary" USING btree ("_status");
  CREATE INDEX "glossary_slug_idx" ON "glossary_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "glossary_locales_locale_parent_id_unique" ON "glossary_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "glossary_locales_parent_id_idx" ON "glossary_locales" USING btree ("_parent_id");
  CREATE INDEX "glossary_rels_order_idx" ON "glossary_rels" USING btree ("order");
  CREATE INDEX "glossary_rels_parent_idx" ON "glossary_rels" USING btree ("parent_id");
  CREATE INDEX "glossary_rels_path_idx" ON "glossary_rels" USING btree ("path");
  CREATE INDEX "glossary_rels_glossary_id_idx" ON "glossary_rels" USING btree ("glossary_id");
  CREATE INDEX "_glossary_v_parent_idx" ON "_glossary_v" USING btree ("parent_id");
  CREATE INDEX "_glossary_v_version_version_site_idx" ON "_glossary_v" USING btree ("version_site");
  CREATE INDEX "_glossary_v_version_seo_version_seo_og_image_idx" ON "_glossary_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_glossary_v_version_version_updated_at_idx" ON "_glossary_v" USING btree ("version_updated_at");
  CREATE INDEX "_glossary_v_version_version_created_at_idx" ON "_glossary_v" USING btree ("version_created_at");
  CREATE INDEX "_glossary_v_version_version__status_idx" ON "_glossary_v" USING btree ("version__status");
  CREATE INDEX "_glossary_v_created_at_idx" ON "_glossary_v" USING btree ("created_at");
  CREATE INDEX "_glossary_v_updated_at_idx" ON "_glossary_v" USING btree ("updated_at");
  CREATE INDEX "_glossary_v_snapshot_idx" ON "_glossary_v" USING btree ("snapshot");
  CREATE INDEX "_glossary_v_published_locale_idx" ON "_glossary_v" USING btree ("published_locale");
  CREATE INDEX "_glossary_v_latest_idx" ON "_glossary_v" USING btree ("latest");
  CREATE INDEX "_glossary_v_version_version_slug_idx" ON "_glossary_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_glossary_v_locales_locale_parent_id_unique" ON "_glossary_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_glossary_v_locales_parent_id_idx" ON "_glossary_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_glossary_v_rels_order_idx" ON "_glossary_v_rels" USING btree ("order");
  CREATE INDEX "_glossary_v_rels_parent_idx" ON "_glossary_v_rels" USING btree ("parent_id");
  CREATE INDEX "_glossary_v_rels_path_idx" ON "_glossary_v_rels" USING btree ("path");
  CREATE INDEX "_glossary_v_rels_glossary_id_idx" ON "_glossary_v_rels" USING btree ("glossary_id");
  CREATE INDEX "case_studies_metrics_order_idx" ON "case_studies_metrics" USING btree ("_order");
  CREATE INDEX "case_studies_metrics_parent_id_idx" ON "case_studies_metrics" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "case_studies_metrics_locales_locale_parent_id_unique" ON "case_studies_metrics_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "case_studies_metrics_locales_parent_id_idx" ON "case_studies_metrics_locales" USING btree ("_parent_id");
  CREATE INDEX "case_studies_site_idx" ON "case_studies" USING btree ("site");
  CREATE INDEX "case_studies_seo_seo_og_image_idx" ON "case_studies" USING btree ("seo_og_image_id");
  CREATE INDEX "case_studies_updated_at_idx" ON "case_studies" USING btree ("updated_at");
  CREATE INDEX "case_studies_created_at_idx" ON "case_studies" USING btree ("created_at");
  CREATE INDEX "case_studies__status_idx" ON "case_studies" USING btree ("_status");
  CREATE INDEX "case_studies_slug_idx" ON "case_studies_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "case_studies_locales_locale_parent_id_unique" ON "case_studies_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "case_studies_locales_parent_id_idx" ON "case_studies_locales" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_version_metrics_order_idx" ON "_case_studies_v_version_metrics" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_metrics_parent_id_idx" ON "_case_studies_v_version_metrics" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_case_studies_v_version_metrics_locales_locale_parent_id_uni" ON "_case_studies_v_version_metrics_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_case_studies_v_version_metrics_locales_parent_id_idx" ON "_case_studies_v_version_metrics_locales" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_parent_idx" ON "_case_studies_v" USING btree ("parent_id");
  CREATE INDEX "_case_studies_v_version_version_site_idx" ON "_case_studies_v" USING btree ("version_site");
  CREATE INDEX "_case_studies_v_version_seo_version_seo_og_image_idx" ON "_case_studies_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_case_studies_v_version_version_updated_at_idx" ON "_case_studies_v" USING btree ("version_updated_at");
  CREATE INDEX "_case_studies_v_version_version_created_at_idx" ON "_case_studies_v" USING btree ("version_created_at");
  CREATE INDEX "_case_studies_v_version_version__status_idx" ON "_case_studies_v" USING btree ("version__status");
  CREATE INDEX "_case_studies_v_created_at_idx" ON "_case_studies_v" USING btree ("created_at");
  CREATE INDEX "_case_studies_v_updated_at_idx" ON "_case_studies_v" USING btree ("updated_at");
  CREATE INDEX "_case_studies_v_snapshot_idx" ON "_case_studies_v" USING btree ("snapshot");
  CREATE INDEX "_case_studies_v_published_locale_idx" ON "_case_studies_v" USING btree ("published_locale");
  CREATE INDEX "_case_studies_v_latest_idx" ON "_case_studies_v" USING btree ("latest");
  CREATE INDEX "_case_studies_v_version_version_slug_idx" ON "_case_studies_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_case_studies_v_locales_locale_parent_id_unique" ON "_case_studies_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_case_studies_v_locales_parent_id_idx" ON "_case_studies_v_locales" USING btree ("_parent_id");
  CREATE INDEX "testimonials_site_idx" ON "testimonials" USING btree ("site");
  CREATE INDEX "testimonials_photo_idx" ON "testimonials" USING btree ("photo_id");
  CREATE INDEX "testimonials_logo_idx" ON "testimonials" USING btree ("logo_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE UNIQUE INDEX "testimonials_locales_locale_parent_id_unique" ON "testimonials_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "testimonials_locales_parent_id_idx" ON "testimonials_locales" USING btree ("_parent_id");
  CREATE INDEX "documents_tags_order_idx" ON "documents_tags" USING btree ("_order");
  CREATE INDEX "documents_tags_parent_id_idx" ON "documents_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "documents_tags_locales_locale_parent_id_unique" ON "documents_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documents_tags_locales_parent_id_idx" ON "documents_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "documents_engine_fields_order_idx" ON "documents_engine_fields" USING btree ("_order");
  CREATE INDEX "documents_engine_fields_parent_id_idx" ON "documents_engine_fields" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "documents_engine_fields_locales_locale_parent_id_unique" ON "documents_engine_fields_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documents_engine_fields_locales_parent_id_idx" ON "documents_engine_fields_locales" USING btree ("_parent_id");
  CREATE INDEX "documents_engine_body_order_idx" ON "documents_engine_body" USING btree ("_order");
  CREATE INDEX "documents_engine_body_parent_id_idx" ON "documents_engine_body" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "documents_engine_body_locales_locale_parent_id_unique" ON "documents_engine_body_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documents_engine_body_locales_parent_id_idx" ON "documents_engine_body_locales" USING btree ("_parent_id");
  CREATE INDEX "documents_site_idx" ON "documents" USING btree ("site");
  CREATE INDEX "documents_access_idx" ON "documents" USING btree ("access");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "documents_slug_idx" ON "documents_locales" USING btree ("slug","_locale");
  CREATE INDEX "documents_category_idx" ON "documents_locales" USING btree ("category","_locale");
  CREATE UNIQUE INDEX "documents_locales_locale_parent_id_unique" ON "documents_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documents_locales_parent_id_idx" ON "documents_locales" USING btree ("_parent_id");
  CREATE INDEX "knowledge_base_topics_order_idx" ON "knowledge_base_topics" USING btree ("_order");
  CREATE INDEX "knowledge_base_topics_parent_id_idx" ON "knowledge_base_topics" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "knowledge_base_topics_locales_locale_parent_id_unique" ON "knowledge_base_topics_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "knowledge_base_topics_locales_parent_id_idx" ON "knowledge_base_topics_locales" USING btree ("_parent_id");
  CREATE INDEX "knowledge_base_site_idx" ON "knowledge_base" USING btree ("site");
  CREATE INDEX "knowledge_base_access_idx" ON "knowledge_base" USING btree ("access");
  CREATE INDEX "knowledge_base_file_idx" ON "knowledge_base" USING btree ("file_id");
  CREATE INDEX "knowledge_base_updated_at_idx" ON "knowledge_base" USING btree ("updated_at");
  CREATE INDEX "knowledge_base_created_at_idx" ON "knowledge_base" USING btree ("created_at");
  CREATE INDEX "knowledge_base__status_idx" ON "knowledge_base" USING btree ("_status");
  CREATE INDEX "knowledge_base_slug_idx" ON "knowledge_base_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "knowledge_base_locales_locale_parent_id_unique" ON "knowledge_base_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "knowledge_base_locales_parent_id_idx" ON "knowledge_base_locales" USING btree ("_parent_id");
  CREATE INDEX "_knowledge_base_v_version_topics_order_idx" ON "_knowledge_base_v_version_topics" USING btree ("_order");
  CREATE INDEX "_knowledge_base_v_version_topics_parent_id_idx" ON "_knowledge_base_v_version_topics" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_knowledge_base_v_version_topics_locales_locale_parent_id_un" ON "_knowledge_base_v_version_topics_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_knowledge_base_v_version_topics_locales_parent_id_idx" ON "_knowledge_base_v_version_topics_locales" USING btree ("_parent_id");
  CREATE INDEX "_knowledge_base_v_parent_idx" ON "_knowledge_base_v" USING btree ("parent_id");
  CREATE INDEX "_knowledge_base_v_version_version_site_idx" ON "_knowledge_base_v" USING btree ("version_site");
  CREATE INDEX "_knowledge_base_v_version_version_access_idx" ON "_knowledge_base_v" USING btree ("version_access");
  CREATE INDEX "_knowledge_base_v_version_version_file_idx" ON "_knowledge_base_v" USING btree ("version_file_id");
  CREATE INDEX "_knowledge_base_v_version_version_updated_at_idx" ON "_knowledge_base_v" USING btree ("version_updated_at");
  CREATE INDEX "_knowledge_base_v_version_version_created_at_idx" ON "_knowledge_base_v" USING btree ("version_created_at");
  CREATE INDEX "_knowledge_base_v_version_version__status_idx" ON "_knowledge_base_v" USING btree ("version__status");
  CREATE INDEX "_knowledge_base_v_created_at_idx" ON "_knowledge_base_v" USING btree ("created_at");
  CREATE INDEX "_knowledge_base_v_updated_at_idx" ON "_knowledge_base_v" USING btree ("updated_at");
  CREATE INDEX "_knowledge_base_v_snapshot_idx" ON "_knowledge_base_v" USING btree ("snapshot");
  CREATE INDEX "_knowledge_base_v_published_locale_idx" ON "_knowledge_base_v" USING btree ("published_locale");
  CREATE INDEX "_knowledge_base_v_latest_idx" ON "_knowledge_base_v" USING btree ("latest");
  CREATE INDEX "_knowledge_base_v_version_version_slug_idx" ON "_knowledge_base_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_knowledge_base_v_locales_locale_parent_id_unique" ON "_knowledge_base_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_knowledge_base_v_locales_parent_id_idx" ON "_knowledge_base_v_locales" USING btree ("_parent_id");
  CREATE INDEX "calculators_assumptions_order_idx" ON "calculators_assumptions" USING btree ("_order");
  CREATE INDEX "calculators_assumptions_parent_id_idx" ON "calculators_assumptions" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "calculators_assumptions_locales_locale_parent_id_unique" ON "calculators_assumptions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "calculators_assumptions_locales_parent_id_idx" ON "calculators_assumptions_locales" USING btree ("_parent_id");
  CREATE INDEX "calculators_site_idx" ON "calculators" USING btree ("site");
  CREATE INDEX "calculators_seo_seo_og_image_idx" ON "calculators" USING btree ("seo_og_image_id");
  CREATE INDEX "calculators_updated_at_idx" ON "calculators" USING btree ("updated_at");
  CREATE INDEX "calculators_created_at_idx" ON "calculators" USING btree ("created_at");
  CREATE INDEX "calculators_slug_idx" ON "calculators_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "calculators_locales_locale_parent_id_unique" ON "calculators_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "calculators_locales_parent_id_idx" ON "calculators_locales" USING btree ("_parent_id");
  CREATE INDEX "code_lists_site_idx" ON "code_lists" USING btree ("site");
  CREATE INDEX "code_lists_seo_seo_og_image_idx" ON "code_lists" USING btree ("seo_og_image_id");
  CREATE INDEX "code_lists_updated_at_idx" ON "code_lists" USING btree ("updated_at");
  CREATE INDEX "code_lists_created_at_idx" ON "code_lists" USING btree ("created_at");
  CREATE INDEX "code_lists__status_idx" ON "code_lists" USING btree ("_status");
  CREATE INDEX "code_lists_slug_idx" ON "code_lists_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "code_lists_locales_locale_parent_id_unique" ON "code_lists_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "code_lists_locales_parent_id_idx" ON "code_lists_locales" USING btree ("_parent_id");
  CREATE INDEX "_code_lists_v_parent_idx" ON "_code_lists_v" USING btree ("parent_id");
  CREATE INDEX "_code_lists_v_version_version_site_idx" ON "_code_lists_v" USING btree ("version_site");
  CREATE INDEX "_code_lists_v_version_seo_version_seo_og_image_idx" ON "_code_lists_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_code_lists_v_version_version_updated_at_idx" ON "_code_lists_v" USING btree ("version_updated_at");
  CREATE INDEX "_code_lists_v_version_version_created_at_idx" ON "_code_lists_v" USING btree ("version_created_at");
  CREATE INDEX "_code_lists_v_version_version__status_idx" ON "_code_lists_v" USING btree ("version__status");
  CREATE INDEX "_code_lists_v_created_at_idx" ON "_code_lists_v" USING btree ("created_at");
  CREATE INDEX "_code_lists_v_updated_at_idx" ON "_code_lists_v" USING btree ("updated_at");
  CREATE INDEX "_code_lists_v_snapshot_idx" ON "_code_lists_v" USING btree ("snapshot");
  CREATE INDEX "_code_lists_v_published_locale_idx" ON "_code_lists_v" USING btree ("published_locale");
  CREATE INDEX "_code_lists_v_latest_idx" ON "_code_lists_v" USING btree ("latest");
  CREATE INDEX "_code_lists_v_version_version_slug_idx" ON "_code_lists_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_code_lists_v_locales_locale_parent_id_unique" ON "_code_lists_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_code_lists_v_locales_parent_id_idx" ON "_code_lists_v_locales" USING btree ("_parent_id");
  CREATE INDEX "events_site_idx" ON "events" USING btree ("site");
  CREATE INDEX "events_seo_seo_og_image_idx" ON "events" USING btree ("seo_og_image_id");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events__status_idx" ON "events" USING btree ("_status");
  CREATE INDEX "events_slug_idx" ON "events_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "events_locales_locale_parent_id_unique" ON "events_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "events_locales_parent_id_idx" ON "events_locales" USING btree ("_parent_id");
  CREATE INDEX "_events_v_parent_idx" ON "_events_v" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_version_site_idx" ON "_events_v" USING btree ("version_site");
  CREATE INDEX "_events_v_version_seo_version_seo_og_image_idx" ON "_events_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_events_v_version_version_updated_at_idx" ON "_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_events_v_version_version_created_at_idx" ON "_events_v" USING btree ("version_created_at");
  CREATE INDEX "_events_v_version_version__status_idx" ON "_events_v" USING btree ("version__status");
  CREATE INDEX "_events_v_created_at_idx" ON "_events_v" USING btree ("created_at");
  CREATE INDEX "_events_v_updated_at_idx" ON "_events_v" USING btree ("updated_at");
  CREATE INDEX "_events_v_snapshot_idx" ON "_events_v" USING btree ("snapshot");
  CREATE INDEX "_events_v_published_locale_idx" ON "_events_v" USING btree ("published_locale");
  CREATE INDEX "_events_v_latest_idx" ON "_events_v" USING btree ("latest");
  CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_events_v_locales_locale_parent_id_unique" ON "_events_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_events_v_locales_parent_id_idx" ON "_events_v_locales" USING btree ("_parent_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_wide_sizes_wide_filename_idx" ON "media" USING btree ("sizes_wide_filename");
  CREATE INDEX "media_sizes_avif_card_sizes_avif_card_filename_idx" ON "media" USING btree ("sizes_avif_card_filename");
  CREATE INDEX "media_sizes_avif_wide_sizes_avif_wide_filename_idx" ON "media" USING btree ("sizes_avif_wide_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "courses_syllabus_order_idx" ON "courses_syllabus" USING btree ("_order");
  CREATE INDEX "courses_syllabus_parent_id_idx" ON "courses_syllabus" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "courses_syllabus_locales_locale_parent_id_unique" ON "courses_syllabus_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "courses_syllabus_locales_parent_id_idx" ON "courses_syllabus_locales" USING btree ("_parent_id");
  CREATE INDEX "courses_site_idx" ON "courses" USING btree ("site");
  CREATE INDEX "courses_cover_idx" ON "courses" USING btree ("cover_id");
  CREATE INDEX "courses_seo_seo_og_image_idx" ON "courses" USING btree ("seo_og_image_id");
  CREATE INDEX "courses_updated_at_idx" ON "courses" USING btree ("updated_at");
  CREATE INDEX "courses_created_at_idx" ON "courses" USING btree ("created_at");
  CREATE INDEX "courses__status_idx" ON "courses" USING btree ("_status");
  CREATE INDEX "courses_slug_idx" ON "courses_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "courses_locales_locale_parent_id_unique" ON "courses_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "courses_locales_parent_id_idx" ON "courses_locales" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_version_syllabus_order_idx" ON "_courses_v_version_syllabus" USING btree ("_order");
  CREATE INDEX "_courses_v_version_syllabus_parent_id_idx" ON "_courses_v_version_syllabus" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_courses_v_version_syllabus_locales_locale_parent_id_unique" ON "_courses_v_version_syllabus_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_courses_v_version_syllabus_locales_parent_id_idx" ON "_courses_v_version_syllabus_locales" USING btree ("_parent_id");
  CREATE INDEX "_courses_v_parent_idx" ON "_courses_v" USING btree ("parent_id");
  CREATE INDEX "_courses_v_version_version_site_idx" ON "_courses_v" USING btree ("version_site");
  CREATE INDEX "_courses_v_version_version_cover_idx" ON "_courses_v" USING btree ("version_cover_id");
  CREATE INDEX "_courses_v_version_seo_version_seo_og_image_idx" ON "_courses_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_courses_v_version_version_updated_at_idx" ON "_courses_v" USING btree ("version_updated_at");
  CREATE INDEX "_courses_v_version_version_created_at_idx" ON "_courses_v" USING btree ("version_created_at");
  CREATE INDEX "_courses_v_version_version__status_idx" ON "_courses_v" USING btree ("version__status");
  CREATE INDEX "_courses_v_created_at_idx" ON "_courses_v" USING btree ("created_at");
  CREATE INDEX "_courses_v_updated_at_idx" ON "_courses_v" USING btree ("updated_at");
  CREATE INDEX "_courses_v_snapshot_idx" ON "_courses_v" USING btree ("snapshot");
  CREATE INDEX "_courses_v_published_locale_idx" ON "_courses_v" USING btree ("published_locale");
  CREATE INDEX "_courses_v_latest_idx" ON "_courses_v" USING btree ("latest");
  CREATE INDEX "_courses_v_version_version_slug_idx" ON "_courses_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_courses_v_locales_locale_parent_id_unique" ON "_courses_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_courses_v_locales_parent_id_idx" ON "_courses_v_locales" USING btree ("_parent_id");
  CREATE INDEX "lessons_site_idx" ON "lessons" USING btree ("site");
  CREATE INDEX "lessons_course_idx" ON "lessons" USING btree ("course_id");
  CREATE INDEX "lessons_access_idx" ON "lessons" USING btree ("access");
  CREATE INDEX "lessons_updated_at_idx" ON "lessons" USING btree ("updated_at");
  CREATE INDEX "lessons_created_at_idx" ON "lessons" USING btree ("created_at");
  CREATE INDEX "lessons__status_idx" ON "lessons" USING btree ("_status");
  CREATE INDEX "lessons_slug_idx" ON "lessons_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "lessons_locales_locale_parent_id_unique" ON "lessons_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "lessons_locales_parent_id_idx" ON "lessons_locales" USING btree ("_parent_id");
  CREATE INDEX "_lessons_v_parent_idx" ON "_lessons_v" USING btree ("parent_id");
  CREATE INDEX "_lessons_v_version_version_site_idx" ON "_lessons_v" USING btree ("version_site");
  CREATE INDEX "_lessons_v_version_version_course_idx" ON "_lessons_v" USING btree ("version_course_id");
  CREATE INDEX "_lessons_v_version_version_access_idx" ON "_lessons_v" USING btree ("version_access");
  CREATE INDEX "_lessons_v_version_version_updated_at_idx" ON "_lessons_v" USING btree ("version_updated_at");
  CREATE INDEX "_lessons_v_version_version_created_at_idx" ON "_lessons_v" USING btree ("version_created_at");
  CREATE INDEX "_lessons_v_version_version__status_idx" ON "_lessons_v" USING btree ("version__status");
  CREATE INDEX "_lessons_v_created_at_idx" ON "_lessons_v" USING btree ("created_at");
  CREATE INDEX "_lessons_v_updated_at_idx" ON "_lessons_v" USING btree ("updated_at");
  CREATE INDEX "_lessons_v_snapshot_idx" ON "_lessons_v" USING btree ("snapshot");
  CREATE INDEX "_lessons_v_published_locale_idx" ON "_lessons_v" USING btree ("published_locale");
  CREATE INDEX "_lessons_v_latest_idx" ON "_lessons_v" USING btree ("latest");
  CREATE INDEX "_lessons_v_version_version_slug_idx" ON "_lessons_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_lessons_v_locales_locale_parent_id_unique" ON "_lessons_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_lessons_v_locales_parent_id_idx" ON "_lessons_v_locales" USING btree ("_parent_id");
  CREATE INDEX "users_roles_order_idx" ON "users_roles" USING btree ("order");
  CREATE INDEX "users_roles_parent_idx" ON "users_roles" USING btree ("parent_id");
  CREATE INDEX "users_sites_order_idx" ON "users_sites" USING btree ("order");
  CREATE INDEX "users_sites_parent_idx" ON "users_sites" USING btree ("parent_id");
  CREATE INDEX "users_recovery_codes_order_idx" ON "users_recovery_codes" USING btree ("_order");
  CREATE INDEX "users_recovery_codes_parent_id_idx" ON "users_recovery_codes" USING btree ("_parent_id");
  CREATE INDEX "users_trusted_devices_order_idx" ON "users_trusted_devices" USING btree ("_order");
  CREATE INDEX "users_trusted_devices_parent_id_idx" ON "users_trusted_devices" USING btree ("_parent_id");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "authors_licenses_order_idx" ON "authors_licenses" USING btree ("_order");
  CREATE INDEX "authors_licenses_parent_id_idx" ON "authors_licenses" USING btree ("_parent_id");
  CREATE INDEX "authors_photo_idx" ON "authors" USING btree ("photo_id");
  CREATE INDEX "authors_updated_at_idx" ON "authors" USING btree ("updated_at");
  CREATE INDEX "authors_created_at_idx" ON "authors" USING btree ("created_at");
  CREATE INDEX "authors_slug_idx" ON "authors_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "authors_locales_locale_parent_id_unique" ON "authors_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "authors_locales_parent_id_idx" ON "authors_locales" USING btree ("_parent_id");
  CREATE INDEX "leads_kind_idx" ON "leads" USING btree ("kind");
  CREATE INDEX "leads_site_idx" ON "leads" USING btree ("site");
  CREATE INDEX "leads_email_idx" ON "leads" USING btree ("email");
  CREATE INDEX "leads_user_idx" ON "leads" USING btree ("user_id");
  CREATE INDEX "leads_status_idx" ON "leads" USING btree ("status");
  CREATE INDEX "leads_assigned_to_idx" ON "leads" USING btree ("assigned_to_id");
  CREATE INDEX "leads_updated_at_idx" ON "leads" USING btree ("updated_at");
  CREATE INDEX "leads_created_at_idx" ON "leads" USING btree ("created_at");
  CREATE INDEX "leads_rels_order_idx" ON "leads_rels" USING btree ("order");
  CREATE INDEX "leads_rels_parent_idx" ON "leads_rels" USING btree ("parent_id");
  CREATE INDEX "leads_rels_path_idx" ON "leads_rels" USING btree ("path");
  CREATE INDEX "leads_rels_private_uploads_id_idx" ON "leads_rels" USING btree ("private_uploads_id");
  CREATE INDEX "private_uploads_lead_idx" ON "private_uploads" USING btree ("lead_id");
  CREATE INDEX "private_uploads_owner_idx" ON "private_uploads" USING btree ("owner_id");
  CREATE INDEX "private_uploads_updated_at_idx" ON "private_uploads" USING btree ("updated_at");
  CREATE INDEX "private_uploads_created_at_idx" ON "private_uploads" USING btree ("created_at");
  CREATE UNIQUE INDEX "private_uploads_filename_idx" ON "private_uploads" USING btree ("filename");
  CREATE INDEX "plans_features_order_idx" ON "plans_features" USING btree ("_order");
  CREATE INDEX "plans_features_parent_id_idx" ON "plans_features" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "plans_features_locales_locale_parent_id_unique" ON "plans_features_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "plans_features_locales_parent_id_idx" ON "plans_features_locales" USING btree ("_parent_id");
  CREATE INDEX "plans_updated_at_idx" ON "plans" USING btree ("updated_at");
  CREATE INDEX "plans_created_at_idx" ON "plans" USING btree ("created_at");
  CREATE INDEX "plans_slug_idx" ON "plans_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "plans_locales_locale_parent_id_unique" ON "plans_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "plans_locales_parent_id_idx" ON "plans_locales" USING btree ("_parent_id");
  CREATE INDEX "subscriptions_user_idx" ON "subscriptions" USING btree ("user_id");
  CREATE INDEX "subscriptions_plan_idx" ON "subscriptions" USING btree ("plan_id");
  CREATE INDEX "subscriptions_status_idx" ON "subscriptions" USING btree ("status");
  CREATE INDEX "subscriptions_order_idx" ON "subscriptions" USING btree ("order_id");
  CREATE INDEX "subscriptions_activated_by_idx" ON "subscriptions" USING btree ("activated_by_id");
  CREATE INDEX "subscriptions_updated_at_idx" ON "subscriptions" USING btree ("updated_at");
  CREATE INDEX "subscriptions_created_at_idx" ON "subscriptions" USING btree ("created_at");
  CREATE INDEX "orders_user_idx" ON "orders" USING btree ("user_id");
  CREATE INDEX "orders_plan_idx" ON "orders" USING btree ("plan_id");
  CREATE INDEX "orders_status_idx" ON "orders" USING btree ("status");
  CREATE UNIQUE INDEX "orders_proforma_number_idx" ON "orders" USING btree ("proforma_number");
  CREATE INDEX "orders_proforma_pdf_idx" ON "orders" USING btree ("proforma_pdf_id");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE INDEX "newsletters_updated_at_idx" ON "newsletters" USING btree ("updated_at");
  CREATE INDEX "newsletters_created_at_idx" ON "newsletters" USING btree ("created_at");
  CREATE UNIQUE INDEX "newsletters_locales_locale_parent_id_unique" ON "newsletters_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "newsletters_locales_parent_id_idx" ON "newsletters_locales" USING btree ("_parent_id");
  CREATE INDEX "user_events_kind_idx" ON "user_events" USING btree ("kind");
  CREATE INDEX "user_events_user_idx" ON "user_events" USING btree ("user_id");
  CREATE INDEX "user_events_session_id_idx" ON "user_events" USING btree ("session_id");
  CREATE INDEX "user_events_site_idx" ON "user_events" USING btree ("site");
  CREATE INDEX "user_events_path_idx" ON "user_events" USING btree ("path");
  CREATE INDEX "user_events_at_idx" ON "user_events" USING btree ("at");
  CREATE INDEX "auth_attempts_action_idx" ON "auth_attempts" USING btree ("action");
  CREATE INDEX "auth_attempts_key_idx" ON "auth_attempts" USING btree ("key");
  CREATE INDEX "auth_attempts_at_idx" ON "auth_attempts" USING btree ("at");
  CREATE INDEX "redirects_site_idx" ON "redirects" USING btree ("site");
  CREATE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_series_id_idx" ON "payload_locked_documents_rels" USING btree ("series_id");
  CREATE INDEX "payload_locked_documents_rels_services_id_idx" ON "payload_locked_documents_rels" USING btree ("services_id");
  CREATE INDEX "payload_locked_documents_rels_industries_id_idx" ON "payload_locked_documents_rels" USING btree ("industries_id");
  CREATE INDEX "payload_locked_documents_rels_glossary_id_idx" ON "payload_locked_documents_rels" USING btree ("glossary_id");
  CREATE INDEX "payload_locked_documents_rels_case_studies_id_idx" ON "payload_locked_documents_rels" USING btree ("case_studies_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_knowledge_base_id_idx" ON "payload_locked_documents_rels" USING btree ("knowledge_base_id");
  CREATE INDEX "payload_locked_documents_rels_calculators_id_idx" ON "payload_locked_documents_rels" USING btree ("calculators_id");
  CREATE INDEX "payload_locked_documents_rels_code_lists_id_idx" ON "payload_locked_documents_rels" USING btree ("code_lists_id");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_courses_id_idx" ON "payload_locked_documents_rels" USING btree ("courses_id");
  CREATE INDEX "payload_locked_documents_rels_lessons_id_idx" ON "payload_locked_documents_rels" USING btree ("lessons_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_authors_id_idx" ON "payload_locked_documents_rels" USING btree ("authors_id");
  CREATE INDEX "payload_locked_documents_rels_leads_id_idx" ON "payload_locked_documents_rels" USING btree ("leads_id");
  CREATE INDEX "payload_locked_documents_rels_private_uploads_id_idx" ON "payload_locked_documents_rels" USING btree ("private_uploads_id");
  CREATE INDEX "payload_locked_documents_rels_plans_id_idx" ON "payload_locked_documents_rels" USING btree ("plans_id");
  CREATE INDEX "payload_locked_documents_rels_subscriptions_id_idx" ON "payload_locked_documents_rels" USING btree ("subscriptions_id");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_newsletters_id_idx" ON "payload_locked_documents_rels" USING btree ("newsletters_id");
  CREATE INDEX "payload_locked_documents_rels_user_events_id_idx" ON "payload_locked_documents_rels" USING btree ("user_events_id");
  CREATE INDEX "payload_locked_documents_rels_auth_attempts_id_idx" ON "payload_locked_documents_rels" USING btree ("auth_attempts_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_sites_nav_order_idx" ON "site_settings_sites_nav" USING btree ("_order");
  CREATE INDEX "site_settings_sites_nav_parent_id_idx" ON "site_settings_sites_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_sites_nav_locales_locale_parent_id_unique" ON "site_settings_sites_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_sites_nav_locales_parent_id_idx" ON "site_settings_sites_nav_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sites_footer_columns_links_order_idx" ON "site_settings_sites_footer_columns_links" USING btree ("_order");
  CREATE INDEX "site_settings_sites_footer_columns_links_parent_id_idx" ON "site_settings_sites_footer_columns_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_sites_footer_columns_links_locales_locale_pare" ON "site_settings_sites_footer_columns_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_sites_footer_columns_links_locales_parent__idx" ON "site_settings_sites_footer_columns_links_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sites_footer_columns_order_idx" ON "site_settings_sites_footer_columns" USING btree ("_order");
  CREATE INDEX "site_settings_sites_footer_columns_parent_id_idx" ON "site_settings_sites_footer_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "site_settings_sites_footer_columns_locales_locale_parent_id_" ON "site_settings_sites_footer_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_sites_footer_columns_locales_parent_id_idx" ON "site_settings_sites_footer_columns_locales" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sites_social_order_idx" ON "site_settings_sites_social" USING btree ("_order");
  CREATE INDEX "site_settings_sites_social_parent_id_idx" ON "site_settings_sites_social" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sites_order_idx" ON "site_settings_sites" USING btree ("_order");
  CREATE INDEX "site_settings_sites_parent_id_idx" ON "site_settings_sites" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sites_default_og_image_idx" ON "site_settings_sites" USING btree ("default_og_image_id");
  CREATE UNIQUE INDEX "site_settings_sites_locales_locale_parent_id_unique" ON "site_settings_sites_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_sites_locales_parent_id_idx" ON "site_settings_sites_locales" USING btree ("_parent_id");
  CREATE INDEX "calculator_parameters_years_flat_tax_municipality__010d2504_idx" ON "calculator_parameters_years_flat_tax_municipality_groups" USING btree ("_order");
  CREATE INDEX "calculator_parameters_years_flat_tax_municipality__2d401374_idx" ON "calculator_parameters_years_flat_tax_municipality_groups" USING btree ("_parent_id");
  CREATE INDEX "calc_activity_order_idx" ON "calc_activity" USING btree ("_order");
  CREATE INDEX "calc_activity_parent_id_idx" ON "calc_activity" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "calc_activity_locales_locale_parent_id_unique" ON "calc_activity_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "calc_activity_locales_parent_id_idx" ON "calc_activity_locales" USING btree ("_parent_id");
  CREATE INDEX "calculator_parameters_years_order_idx" ON "calculator_parameters_years" USING btree ("_order");
  CREATE INDEX "calculator_parameters_years_parent_id_idx" ON "calculator_parameters_years" USING btree ("_parent_id");
  CREATE INDEX "deadlines_items_profiles_order_idx" ON "deadlines_items_profiles" USING btree ("order");
  CREATE INDEX "deadlines_items_profiles_parent_idx" ON "deadlines_items_profiles" USING btree ("parent_id");
  CREATE INDEX "deadlines_items_order_idx" ON "deadlines_items" USING btree ("_order");
  CREATE INDEX "deadlines_items_parent_id_idx" ON "deadlines_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "deadlines_items_locales_locale_parent_id_unique" ON "deadlines_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "deadlines_items_locales_parent_id_idx" ON "deadlines_items_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "billing_locales_locale_parent_id_unique" ON "billing_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "billing_locales_parent_id_idx" ON "billing_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_hero_band" CASCADE;
  DROP TABLE "pages_blocks_hero_band_locales" CASCADE;
  DROP TABLE "pages_blocks_value_cards_items" CASCADE;
  DROP TABLE "pages_blocks_value_cards_items_locales" CASCADE;
  DROP TABLE "pages_blocks_value_cards" CASCADE;
  DROP TABLE "pages_blocks_value_cards_locales" CASCADE;
  DROP TABLE "pages_blocks_product_band" CASCADE;
  DROP TABLE "pages_blocks_product_band_locales" CASCADE;
  DROP TABLE "pages_blocks_timeline_cards_items" CASCADE;
  DROP TABLE "pages_blocks_timeline_cards_items_locales" CASCADE;
  DROP TABLE "pages_blocks_timeline_cards" CASCADE;
  DROP TABLE "pages_blocks_timeline_cards_locales" CASCADE;
  DROP TABLE "pages_blocks_factor_list_items" CASCADE;
  DROP TABLE "pages_blocks_factor_list_items_locales" CASCADE;
  DROP TABLE "pages_blocks_factor_list" CASCADE;
  DROP TABLE "pages_blocks_factor_list_locales" CASCADE;
  DROP TABLE "pages_blocks_step_line_items" CASCADE;
  DROP TABLE "pages_blocks_step_line_items_locales" CASCADE;
  DROP TABLE "pages_blocks_step_line" CASCADE;
  DROP TABLE "pages_blocks_step_line_locales" CASCADE;
  DROP TABLE "pages_blocks_module_section_bullets" CASCADE;
  DROP TABLE "pages_blocks_module_section_bullets_locales" CASCADE;
  DROP TABLE "pages_blocks_module_section" CASCADE;
  DROP TABLE "pages_blocks_module_section_locales" CASCADE;
  DROP TABLE "pages_blocks_price_list_plans_features" CASCADE;
  DROP TABLE "pages_blocks_price_list_plans_features_locales" CASCADE;
  DROP TABLE "pages_blocks_price_list_plans" CASCADE;
  DROP TABLE "pages_blocks_price_list_plans_locales" CASCADE;
  DROP TABLE "pages_blocks_price_list_extras_items" CASCADE;
  DROP TABLE "pages_blocks_price_list_extras_items_locales" CASCADE;
  DROP TABLE "pages_blocks_price_list" CASCADE;
  DROP TABLE "pages_blocks_price_list_locales" CASCADE;
  DROP TABLE "pages_blocks_report_example_cards" CASCADE;
  DROP TABLE "pages_blocks_report_example_cards_locales" CASCADE;
  DROP TABLE "pages_blocks_report_example" CASCADE;
  DROP TABLE "pages_blocks_report_example_locales" CASCADE;
  DROP TABLE "pages_blocks_compare_two_left_rows" CASCADE;
  DROP TABLE "pages_blocks_compare_two_left_rows_locales" CASCADE;
  DROP TABLE "pages_blocks_compare_two_right_lines" CASCADE;
  DROP TABLE "pages_blocks_compare_two_right_lines_locales" CASCADE;
  DROP TABLE "pages_blocks_compare_two" CASCADE;
  DROP TABLE "pages_blocks_compare_two_locales" CASCADE;
  DROP TABLE "pages_blocks_people_section_people" CASCADE;
  DROP TABLE "pages_blocks_people_section_people_locales" CASCADE;
  DROP TABLE "pages_blocks_people_section" CASCADE;
  DROP TABLE "pages_blocks_people_section_locales" CASCADE;
  DROP TABLE "pages_blocks_asset_section_bullets" CASCADE;
  DROP TABLE "pages_blocks_asset_section_bullets_locales" CASCADE;
  DROP TABLE "pages_blocks_asset_section" CASCADE;
  DROP TABLE "pages_blocks_asset_section_locales" CASCADE;
  DROP TABLE "pages_blocks_cta_panel" CASCADE;
  DROP TABLE "pages_blocks_cta_panel_locales" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_rich_text_locales" CASCADE;
  DROP TABLE "pages_blocks_faq_items" CASCADE;
  DROP TABLE "pages_blocks_faq_items_locales" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages_blocks_faq_locales" CASCADE;
  DROP TABLE "pages_blocks_proof" CASCADE;
  DROP TABLE "pages_blocks_proof_locales" CASCADE;
  DROP TABLE "pages_blocks_calculator" CASCADE;
  DROP TABLE "pages_blocks_calculator_locales" CASCADE;
  DROP TABLE "pages_blocks_document_list" CASCADE;
  DROP TABLE "pages_blocks_document_list_locales" CASCADE;
  DROP TABLE "pages_blocks_form" CASCADE;
  DROP TABLE "pages_blocks_form_locales" CASCADE;
  DROP TABLE "pages_blocks_post_list" CASCADE;
  DROP TABLE "pages_blocks_post_list_locales" CASCADE;
  DROP TABLE "pages_blocks_glossary_list" CASCADE;
  DROP TABLE "pages_blocks_glossary_list_locales" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_columns" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_columns_locales" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_rows_cells" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_rows_cells_locales" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_rows" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_rows_locales" CASCADE;
  DROP TABLE "pages_blocks_comparison_table" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_locales" CASCADE;
  DROP TABLE "pages_blocks_stats_row_stats" CASCADE;
  DROP TABLE "pages_blocks_stats_row_stats_locales" CASCADE;
  DROP TABLE "pages_blocks_stats_row" CASCADE;
  DROP TABLE "pages_blocks_stats_row_locales" CASCADE;
  DROP TABLE "pages_blocks_logo_strip_logos" CASCADE;
  DROP TABLE "pages_blocks_logo_strip" CASCADE;
  DROP TABLE "pages_blocks_logo_strip_locales" CASCADE;
  DROP TABLE "pages_blocks_case_study_list" CASCADE;
  DROP TABLE "pages_blocks_case_study_list_locales" CASCADE;
  DROP TABLE "pages_blocks_kb_list" CASCADE;
  DROP TABLE "pages_blocks_kb_list_locales" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_band" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_band_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_value_cards_items" CASCADE;
  DROP TABLE "_pages_v_blocks_value_cards_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_value_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_value_cards_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_product_band" CASCADE;
  DROP TABLE "_pages_v_blocks_product_band_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_cards_items" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_cards_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_cards_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_factor_list_items" CASCADE;
  DROP TABLE "_pages_v_blocks_factor_list_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_factor_list" CASCADE;
  DROP TABLE "_pages_v_blocks_factor_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_step_line_items" CASCADE;
  DROP TABLE "_pages_v_blocks_step_line_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_step_line" CASCADE;
  DROP TABLE "_pages_v_blocks_step_line_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_module_section_bullets" CASCADE;
  DROP TABLE "_pages_v_blocks_module_section_bullets_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_module_section" CASCADE;
  DROP TABLE "_pages_v_blocks_module_section_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_plans_features" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_plans_features_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_plans" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_plans_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_extras_items" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_extras_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_report_example_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_report_example_cards_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_report_example" CASCADE;
  DROP TABLE "_pages_v_blocks_report_example_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_compare_two_left_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_compare_two_left_rows_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_compare_two_right_lines" CASCADE;
  DROP TABLE "_pages_v_blocks_compare_two_right_lines_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_compare_two" CASCADE;
  DROP TABLE "_pages_v_blocks_compare_two_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_people_section_people" CASCADE;
  DROP TABLE "_pages_v_blocks_people_section_people_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_people_section" CASCADE;
  DROP TABLE "_pages_v_blocks_people_section_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_asset_section_bullets" CASCADE;
  DROP TABLE "_pages_v_blocks_asset_section_bullets_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_asset_section" CASCADE;
  DROP TABLE "_pages_v_blocks_asset_section_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_cta_panel" CASCADE;
  DROP TABLE "_pages_v_blocks_cta_panel_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_items" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_faq" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_proof" CASCADE;
  DROP TABLE "_pages_v_blocks_proof_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_calculator" CASCADE;
  DROP TABLE "_pages_v_blocks_calculator_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_document_list" CASCADE;
  DROP TABLE "_pages_v_blocks_document_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_form" CASCADE;
  DROP TABLE "_pages_v_blocks_form_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_post_list" CASCADE;
  DROP TABLE "_pages_v_blocks_post_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_glossary_list" CASCADE;
  DROP TABLE "_pages_v_blocks_glossary_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_columns" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_columns_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_rows_cells" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_rows_cells_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_rows_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_row_stats" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_row_stats_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_row" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_row_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_strip_logos" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_strip" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_strip_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_case_study_list" CASCADE;
  DROP TABLE "_pages_v_blocks_case_study_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_kb_list" CASCADE;
  DROP TABLE "_pages_v_blocks_kb_list_locales" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "posts_tags" CASCADE;
  DROP TABLE "posts_tags_locales" CASCADE;
  DROP TABLE "posts_cross_site_links" CASCADE;
  DROP TABLE "posts_cross_site_links_locales" CASCADE;
  DROP TABLE "posts_faq" CASCADE;
  DROP TABLE "posts_faq_locales" CASCADE;
  DROP TABLE "posts" CASCADE;
  DROP TABLE "posts_locales" CASCADE;
  DROP TABLE "posts_rels" CASCADE;
  DROP TABLE "_posts_v_version_tags" CASCADE;
  DROP TABLE "_posts_v_version_tags_locales" CASCADE;
  DROP TABLE "_posts_v_version_cross_site_links" CASCADE;
  DROP TABLE "_posts_v_version_cross_site_links_locales" CASCADE;
  DROP TABLE "_posts_v_version_faq" CASCADE;
  DROP TABLE "_posts_v_version_faq_locales" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_locales" CASCADE;
  DROP TABLE "_posts_v_rels" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "categories_locales" CASCADE;
  DROP TABLE "series" CASCADE;
  DROP TABLE "series_locales" CASCADE;
  DROP TABLE "services_pricing_includes" CASCADE;
  DROP TABLE "services_pricing_includes_locales" CASCADE;
  DROP TABLE "services_pricing_excludes" CASCADE;
  DROP TABLE "services_pricing_excludes_locales" CASCADE;
  DROP TABLE "services_pricing" CASCADE;
  DROP TABLE "services_pricing_locales" CASCADE;
  DROP TABLE "services_process" CASCADE;
  DROP TABLE "services_process_locales" CASCADE;
  DROP TABLE "services_faq" CASCADE;
  DROP TABLE "services_faq_locales" CASCADE;
  DROP TABLE "services" CASCADE;
  DROP TABLE "services_locales" CASCADE;
  DROP TABLE "services_rels" CASCADE;
  DROP TABLE "_services_v_version_pricing_includes" CASCADE;
  DROP TABLE "_services_v_version_pricing_includes_locales" CASCADE;
  DROP TABLE "_services_v_version_pricing_excludes" CASCADE;
  DROP TABLE "_services_v_version_pricing_excludes_locales" CASCADE;
  DROP TABLE "_services_v_version_pricing" CASCADE;
  DROP TABLE "_services_v_version_pricing_locales" CASCADE;
  DROP TABLE "_services_v_version_process" CASCADE;
  DROP TABLE "_services_v_version_process_locales" CASCADE;
  DROP TABLE "_services_v_version_faq" CASCADE;
  DROP TABLE "_services_v_version_faq_locales" CASCADE;
  DROP TABLE "_services_v" CASCADE;
  DROP TABLE "_services_v_locales" CASCADE;
  DROP TABLE "_services_v_rels" CASCADE;
  DROP TABLE "industries" CASCADE;
  DROP TABLE "industries_locales" CASCADE;
  DROP TABLE "_industries_v" CASCADE;
  DROP TABLE "_industries_v_locales" CASCADE;
  DROP TABLE "glossary" CASCADE;
  DROP TABLE "glossary_locales" CASCADE;
  DROP TABLE "glossary_rels" CASCADE;
  DROP TABLE "_glossary_v" CASCADE;
  DROP TABLE "_glossary_v_locales" CASCADE;
  DROP TABLE "_glossary_v_rels" CASCADE;
  DROP TABLE "case_studies_metrics" CASCADE;
  DROP TABLE "case_studies_metrics_locales" CASCADE;
  DROP TABLE "case_studies" CASCADE;
  DROP TABLE "case_studies_locales" CASCADE;
  DROP TABLE "_case_studies_v_version_metrics" CASCADE;
  DROP TABLE "_case_studies_v_version_metrics_locales" CASCADE;
  DROP TABLE "_case_studies_v" CASCADE;
  DROP TABLE "_case_studies_v_locales" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "testimonials_locales" CASCADE;
  DROP TABLE "documents_tags" CASCADE;
  DROP TABLE "documents_tags_locales" CASCADE;
  DROP TABLE "documents_engine_fields" CASCADE;
  DROP TABLE "documents_engine_fields_locales" CASCADE;
  DROP TABLE "documents_engine_body" CASCADE;
  DROP TABLE "documents_engine_body_locales" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "documents_locales" CASCADE;
  DROP TABLE "knowledge_base_topics" CASCADE;
  DROP TABLE "knowledge_base_topics_locales" CASCADE;
  DROP TABLE "knowledge_base" CASCADE;
  DROP TABLE "knowledge_base_locales" CASCADE;
  DROP TABLE "_knowledge_base_v_version_topics" CASCADE;
  DROP TABLE "_knowledge_base_v_version_topics_locales" CASCADE;
  DROP TABLE "_knowledge_base_v" CASCADE;
  DROP TABLE "_knowledge_base_v_locales" CASCADE;
  DROP TABLE "calculators_assumptions" CASCADE;
  DROP TABLE "calculators_assumptions_locales" CASCADE;
  DROP TABLE "calculators" CASCADE;
  DROP TABLE "calculators_locales" CASCADE;
  DROP TABLE "code_lists" CASCADE;
  DROP TABLE "code_lists_locales" CASCADE;
  DROP TABLE "_code_lists_v" CASCADE;
  DROP TABLE "_code_lists_v_locales" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_locales" CASCADE;
  DROP TABLE "_events_v" CASCADE;
  DROP TABLE "_events_v_locales" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "courses_syllabus" CASCADE;
  DROP TABLE "courses_syllabus_locales" CASCADE;
  DROP TABLE "courses" CASCADE;
  DROP TABLE "courses_locales" CASCADE;
  DROP TABLE "_courses_v_version_syllabus" CASCADE;
  DROP TABLE "_courses_v_version_syllabus_locales" CASCADE;
  DROP TABLE "_courses_v" CASCADE;
  DROP TABLE "_courses_v_locales" CASCADE;
  DROP TABLE "lessons" CASCADE;
  DROP TABLE "lessons_locales" CASCADE;
  DROP TABLE "_lessons_v" CASCADE;
  DROP TABLE "_lessons_v_locales" CASCADE;
  DROP TABLE "users_roles" CASCADE;
  DROP TABLE "users_sites" CASCADE;
  DROP TABLE "users_recovery_codes" CASCADE;
  DROP TABLE "users_trusted_devices" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "authors_licenses" CASCADE;
  DROP TABLE "authors" CASCADE;
  DROP TABLE "authors_locales" CASCADE;
  DROP TABLE "leads" CASCADE;
  DROP TABLE "leads_rels" CASCADE;
  DROP TABLE "private_uploads" CASCADE;
  DROP TABLE "plans_features" CASCADE;
  DROP TABLE "plans_features_locales" CASCADE;
  DROP TABLE "plans" CASCADE;
  DROP TABLE "plans_locales" CASCADE;
  DROP TABLE "subscriptions" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "newsletters" CASCADE;
  DROP TABLE "newsletters_locales" CASCADE;
  DROP TABLE "user_events" CASCADE;
  DROP TABLE "auth_attempts" CASCADE;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_sites_nav" CASCADE;
  DROP TABLE "site_settings_sites_nav_locales" CASCADE;
  DROP TABLE "site_settings_sites_footer_columns_links" CASCADE;
  DROP TABLE "site_settings_sites_footer_columns_links_locales" CASCADE;
  DROP TABLE "site_settings_sites_footer_columns" CASCADE;
  DROP TABLE "site_settings_sites_footer_columns_locales" CASCADE;
  DROP TABLE "site_settings_sites_social" CASCADE;
  DROP TABLE "site_settings_sites" CASCADE;
  DROP TABLE "site_settings_sites_locales" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "calculator_parameters_years_flat_tax_municipality_groups" CASCADE;
  DROP TABLE "calc_activity" CASCADE;
  DROP TABLE "calc_activity_locales" CASCADE;
  DROP TABLE "calculator_parameters_years" CASCADE;
  DROP TABLE "calculator_parameters" CASCADE;
  DROP TABLE "deadlines_items_profiles" CASCADE;
  DROP TABLE "deadlines_items" CASCADE;
  DROP TABLE "deadlines_items_locales" CASCADE;
  DROP TABLE "deadlines" CASCADE;
  DROP TABLE "billing" CASCADE;
  DROP TABLE "billing_locales" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_pages_blocks_value_cards_columns";
  DROP TYPE "public"."enum_pages_blocks_timeline_cards_items_tone";
  DROP TYPE "public"."enum_pages_blocks_module_section_side";
  DROP TYPE "public"."enum_pages_blocks_asset_section_side";
  DROP TYPE "public"."enum_pages_blocks_rich_text_variant";
  DROP TYPE "public"."enum_pages_blocks_faq_variant";
  DROP TYPE "public"."enum_pages_blocks_proof_variant";
  DROP TYPE "public"."enum_pages_blocks_calculator_variant";
  DROP TYPE "public"."enum_pages_blocks_document_list_variant";
  DROP TYPE "public"."enum_pages_blocks_document_list_choose_by";
  DROP TYPE "public"."enum_pages_blocks_form_variant";
  DROP TYPE "public"."enum_pages_blocks_form_form_kind";
  DROP TYPE "public"."enum_pages_blocks_post_list_variant";
  DROP TYPE "public"."enum_pages_blocks_glossary_list_variant";
  DROP TYPE "public"."enum_pages_blocks_comparison_table_rows_cells_tone";
  DROP TYPE "public"."enum_pages_blocks_comparison_table_variant";
  DROP TYPE "public"."enum_pages_blocks_stats_row_variant";
  DROP TYPE "public"."enum_pages_blocks_logo_strip_variant";
  DROP TYPE "public"."enum_pages_blocks_case_study_list_variant";
  DROP TYPE "public"."enum_pages_blocks_kb_list_variant";
  DROP TYPE "public"."enum_pages_site";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_value_cards_columns";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_cards_items_tone";
  DROP TYPE "public"."enum__pages_v_blocks_module_section_side";
  DROP TYPE "public"."enum__pages_v_blocks_asset_section_side";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_variant";
  DROP TYPE "public"."enum__pages_v_blocks_faq_variant";
  DROP TYPE "public"."enum__pages_v_blocks_proof_variant";
  DROP TYPE "public"."enum__pages_v_blocks_calculator_variant";
  DROP TYPE "public"."enum__pages_v_blocks_document_list_variant";
  DROP TYPE "public"."enum__pages_v_blocks_document_list_choose_by";
  DROP TYPE "public"."enum__pages_v_blocks_form_variant";
  DROP TYPE "public"."enum__pages_v_blocks_form_form_kind";
  DROP TYPE "public"."enum__pages_v_blocks_post_list_variant";
  DROP TYPE "public"."enum__pages_v_blocks_glossary_list_variant";
  DROP TYPE "public"."enum__pages_v_blocks_comparison_table_rows_cells_tone";
  DROP TYPE "public"."enum__pages_v_blocks_comparison_table_variant";
  DROP TYPE "public"."enum__pages_v_blocks_stats_row_variant";
  DROP TYPE "public"."enum__pages_v_blocks_logo_strip_variant";
  DROP TYPE "public"."enum__pages_v_blocks_case_study_list_variant";
  DROP TYPE "public"."enum__pages_v_blocks_kb_list_variant";
  DROP TYPE "public"."enum__pages_v_version_site";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum__pages_v_published_locale";
  DROP TYPE "public"."enum_posts_cross_site_links_site";
  DROP TYPE "public"."enum_posts_site";
  DROP TYPE "public"."enum_posts_cta";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_cross_site_links_site";
  DROP TYPE "public"."enum__posts_v_version_site";
  DROP TYPE "public"."enum__posts_v_version_cta";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum__posts_v_published_locale";
  DROP TYPE "public"."enum_categories_site";
  DROP TYPE "public"."enum_series_site";
  DROP TYPE "public"."enum_services_site";
  DROP TYPE "public"."enum_services_status";
  DROP TYPE "public"."enum__services_v_version_site";
  DROP TYPE "public"."enum__services_v_version_status";
  DROP TYPE "public"."enum__services_v_published_locale";
  DROP TYPE "public"."enum_industries_status";
  DROP TYPE "public"."enum__industries_v_version_status";
  DROP TYPE "public"."enum__industries_v_published_locale";
  DROP TYPE "public"."enum_glossary_site";
  DROP TYPE "public"."enum_glossary_status";
  DROP TYPE "public"."enum__glossary_v_version_site";
  DROP TYPE "public"."enum__glossary_v_version_status";
  DROP TYPE "public"."enum__glossary_v_published_locale";
  DROP TYPE "public"."enum_case_studies_site";
  DROP TYPE "public"."enum_case_studies_status";
  DROP TYPE "public"."enum__case_studies_v_version_site";
  DROP TYPE "public"."enum__case_studies_v_version_status";
  DROP TYPE "public"."enum__case_studies_v_published_locale";
  DROP TYPE "public"."enum_testimonials_site";
  DROP TYPE "public"."enum_documents_engine_fields_kind";
  DROP TYPE "public"."enum_documents_engine_body_kind";
  DROP TYPE "public"."enum_documents_site";
  DROP TYPE "public"."enum_documents_access";
  DROP TYPE "public"."enum_knowledge_base_site";
  DROP TYPE "public"."enum_knowledge_base_access";
  DROP TYPE "public"."enum_knowledge_base_status";
  DROP TYPE "public"."enum__knowledge_base_v_version_site";
  DROP TYPE "public"."enum__knowledge_base_v_version_access";
  DROP TYPE "public"."enum__knowledge_base_v_version_status";
  DROP TYPE "public"."enum__knowledge_base_v_published_locale";
  DROP TYPE "public"."enum_calculators_site";
  DROP TYPE "public"."enum_calculators_kind";
  DROP TYPE "public"."enum_code_lists_site";
  DROP TYPE "public"."enum_code_lists_status";
  DROP TYPE "public"."enum__code_lists_v_version_site";
  DROP TYPE "public"."enum__code_lists_v_version_status";
  DROP TYPE "public"."enum__code_lists_v_published_locale";
  DROP TYPE "public"."enum_events_site";
  DROP TYPE "public"."enum_events_kind";
  DROP TYPE "public"."enum_events_status";
  DROP TYPE "public"."enum__events_v_version_site";
  DROP TYPE "public"."enum__events_v_version_kind";
  DROP TYPE "public"."enum__events_v_version_status";
  DROP TYPE "public"."enum__events_v_published_locale";
  DROP TYPE "public"."enum_courses_site";
  DROP TYPE "public"."enum_courses_audience";
  DROP TYPE "public"."enum_courses_status";
  DROP TYPE "public"."enum__courses_v_version_site";
  DROP TYPE "public"."enum__courses_v_version_audience";
  DROP TYPE "public"."enum__courses_v_version_status";
  DROP TYPE "public"."enum__courses_v_published_locale";
  DROP TYPE "public"."enum_lessons_site";
  DROP TYPE "public"."enum_lessons_access";
  DROP TYPE "public"."enum_lessons_status";
  DROP TYPE "public"."enum__lessons_v_version_site";
  DROP TYPE "public"."enum__lessons_v_version_access";
  DROP TYPE "public"."enum__lessons_v_version_status";
  DROP TYPE "public"."enum__lessons_v_published_locale";
  DROP TYPE "public"."enum_users_roles";
  DROP TYPE "public"."enum_users_sites";
  DROP TYPE "public"."enum_users_customer_type";
  DROP TYPE "public"."enum_users_locale";
  DROP TYPE "public"."enum_leads_kind";
  DROP TYPE "public"."enum_leads_site";
  DROP TYPE "public"."enum_leads_status";
  DROP TYPE "public"."enum_private_uploads_asked_for";
  DROP TYPE "public"."enum_private_uploads_scan_status";
  DROP TYPE "public"."enum_plans_period";
  DROP TYPE "public"."enum_subscriptions_status";
  DROP TYPE "public"."enum_orders_status";
  DROP TYPE "public"."enum_newsletters_site";
  DROP TYPE "public"."enum_newsletters_status";
  DROP TYPE "public"."enum_user_events_kind";
  DROP TYPE "public"."enum_user_events_site";
  DROP TYPE "public"."enum_auth_attempts_action";
  DROP TYPE "public"."enum_redirects_site";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_site_settings_sites_social_network";
  DROP TYPE "public"."enum_site_settings_sites_site";
  DROP TYPE "public"."enum_deadlines_items_profiles";
  DROP TYPE "public"."enum_deadlines_items_recurrence";`)
}
