import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { atTheEnd } from '../../scripts/migrate/at-the-end';
import {
  fillNewColumns,
  moveToCatalogue,
  readOldPrices,
} from '../../scripts/migrate/round-thirteen-prices';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // The old columns go away below, so what is in them is read first.
  const old = await readOldPrices(db);
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum__products_v_version_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum_plans_opens" AS ENUM('knowledge', 'documents', 'trainings');
  CREATE TYPE "public"."enum_plans_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum__plans_v_version_opens" AS ENUM('knowledge', 'documents', 'trainings');
  CREATE TYPE "public"."enum__plans_v_version_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum_modules_in_plans_state" AS ENUM('included', 'available', 'no');
  CREATE TYPE "public"."enum_modules_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum__modules_v_version_in_plans_state" AS ENUM('included', 'available', 'no');
  CREATE TYPE "public"."enum__modules_v_version_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum_bundles_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum__bundles_v_version_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum_limits_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum__limits_v_version_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum_add_ons_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum__add_ons_v_version_state" AS ENUM('shown', 'announced', 'hidden');
  CREATE TYPE "public"."enum_prices_kind" AS ENUM('amount', 'from', 'included', 'onRequest', 'none');
  CREATE TYPE "public"."enum_prices_period" AS ENUM('once', 'month', 'year');
  CREATE TYPE "public"."enum_prices_client_kind" AS ENUM('same', 'amount', 'from', 'percent', 'free', 'included', 'onRequest', 'none');
  CREATE TYPE "public"."enum_prices_basis" AS ENUM('each', 'group', 'onsite');
  CREATE TYPE "public"."enum__prices_v_version_kind" AS ENUM('amount', 'from', 'included', 'onRequest', 'none');
  CREATE TYPE "public"."enum__prices_v_version_period" AS ENUM('once', 'month', 'year');
  CREATE TYPE "public"."enum__prices_v_version_client_kind" AS ENUM('same', 'amount', 'from', 'percent', 'free', 'included', 'onRequest', 'none');
  CREATE TYPE "public"."enum__prices_v_version_basis" AS ENUM('each', 'group', 'onsite');
  CREATE TYPE "public"."enum_plan_seats_status" AS ENUM('invited', 'accepted', 'revoked');
  CREATE TYPE "public"."enum_orders_line_period" AS ENUM('once', 'month', 'year');
  ALTER TYPE "public"."enum_enrolments_source" ADD VALUE 'subscription';
  ALTER TYPE "public"."enum_orders_kind" ADD VALUE 'bundle';
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"slug" varchar NOT NULL,
  	"state" "enum_products_state" DEFAULT 'shown' NOT NULL,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "products_locales" (
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_products_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_slug" varchar NOT NULL,
  	"version_state" "enum__products_v_version_state" DEFAULT 'shown' NOT NULL,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_products_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "plans_opens" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_plans_opens",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "plans_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"courses_id" integer
  );
  
  CREATE TABLE "_plans_v_version_opens" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__plans_v_version_opens",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_plans_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"courses_id" integer
  );
  
  CREATE TABLE "modules_in_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan_id" integer NOT NULL,
  	"state" "enum_modules_in_plans_state" DEFAULT 'available' NOT NULL
  );
  
  CREATE TABLE "modules" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"product_id" integer NOT NULL,
  	"state" "enum_modules_state" DEFAULT 'shown' NOT NULL,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "modules_locales" (
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_modules_v_version_in_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"plan_id" integer NOT NULL,
  	"state" "enum__modules_v_version_in_plans_state" DEFAULT 'available' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_modules_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_product_id" integer NOT NULL,
  	"version_state" "enum__modules_v_version_state" DEFAULT 'shown' NOT NULL,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_modules_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "bundles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"product_id" integer NOT NULL,
  	"state" "enum_bundles_state" DEFAULT 'shown' NOT NULL,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "bundles_locales" (
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "bundles_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"modules_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "_bundles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_product_id" integer NOT NULL,
  	"version_state" "enum__bundles_v_version_state" DEFAULT 'shown' NOT NULL,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_bundles_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_slug" varchar NOT NULL,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_bundles_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"modules_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "limits_in_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan_id" integer NOT NULL,
  	"amount" numeric,
  	"unlimited" boolean DEFAULT false
  );
  
  CREATE TABLE "limits" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"product_id" integer NOT NULL,
  	"state" "enum_limits_state" DEFAULT 'shown' NOT NULL,
  	"step" numeric,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "limits_locales" (
  	"name" varchar NOT NULL,
  	"unit" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_limits_v_version_in_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"plan_id" integer NOT NULL,
  	"amount" numeric,
  	"unlimited" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_limits_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_product_id" integer NOT NULL,
  	"version_state" "enum__limits_v_version_state" DEFAULT 'shown' NOT NULL,
  	"version_step" numeric,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_limits_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_unit" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "add_ons" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_order" varchar,
  	"product_id" integer NOT NULL,
  	"state" "enum_add_ons_state" DEFAULT 'shown' NOT NULL,
  	"english_from" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "add_ons_locales" (
  	"name" varchar NOT NULL,
  	"unit" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "add_ons_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer
  );
  
  CREATE TABLE "_add_ons_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version__order" varchar,
  	"version_product_id" integer NOT NULL,
  	"version_state" "enum__add_ons_v_version_state" DEFAULT 'shown' NOT NULL,
  	"version_english_from" jsonb,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_add_ons_v_locales" (
  	"version_name" varchar NOT NULL,
  	"version_unit" varchar,
  	"version_description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_add_ons_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer
  );
  
  CREATE TABLE "service_prices_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_service_prices_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "prices" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"kind" "enum_prices_kind" DEFAULT 'amount' NOT NULL,
  	"amount" numeric,
  	"period" "enum_prices_period" DEFAULT 'once' NOT NULL,
  	"client_kind" "enum_prices_client_kind" DEFAULT 'same' NOT NULL,
  	"client_amount" numeric,
  	"client_percent" numeric,
  	"client_free" numeric DEFAULT 1,
  	"basis" "enum_prices_basis" DEFAULT 'each' NOT NULL,
  	"from" numeric DEFAULT 1,
  	"up_to" numeric,
  	"plan_id" integer,
  	"valid_from" timestamp(3) with time zone,
  	"valid_until" timestamp(3) with time zone,
  	"trial" boolean DEFAULT false,
  	"sure" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "prices_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer,
  	"modules_id" integer,
  	"bundles_id" integer,
  	"limits_id" integer,
  	"add_ons_id" integer,
  	"service_prices_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "_prices_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_kind" "enum__prices_v_version_kind" DEFAULT 'amount' NOT NULL,
  	"version_amount" numeric,
  	"version_period" "enum__prices_v_version_period" DEFAULT 'once' NOT NULL,
  	"version_client_kind" "enum__prices_v_version_client_kind" DEFAULT 'same' NOT NULL,
  	"version_client_amount" numeric,
  	"version_client_percent" numeric,
  	"version_client_free" numeric DEFAULT 1,
  	"version_basis" "enum__prices_v_version_basis" DEFAULT 'each' NOT NULL,
  	"version_from" numeric DEFAULT 1,
  	"version_up_to" numeric,
  	"version_plan_id" integer,
  	"version_valid_from" timestamp(3) with time zone,
  	"version_valid_until" timestamp(3) with time zone,
  	"version_trial" boolean DEFAULT false,
  	"version_sure" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_prices_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer,
  	"modules_id" integer,
  	"bundles_id" integer,
  	"limits_id" integer,
  	"add_ons_id" integer,
  	"service_prices_id" integer,
  	"courses_id" integer
  );
  
  CREATE TABLE "pages_blocks_service_prices_included_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_service_prices_rules_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_service_prices_included_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_service_prices_rules_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "plan_seats" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"subscription_id" integer NOT NULL,
  	"email" varchar NOT NULL,
  	"user_id" integer,
  	"status" "enum_plan_seats_status" DEFAULT 'invited' NOT NULL,
  	"token" varchar,
  	"invited_at" timestamp(3) with time zone,
  	"accepted_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "orders_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"courses_id" integer
  );
  
  ALTER TABLE "pages_blocks_price_list_plans_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_price_list_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_price_list_extras_items_availability" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_price_list_extras_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_price_list_plans_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_price_list_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items_availability" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "document_settings_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_document_settings_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_price_list_plans_features" CASCADE;
  DROP TABLE "pages_blocks_price_list_plans" CASCADE;
  DROP TABLE "pages_blocks_price_list_extras_items_availability" CASCADE;
  DROP TABLE "pages_blocks_price_list_extras_items" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_plans_features" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_plans" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_extras_items_availability" CASCADE;
  DROP TABLE "_pages_v_blocks_price_list_extras_items" CASCADE;
  DROP TABLE "document_settings_rels" CASCADE;
  DROP TABLE "_document_settings_v_rels" CASCADE;
  ALTER TABLE "plans_locales" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "_plans_v_locales" ALTER COLUMN "version_description" DROP NOT NULL;
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "product_id" integer;
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "details_heading" varchar;
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "details_note" varchar;
  ALTER TABLE "pages_blocks_service_prices" ADD COLUMN "included_title" varchar;
  ALTER TABLE "pages_blocks_service_prices" ADD COLUMN "included_lead" varchar;
  ALTER TABLE "pages_blocks_service_prices" ADD COLUMN "included_after" varchar;
  ALTER TABLE "pages_blocks_service_prices" ADD COLUMN "rules_title" varchar;
  ALTER TABLE "pages_blocks_service_prices" ADD COLUMN "pdf" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "product_id" integer;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "details_heading" varchar;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "details_note" varchar;
  ALTER TABLE "_pages_v_blocks_service_prices" ADD COLUMN "included_title" varchar;
  ALTER TABLE "_pages_v_blocks_service_prices" ADD COLUMN "included_lead" varchar;
  ALTER TABLE "_pages_v_blocks_service_prices" ADD COLUMN "included_after" varchar;
  ALTER TABLE "_pages_v_blocks_service_prices" ADD COLUMN "rules_title" varchar;
  ALTER TABLE "_pages_v_blocks_service_prices" ADD COLUMN "pdf" boolean DEFAULT true;
  ALTER TABLE "service_price_groups" ADD COLUMN "_order" varchar;
  ALTER TABLE "service_price_groups_locales" ADD COLUMN "note" varchar;
  ALTER TABLE "_service_price_groups_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "_service_price_groups_v_locales" ADD COLUMN "version_note" varchar;
  ALTER TABLE "service_prices" ADD COLUMN "_order" varchar;
  ALTER TABLE "service_prices_locales" ADD COLUMN "slug" varchar;
  ALTER TABLE "_service_prices_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "_service_prices_v_locales" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "users" ADD COLUMN "konfirs_client" boolean DEFAULT false;
  ALTER TABLE "users" ADD COLUMN "client_until" timestamp(3) with time zone;
  ALTER TABLE "plans" ADD COLUMN "_order" varchar;
  ALTER TABLE "plans" ADD COLUMN "product_id" integer;
  ALTER TABLE "plans" ADD COLUMN "state" "enum_plans_state" DEFAULT 'shown' NOT NULL;
  ALTER TABLE "plans" ADD COLUMN "places" numeric DEFAULT 1;
  ALTER TABLE "plans" ADD COLUMN "cta_href" varchar;
  ALTER TABLE "plans_locales" ADD COLUMN "badge" varchar;
  ALTER TABLE "plans_locales" ADD COLUMN "cta_label" varchar;
  ALTER TABLE "_plans_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "_plans_v" ADD COLUMN "version_product_id" integer;
  ALTER TABLE "_plans_v" ADD COLUMN "version_state" "enum__plans_v_version_state" DEFAULT 'shown' NOT NULL;
  ALTER TABLE "_plans_v" ADD COLUMN "version_places" numeric DEFAULT 1;
  ALTER TABLE "_plans_v" ADD COLUMN "version_cta_href" varchar;
  ALTER TABLE "_plans_v_locales" ADD COLUMN "version_badge" varchar;
  ALTER TABLE "_plans_v_locales" ADD COLUMN "version_cta_label" varchar;
  ALTER TABLE "subscriptions" ADD COLUMN "places" numeric DEFAULT 1;
  ALTER TABLE "orders" ADD COLUMN "bundle_id" integer;
  ALTER TABLE "orders" ADD COLUMN "line_title" varchar;
  ALTER TABLE "orders" ADD COLUMN "line_unit_net" numeric;
  ALTER TABLE "orders" ADD COLUMN "line_period" "enum_orders_line_period";
  ALTER TABLE "orders" ADD COLUMN "line_places" numeric;
  ALTER TABLE "orders" ADD COLUMN "line_client_price" boolean DEFAULT false;
  ALTER TABLE "orders" ADD COLUMN "line_trial_price" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "products_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "modules_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "bundles_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "limits_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "add_ons_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "prices_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "plan_seats_id" integer;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_parent_id_products_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plans_opens" ADD CONSTRAINT "plans_opens_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plans_rels" ADD CONSTRAINT "plans_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plans_rels" ADD CONSTRAINT "plans_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_plans_v_version_opens" ADD CONSTRAINT "_plans_v_version_opens_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_plans_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_plans_v_rels" ADD CONSTRAINT "_plans_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_plans_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_plans_v_rels" ADD CONSTRAINT "_plans_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modules_in_plans" ADD CONSTRAINT "modules_in_plans_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "modules_in_plans" ADD CONSTRAINT "modules_in_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "modules" ADD CONSTRAINT "modules_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "modules_locales" ADD CONSTRAINT "modules_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_modules_v_version_in_plans" ADD CONSTRAINT "_modules_v_version_in_plans_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_modules_v_version_in_plans" ADD CONSTRAINT "_modules_v_version_in_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_modules_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_modules_v" ADD CONSTRAINT "_modules_v_parent_id_modules_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."modules"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_modules_v" ADD CONSTRAINT "_modules_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_modules_v_locales" ADD CONSTRAINT "_modules_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_modules_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "bundles" ADD CONSTRAINT "bundles_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "bundles_locales" ADD CONSTRAINT "bundles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."bundles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "bundles_rels" ADD CONSTRAINT "bundles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."bundles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "bundles_rels" ADD CONSTRAINT "bundles_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "bundles_rels" ADD CONSTRAINT "bundles_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_bundles_v" ADD CONSTRAINT "_bundles_v_parent_id_bundles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."bundles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_bundles_v" ADD CONSTRAINT "_bundles_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_bundles_v_locales" ADD CONSTRAINT "_bundles_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_bundles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_bundles_v_rels" ADD CONSTRAINT "_bundles_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_bundles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_bundles_v_rels" ADD CONSTRAINT "_bundles_v_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_bundles_v_rels" ADD CONSTRAINT "_bundles_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "limits_in_plans" ADD CONSTRAINT "limits_in_plans_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "limits_in_plans" ADD CONSTRAINT "limits_in_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."limits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "limits" ADD CONSTRAINT "limits_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "limits_locales" ADD CONSTRAINT "limits_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."limits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_limits_v_version_in_plans" ADD CONSTRAINT "_limits_v_version_in_plans_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_limits_v_version_in_plans" ADD CONSTRAINT "_limits_v_version_in_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_limits_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_limits_v" ADD CONSTRAINT "_limits_v_parent_id_limits_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."limits"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_limits_v" ADD CONSTRAINT "_limits_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_limits_v_locales" ADD CONSTRAINT "_limits_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_limits_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "add_ons" ADD CONSTRAINT "add_ons_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "add_ons_locales" ADD CONSTRAINT "add_ons_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."add_ons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "add_ons_rels" ADD CONSTRAINT "add_ons_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."add_ons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "add_ons_rels" ADD CONSTRAINT "add_ons_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_add_ons_v" ADD CONSTRAINT "_add_ons_v_parent_id_add_ons_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."add_ons"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_add_ons_v" ADD CONSTRAINT "_add_ons_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_add_ons_v_locales" ADD CONSTRAINT "_add_ons_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_add_ons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_add_ons_v_rels" ADD CONSTRAINT "_add_ons_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_add_ons_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_add_ons_v_rels" ADD CONSTRAINT "_add_ons_v_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "service_prices_texts" ADD CONSTRAINT "service_prices_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_service_prices_v_texts" ADD CONSTRAINT "_service_prices_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_service_prices_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices" ADD CONSTRAINT "prices_plan_id_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_bundles_fk" FOREIGN KEY ("bundles_id") REFERENCES "public"."bundles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_limits_fk" FOREIGN KEY ("limits_id") REFERENCES "public"."limits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_add_ons_fk" FOREIGN KEY ("add_ons_id") REFERENCES "public"."add_ons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_service_prices_fk" FOREIGN KEY ("service_prices_id") REFERENCES "public"."service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "prices_rels" ADD CONSTRAINT "prices_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v" ADD CONSTRAINT "_prices_v_parent_id_prices_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."prices"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prices_v" ADD CONSTRAINT "_prices_v_version_plan_id_plans_id_fk" FOREIGN KEY ("version_plan_id") REFERENCES "public"."plans"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_prices_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_bundles_fk" FOREIGN KEY ("bundles_id") REFERENCES "public"."bundles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_limits_fk" FOREIGN KEY ("limits_id") REFERENCES "public"."limits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_add_ons_fk" FOREIGN KEY ("add_ons_id") REFERENCES "public"."add_ons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_service_prices_fk" FOREIGN KEY ("service_prices_id") REFERENCES "public"."service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_prices_v_rels" ADD CONSTRAINT "_prices_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_service_prices_included_items" ADD CONSTRAINT "pages_blocks_service_prices_included_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_service_prices_rules_items" ADD CONSTRAINT "pages_blocks_service_prices_rules_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_service_prices_included_items" ADD CONSTRAINT "_pages_v_blocks_service_prices_included_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_service_prices_rules_items" ADD CONSTRAINT "_pages_v_blocks_service_prices_rules_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_service_prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "plan_seats" ADD CONSTRAINT "plan_seats_subscription_id_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "plan_seats" ADD CONSTRAINT "plan_seats_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_rels" ADD CONSTRAINT "orders_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_rels" ADD CONSTRAINT "orders_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products__order_idx" ON "products" USING btree ("_order");
  CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE UNIQUE INDEX "products_locales_locale_parent_id_unique" ON "products_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_locales_parent_id_idx" ON "products_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_parent_idx" ON "_products_v" USING btree ("parent_id");
  CREATE INDEX "_products_v_version_version__order_idx" ON "_products_v" USING btree ("version__order");
  CREATE INDEX "_products_v_version_version_slug_idx" ON "_products_v" USING btree ("version_slug");
  CREATE INDEX "_products_v_version_version_updated_at_idx" ON "_products_v" USING btree ("version_updated_at");
  CREATE INDEX "_products_v_version_version_created_at_idx" ON "_products_v" USING btree ("version_created_at");
  CREATE INDEX "_products_v_created_at_idx" ON "_products_v" USING btree ("created_at");
  CREATE INDEX "_products_v_updated_at_idx" ON "_products_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_products_v_locales_locale_parent_id_unique" ON "_products_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_locales_parent_id_idx" ON "_products_v_locales" USING btree ("_parent_id");
  CREATE INDEX "plans_opens_order_idx" ON "plans_opens" USING btree ("order");
  CREATE INDEX "plans_opens_parent_idx" ON "plans_opens" USING btree ("parent_id");
  CREATE INDEX "plans_rels_order_idx" ON "plans_rels" USING btree ("order");
  CREATE INDEX "plans_rels_parent_idx" ON "plans_rels" USING btree ("parent_id");
  CREATE INDEX "plans_rels_path_idx" ON "plans_rels" USING btree ("path");
  CREATE INDEX "plans_rels_courses_id_idx" ON "plans_rels" USING btree ("courses_id");
  CREATE INDEX "_plans_v_version_opens_order_idx" ON "_plans_v_version_opens" USING btree ("order");
  CREATE INDEX "_plans_v_version_opens_parent_idx" ON "_plans_v_version_opens" USING btree ("parent_id");
  CREATE INDEX "_plans_v_rels_order_idx" ON "_plans_v_rels" USING btree ("order");
  CREATE INDEX "_plans_v_rels_parent_idx" ON "_plans_v_rels" USING btree ("parent_id");
  CREATE INDEX "_plans_v_rels_path_idx" ON "_plans_v_rels" USING btree ("path");
  CREATE INDEX "_plans_v_rels_courses_id_idx" ON "_plans_v_rels" USING btree ("courses_id");
  CREATE INDEX "modules_in_plans_order_idx" ON "modules_in_plans" USING btree ("_order");
  CREATE INDEX "modules_in_plans_parent_id_idx" ON "modules_in_plans" USING btree ("_parent_id");
  CREATE INDEX "modules_in_plans_plan_idx" ON "modules_in_plans" USING btree ("plan_id");
  CREATE INDEX "modules__order_idx" ON "modules" USING btree ("_order");
  CREATE INDEX "modules_product_idx" ON "modules" USING btree ("product_id");
  CREATE INDEX "modules_updated_at_idx" ON "modules" USING btree ("updated_at");
  CREATE INDEX "modules_created_at_idx" ON "modules" USING btree ("created_at");
  CREATE UNIQUE INDEX "modules_locales_locale_parent_id_unique" ON "modules_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "modules_locales_parent_id_idx" ON "modules_locales" USING btree ("_parent_id");
  CREATE INDEX "_modules_v_version_in_plans_order_idx" ON "_modules_v_version_in_plans" USING btree ("_order");
  CREATE INDEX "_modules_v_version_in_plans_parent_id_idx" ON "_modules_v_version_in_plans" USING btree ("_parent_id");
  CREATE INDEX "_modules_v_version_in_plans_plan_idx" ON "_modules_v_version_in_plans" USING btree ("plan_id");
  CREATE INDEX "_modules_v_parent_idx" ON "_modules_v" USING btree ("parent_id");
  CREATE INDEX "_modules_v_version_version__order_idx" ON "_modules_v" USING btree ("version__order");
  CREATE INDEX "_modules_v_version_version_product_idx" ON "_modules_v" USING btree ("version_product_id");
  CREATE INDEX "_modules_v_version_version_updated_at_idx" ON "_modules_v" USING btree ("version_updated_at");
  CREATE INDEX "_modules_v_version_version_created_at_idx" ON "_modules_v" USING btree ("version_created_at");
  CREATE INDEX "_modules_v_created_at_idx" ON "_modules_v" USING btree ("created_at");
  CREATE INDEX "_modules_v_updated_at_idx" ON "_modules_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_modules_v_locales_locale_parent_id_unique" ON "_modules_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_modules_v_locales_parent_id_idx" ON "_modules_v_locales" USING btree ("_parent_id");
  CREATE INDEX "bundles__order_idx" ON "bundles" USING btree ("_order");
  CREATE INDEX "bundles_product_idx" ON "bundles" USING btree ("product_id");
  CREATE INDEX "bundles_updated_at_idx" ON "bundles" USING btree ("updated_at");
  CREATE INDEX "bundles_created_at_idx" ON "bundles" USING btree ("created_at");
  CREATE INDEX "bundles_slug_idx" ON "bundles_locales" USING btree ("slug","_locale");
  CREATE UNIQUE INDEX "bundles_locales_locale_parent_id_unique" ON "bundles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "bundles_locales_parent_id_idx" ON "bundles_locales" USING btree ("_parent_id");
  CREATE INDEX "bundles_rels_order_idx" ON "bundles_rels" USING btree ("order");
  CREATE INDEX "bundles_rels_parent_idx" ON "bundles_rels" USING btree ("parent_id");
  CREATE INDEX "bundles_rels_path_idx" ON "bundles_rels" USING btree ("path");
  CREATE INDEX "bundles_rels_modules_id_idx" ON "bundles_rels" USING btree ("modules_id");
  CREATE INDEX "bundles_rels_courses_id_idx" ON "bundles_rels" USING btree ("courses_id");
  CREATE INDEX "_bundles_v_parent_idx" ON "_bundles_v" USING btree ("parent_id");
  CREATE INDEX "_bundles_v_version_version__order_idx" ON "_bundles_v" USING btree ("version__order");
  CREATE INDEX "_bundles_v_version_version_product_idx" ON "_bundles_v" USING btree ("version_product_id");
  CREATE INDEX "_bundles_v_version_version_updated_at_idx" ON "_bundles_v" USING btree ("version_updated_at");
  CREATE INDEX "_bundles_v_version_version_created_at_idx" ON "_bundles_v" USING btree ("version_created_at");
  CREATE INDEX "_bundles_v_created_at_idx" ON "_bundles_v" USING btree ("created_at");
  CREATE INDEX "_bundles_v_updated_at_idx" ON "_bundles_v" USING btree ("updated_at");
  CREATE INDEX "_bundles_v_version_version_slug_idx" ON "_bundles_v_locales" USING btree ("version_slug","_locale");
  CREATE UNIQUE INDEX "_bundles_v_locales_locale_parent_id_unique" ON "_bundles_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_bundles_v_locales_parent_id_idx" ON "_bundles_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_bundles_v_rels_order_idx" ON "_bundles_v_rels" USING btree ("order");
  CREATE INDEX "_bundles_v_rels_parent_idx" ON "_bundles_v_rels" USING btree ("parent_id");
  CREATE INDEX "_bundles_v_rels_path_idx" ON "_bundles_v_rels" USING btree ("path");
  CREATE INDEX "_bundles_v_rels_modules_id_idx" ON "_bundles_v_rels" USING btree ("modules_id");
  CREATE INDEX "_bundles_v_rels_courses_id_idx" ON "_bundles_v_rels" USING btree ("courses_id");
  CREATE INDEX "limits_in_plans_order_idx" ON "limits_in_plans" USING btree ("_order");
  CREATE INDEX "limits_in_plans_parent_id_idx" ON "limits_in_plans" USING btree ("_parent_id");
  CREATE INDEX "limits_in_plans_plan_idx" ON "limits_in_plans" USING btree ("plan_id");
  CREATE INDEX "limits__order_idx" ON "limits" USING btree ("_order");
  CREATE INDEX "limits_product_idx" ON "limits" USING btree ("product_id");
  CREATE INDEX "limits_updated_at_idx" ON "limits" USING btree ("updated_at");
  CREATE INDEX "limits_created_at_idx" ON "limits" USING btree ("created_at");
  CREATE UNIQUE INDEX "limits_locales_locale_parent_id_unique" ON "limits_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "limits_locales_parent_id_idx" ON "limits_locales" USING btree ("_parent_id");
  CREATE INDEX "_limits_v_version_in_plans_order_idx" ON "_limits_v_version_in_plans" USING btree ("_order");
  CREATE INDEX "_limits_v_version_in_plans_parent_id_idx" ON "_limits_v_version_in_plans" USING btree ("_parent_id");
  CREATE INDEX "_limits_v_version_in_plans_plan_idx" ON "_limits_v_version_in_plans" USING btree ("plan_id");
  CREATE INDEX "_limits_v_parent_idx" ON "_limits_v" USING btree ("parent_id");
  CREATE INDEX "_limits_v_version_version__order_idx" ON "_limits_v" USING btree ("version__order");
  CREATE INDEX "_limits_v_version_version_product_idx" ON "_limits_v" USING btree ("version_product_id");
  CREATE INDEX "_limits_v_version_version_updated_at_idx" ON "_limits_v" USING btree ("version_updated_at");
  CREATE INDEX "_limits_v_version_version_created_at_idx" ON "_limits_v" USING btree ("version_created_at");
  CREATE INDEX "_limits_v_created_at_idx" ON "_limits_v" USING btree ("created_at");
  CREATE INDEX "_limits_v_updated_at_idx" ON "_limits_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_limits_v_locales_locale_parent_id_unique" ON "_limits_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_limits_v_locales_parent_id_idx" ON "_limits_v_locales" USING btree ("_parent_id");
  CREATE INDEX "add_ons__order_idx" ON "add_ons" USING btree ("_order");
  CREATE INDEX "add_ons_product_idx" ON "add_ons" USING btree ("product_id");
  CREATE INDEX "add_ons_updated_at_idx" ON "add_ons" USING btree ("updated_at");
  CREATE INDEX "add_ons_created_at_idx" ON "add_ons" USING btree ("created_at");
  CREATE UNIQUE INDEX "add_ons_locales_locale_parent_id_unique" ON "add_ons_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "add_ons_locales_parent_id_idx" ON "add_ons_locales" USING btree ("_parent_id");
  CREATE INDEX "add_ons_rels_order_idx" ON "add_ons_rels" USING btree ("order");
  CREATE INDEX "add_ons_rels_parent_idx" ON "add_ons_rels" USING btree ("parent_id");
  CREATE INDEX "add_ons_rels_path_idx" ON "add_ons_rels" USING btree ("path");
  CREATE INDEX "add_ons_rels_plans_id_idx" ON "add_ons_rels" USING btree ("plans_id");
  CREATE INDEX "_add_ons_v_parent_idx" ON "_add_ons_v" USING btree ("parent_id");
  CREATE INDEX "_add_ons_v_version_version__order_idx" ON "_add_ons_v" USING btree ("version__order");
  CREATE INDEX "_add_ons_v_version_version_product_idx" ON "_add_ons_v" USING btree ("version_product_id");
  CREATE INDEX "_add_ons_v_version_version_updated_at_idx" ON "_add_ons_v" USING btree ("version_updated_at");
  CREATE INDEX "_add_ons_v_version_version_created_at_idx" ON "_add_ons_v" USING btree ("version_created_at");
  CREATE INDEX "_add_ons_v_created_at_idx" ON "_add_ons_v" USING btree ("created_at");
  CREATE INDEX "_add_ons_v_updated_at_idx" ON "_add_ons_v" USING btree ("updated_at");
  CREATE UNIQUE INDEX "_add_ons_v_locales_locale_parent_id_unique" ON "_add_ons_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_add_ons_v_locales_parent_id_idx" ON "_add_ons_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_add_ons_v_rels_order_idx" ON "_add_ons_v_rels" USING btree ("order");
  CREATE INDEX "_add_ons_v_rels_parent_idx" ON "_add_ons_v_rels" USING btree ("parent_id");
  CREATE INDEX "_add_ons_v_rels_path_idx" ON "_add_ons_v_rels" USING btree ("path");
  CREATE INDEX "_add_ons_v_rels_plans_id_idx" ON "_add_ons_v_rels" USING btree ("plans_id");
  CREATE INDEX "service_prices_texts_order_parent" ON "service_prices_texts" USING btree ("order","parent_id");
  CREATE INDEX "_service_prices_v_texts_order_parent" ON "_service_prices_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "prices_title_idx" ON "prices" USING btree ("title");
  CREATE INDEX "prices_plan_idx" ON "prices" USING btree ("plan_id");
  CREATE INDEX "prices_updated_at_idx" ON "prices" USING btree ("updated_at");
  CREATE INDEX "prices_created_at_idx" ON "prices" USING btree ("created_at");
  CREATE INDEX "prices_rels_order_idx" ON "prices_rels" USING btree ("order");
  CREATE INDEX "prices_rels_parent_idx" ON "prices_rels" USING btree ("parent_id");
  CREATE INDEX "prices_rels_path_idx" ON "prices_rels" USING btree ("path");
  CREATE INDEX "prices_rels_plans_id_idx" ON "prices_rels" USING btree ("plans_id");
  CREATE INDEX "prices_rels_modules_id_idx" ON "prices_rels" USING btree ("modules_id");
  CREATE INDEX "prices_rels_bundles_id_idx" ON "prices_rels" USING btree ("bundles_id");
  CREATE INDEX "prices_rels_limits_id_idx" ON "prices_rels" USING btree ("limits_id");
  CREATE INDEX "prices_rels_add_ons_id_idx" ON "prices_rels" USING btree ("add_ons_id");
  CREATE INDEX "prices_rels_service_prices_id_idx" ON "prices_rels" USING btree ("service_prices_id");
  CREATE INDEX "prices_rels_courses_id_idx" ON "prices_rels" USING btree ("courses_id");
  CREATE INDEX "_prices_v_parent_idx" ON "_prices_v" USING btree ("parent_id");
  CREATE INDEX "_prices_v_version_version_title_idx" ON "_prices_v" USING btree ("version_title");
  CREATE INDEX "_prices_v_version_version_plan_idx" ON "_prices_v" USING btree ("version_plan_id");
  CREATE INDEX "_prices_v_version_version_updated_at_idx" ON "_prices_v" USING btree ("version_updated_at");
  CREATE INDEX "_prices_v_version_version_created_at_idx" ON "_prices_v" USING btree ("version_created_at");
  CREATE INDEX "_prices_v_created_at_idx" ON "_prices_v" USING btree ("created_at");
  CREATE INDEX "_prices_v_updated_at_idx" ON "_prices_v" USING btree ("updated_at");
  CREATE INDEX "_prices_v_rels_order_idx" ON "_prices_v_rels" USING btree ("order");
  CREATE INDEX "_prices_v_rels_parent_idx" ON "_prices_v_rels" USING btree ("parent_id");
  CREATE INDEX "_prices_v_rels_path_idx" ON "_prices_v_rels" USING btree ("path");
  CREATE INDEX "_prices_v_rels_plans_id_idx" ON "_prices_v_rels" USING btree ("plans_id");
  CREATE INDEX "_prices_v_rels_modules_id_idx" ON "_prices_v_rels" USING btree ("modules_id");
  CREATE INDEX "_prices_v_rels_bundles_id_idx" ON "_prices_v_rels" USING btree ("bundles_id");
  CREATE INDEX "_prices_v_rels_limits_id_idx" ON "_prices_v_rels" USING btree ("limits_id");
  CREATE INDEX "_prices_v_rels_add_ons_id_idx" ON "_prices_v_rels" USING btree ("add_ons_id");
  CREATE INDEX "_prices_v_rels_service_prices_id_idx" ON "_prices_v_rels" USING btree ("service_prices_id");
  CREATE INDEX "_prices_v_rels_courses_id_idx" ON "_prices_v_rels" USING btree ("courses_id");
  CREATE INDEX "pages_blocks_service_prices_included_items_order_idx" ON "pages_blocks_service_prices_included_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_service_prices_included_items_parent_id_idx" ON "pages_blocks_service_prices_included_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_service_prices_included_items_locale_idx" ON "pages_blocks_service_prices_included_items" USING btree ("_locale");
  CREATE INDEX "pages_blocks_service_prices_rules_items_order_idx" ON "pages_blocks_service_prices_rules_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_service_prices_rules_items_parent_id_idx" ON "pages_blocks_service_prices_rules_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_service_prices_rules_items_locale_idx" ON "pages_blocks_service_prices_rules_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_service_prices_included_items_order_idx" ON "_pages_v_blocks_service_prices_included_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_service_prices_included_items_parent_id_idx" ON "_pages_v_blocks_service_prices_included_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_service_prices_included_items_locale_idx" ON "_pages_v_blocks_service_prices_included_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_service_prices_rules_items_order_idx" ON "_pages_v_blocks_service_prices_rules_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_service_prices_rules_items_parent_id_idx" ON "_pages_v_blocks_service_prices_rules_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_service_prices_rules_items_locale_idx" ON "_pages_v_blocks_service_prices_rules_items" USING btree ("_locale");
  CREATE INDEX "plan_seats_subscription_idx" ON "plan_seats" USING btree ("subscription_id");
  CREATE INDEX "plan_seats_email_idx" ON "plan_seats" USING btree ("email");
  CREATE INDEX "plan_seats_user_idx" ON "plan_seats" USING btree ("user_id");
  CREATE INDEX "plan_seats_token_idx" ON "plan_seats" USING btree ("token");
  CREATE INDEX "plan_seats_updated_at_idx" ON "plan_seats" USING btree ("updated_at");
  CREATE INDEX "plan_seats_created_at_idx" ON "plan_seats" USING btree ("created_at");
  CREATE INDEX "orders_rels_order_idx" ON "orders_rels" USING btree ("order");
  CREATE INDEX "orders_rels_parent_idx" ON "orders_rels" USING btree ("parent_id");
  CREATE INDEX "orders_rels_path_idx" ON "orders_rels" USING btree ("path");
  CREATE INDEX "orders_rels_courses_id_idx" ON "orders_rels" USING btree ("courses_id");
  ALTER TABLE "pages_blocks_price_list" ADD CONSTRAINT "pages_blocks_price_list_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list" ADD CONSTRAINT "_pages_v_blocks_price_list_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "plans" ADD CONSTRAINT "plans_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_plans_v" ADD CONSTRAINT "_plans_v_version_product_id_products_id_fk" FOREIGN KEY ("version_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_bundle_id_bundles_id_fk" FOREIGN KEY ("bundle_id") REFERENCES "public"."bundles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_modules_fk" FOREIGN KEY ("modules_id") REFERENCES "public"."modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_bundles_fk" FOREIGN KEY ("bundles_id") REFERENCES "public"."bundles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_limits_fk" FOREIGN KEY ("limits_id") REFERENCES "public"."limits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_add_ons_fk" FOREIGN KEY ("add_ons_id") REFERENCES "public"."add_ons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_prices_fk" FOREIGN KEY ("prices_id") REFERENCES "public"."prices"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_plan_seats_fk" FOREIGN KEY ("plan_seats_id") REFERENCES "public"."plan_seats"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_price_list_product_idx" ON "pages_blocks_price_list" USING btree ("product_id");
  CREATE INDEX "_pages_v_blocks_price_list_product_idx" ON "_pages_v_blocks_price_list" USING btree ("product_id");
  CREATE INDEX "service_price_groups__order_idx" ON "service_price_groups" USING btree ("_order");
  CREATE INDEX "_service_price_groups_v_version_version__order_idx" ON "_service_price_groups_v" USING btree ("version__order");
  CREATE INDEX "service_prices__order_idx" ON "service_prices" USING btree ("_order");
  CREATE INDEX "service_prices_slug_idx" ON "service_prices_locales" USING btree ("slug","_locale");
  CREATE INDEX "_service_prices_v_version_version__order_idx" ON "_service_prices_v" USING btree ("version__order");
  CREATE INDEX "_service_prices_v_version_version_slug_idx" ON "_service_prices_v_locales" USING btree ("version_slug","_locale");
  CREATE INDEX "users_konfirs_client_idx" ON "users" USING btree ("konfirs_client");
  CREATE INDEX "plans__order_idx" ON "plans" USING btree ("_order");
  CREATE INDEX "plans_product_idx" ON "plans" USING btree ("product_id");
  CREATE INDEX "_plans_v_version_version__order_idx" ON "_plans_v" USING btree ("version__order");
  CREATE INDEX "_plans_v_version_version_product_idx" ON "_plans_v" USING btree ("version_product_id");
  CREATE INDEX "orders_bundle_idx" ON "orders" USING btree ("bundle_id");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_modules_id_idx" ON "payload_locked_documents_rels" USING btree ("modules_id");
  CREATE INDEX "payload_locked_documents_rels_bundles_id_idx" ON "payload_locked_documents_rels" USING btree ("bundles_id");
  CREATE INDEX "payload_locked_documents_rels_limits_id_idx" ON "payload_locked_documents_rels" USING btree ("limits_id");
  CREATE INDEX "payload_locked_documents_rels_add_ons_id_idx" ON "payload_locked_documents_rels" USING btree ("add_ons_id");
  CREATE INDEX "payload_locked_documents_rels_prices_id_idx" ON "payload_locked_documents_rels" USING btree ("prices_id");
  CREATE INDEX "payload_locked_documents_rels_plan_seats_id_idx" ON "payload_locked_documents_rels" USING btree ("plan_seats_id");
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "extras_heading";
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "extras_note";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "extras_heading";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "extras_note";
  ALTER TABLE "service_price_groups" DROP COLUMN "order";
  ALTER TABLE "_service_price_groups_v" DROP COLUMN "version_order";
  ALTER TABLE "service_prices" DROP COLUMN "order";
  ALTER TABLE "service_prices" DROP COLUMN "client_price";
  ALTER TABLE "service_prices" DROP COLUMN "regular_price";
  ALTER TABLE "_service_prices_v" DROP COLUMN "version_order";
  ALTER TABLE "_service_prices_v" DROP COLUMN "version_client_price";
  ALTER TABLE "_service_prices_v" DROP COLUMN "version_regular_price";
  ALTER TABLE "courses" DROP COLUMN "price_net";
  ALTER TABLE "_courses_v" DROP COLUMN "version_price_net";
  ALTER TABLE "plans" DROP COLUMN "price";
  ALTER TABLE "plans" DROP COLUMN "period";
  ALTER TABLE "plans" DROP COLUMN "active";
  ALTER TABLE "plans" DROP COLUMN "coming_later";
  ALTER TABLE "plans" DROP COLUMN "order";
  ALTER TABLE "_plans_v" DROP COLUMN "version_price";
  ALTER TABLE "_plans_v" DROP COLUMN "version_period";
  ALTER TABLE "_plans_v" DROP COLUMN "version_active";
  ALTER TABLE "_plans_v" DROP COLUMN "version_coming_later";
  ALTER TABLE "_plans_v" DROP COLUMN "version_order";
  DROP TYPE "public"."enum_pages_blocks_price_list_extras_items_availability_state";
  DROP TYPE "public"."enum__pages_v_blocks_price_list_extras_items_availability_state";
  DROP TYPE "public"."enum_plans_period";
  DROP TYPE "public"."enum__plans_v_version_period";`)
  // Four of the columns above may not be empty, and are once they are filled.
  await fillNewColumns(db, old);
  // Before the texts: a section with prices is not saved without its product.
  atTheEnd('round-thirteen-prices', (payload) => moveToCatalogue(payload, old), { before: true });
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_price_list_extras_items_availability_state" AS ENUM('included', 'available', 'no');
  CREATE TYPE "public"."enum__pages_v_blocks_price_list_extras_items_availability_state" AS ENUM('included', 'available', 'no');
  CREATE TYPE "public"."enum_plans_period" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__plans_v_version_period" AS ENUM('month', 'year');
  CREATE TABLE "pages_blocks_price_list_plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_price_list_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"name" varchar,
  	"price" varchar,
  	"per" varchar,
  	"note" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"description" varchar,
  	"highlight" boolean DEFAULT false,
  	"badge" varchar
  );
  
  CREATE TABLE "pages_blocks_price_list_extras_items_availability" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"plan" varchar,
  	"state" "enum_pages_blocks_price_list_extras_items_availability_state" DEFAULT 'available'
  );
  
  CREATE TABLE "pages_blocks_price_list_extras_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"label" varchar,
  	"description" varchar,
  	"price" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_plans_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_plans" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"name" varchar,
  	"price" varchar,
  	"per" varchar,
  	"note" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"description" varchar,
  	"highlight" boolean DEFAULT false,
  	"badge" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_extras_items_availability" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"plan" varchar,
  	"state" "enum__pages_v_blocks_price_list_extras_items_availability_state" DEFAULT 'available',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_price_list_extras_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"label" varchar,
  	"description" varchar,
  	"price" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "document_settings_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer
  );
  
  CREATE TABLE "_document_settings_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer
  );
  
  ALTER TABLE "products" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "plans_opens" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "plans_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_plans_v_version_opens" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_plans_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "modules_in_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "modules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "modules_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_modules_v_version_in_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_modules_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_modules_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "bundles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "bundles_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "bundles_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_bundles_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_bundles_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_bundles_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "limits_in_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "limits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "limits_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_limits_v_version_in_plans" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_limits_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_limits_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "add_ons" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "add_ons_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "add_ons_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_add_ons_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_add_ons_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_add_ons_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "service_prices_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_service_prices_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "prices" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "prices_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_prices_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_prices_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_service_prices_included_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_service_prices_rules_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_service_prices_included_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_service_prices_rules_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "plan_seats" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "orders_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_locales" CASCADE;
  DROP TABLE "_products_v" CASCADE;
  DROP TABLE "_products_v_locales" CASCADE;
  DROP TABLE "plans_opens" CASCADE;
  DROP TABLE "plans_rels" CASCADE;
  DROP TABLE "_plans_v_version_opens" CASCADE;
  DROP TABLE "_plans_v_rels" CASCADE;
  DROP TABLE "modules_in_plans" CASCADE;
  DROP TABLE "modules" CASCADE;
  DROP TABLE "modules_locales" CASCADE;
  DROP TABLE "_modules_v_version_in_plans" CASCADE;
  DROP TABLE "_modules_v" CASCADE;
  DROP TABLE "_modules_v_locales" CASCADE;
  DROP TABLE "bundles" CASCADE;
  DROP TABLE "bundles_locales" CASCADE;
  DROP TABLE "bundles_rels" CASCADE;
  DROP TABLE "_bundles_v" CASCADE;
  DROP TABLE "_bundles_v_locales" CASCADE;
  DROP TABLE "_bundles_v_rels" CASCADE;
  DROP TABLE "limits_in_plans" CASCADE;
  DROP TABLE "limits" CASCADE;
  DROP TABLE "limits_locales" CASCADE;
  DROP TABLE "_limits_v_version_in_plans" CASCADE;
  DROP TABLE "_limits_v" CASCADE;
  DROP TABLE "_limits_v_locales" CASCADE;
  DROP TABLE "add_ons" CASCADE;
  DROP TABLE "add_ons_locales" CASCADE;
  DROP TABLE "add_ons_rels" CASCADE;
  DROP TABLE "_add_ons_v" CASCADE;
  DROP TABLE "_add_ons_v_locales" CASCADE;
  DROP TABLE "_add_ons_v_rels" CASCADE;
  DROP TABLE "service_prices_texts" CASCADE;
  DROP TABLE "_service_prices_v_texts" CASCADE;
  DROP TABLE "prices" CASCADE;
  DROP TABLE "prices_rels" CASCADE;
  DROP TABLE "_prices_v" CASCADE;
  DROP TABLE "_prices_v_rels" CASCADE;
  DROP TABLE "pages_blocks_service_prices_included_items" CASCADE;
  DROP TABLE "pages_blocks_service_prices_rules_items" CASCADE;
  DROP TABLE "_pages_v_blocks_service_prices_included_items" CASCADE;
  DROP TABLE "_pages_v_blocks_service_prices_rules_items" CASCADE;
  DROP TABLE "plan_seats" CASCADE;
  DROP TABLE "orders_rels" CASCADE;
  ALTER TABLE "plans" DROP CONSTRAINT "plans_product_id_products_id_fk";
  
  ALTER TABLE "_plans_v" DROP CONSTRAINT "_plans_v_version_product_id_products_id_fk";
  
  ALTER TABLE "pages_blocks_price_list" DROP CONSTRAINT "pages_blocks_price_list_product_id_products_id_fk";
  
  ALTER TABLE "_pages_v_blocks_price_list" DROP CONSTRAINT "_pages_v_blocks_price_list_product_id_products_id_fk";
  
  ALTER TABLE "orders" DROP CONSTRAINT "orders_bundle_id_bundles_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_products_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_modules_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_bundles_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_limits_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_add_ons_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_prices_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_plan_seats_fk";
  
  ALTER TABLE "enrolments" ALTER COLUMN "source" SET DATA TYPE text;
  ALTER TABLE "enrolments" ALTER COLUMN "source" SET DEFAULT 'free'::text;
  DROP TYPE "public"."enum_enrolments_source";
  CREATE TYPE "public"."enum_enrolments_source" AS ENUM('free', 'order', 'seat', 'manual');
  ALTER TABLE "enrolments" ALTER COLUMN "source" SET DEFAULT 'free'::"public"."enum_enrolments_source";
  ALTER TABLE "enrolments" ALTER COLUMN "source" SET DATA TYPE "public"."enum_enrolments_source" USING "source"::"public"."enum_enrolments_source";
  ALTER TABLE "orders" ALTER COLUMN "kind" SET DATA TYPE text;
  ALTER TABLE "orders" ALTER COLUMN "kind" SET DEFAULT 'subscription'::text;
  DROP TYPE "public"."enum_orders_kind";
  CREATE TYPE "public"."enum_orders_kind" AS ENUM('subscription', 'course');
  ALTER TABLE "orders" ALTER COLUMN "kind" SET DEFAULT 'subscription'::"public"."enum_orders_kind";
  ALTER TABLE "orders" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_orders_kind" USING "kind"::"public"."enum_orders_kind";
  DROP INDEX "plans__order_idx";
  DROP INDEX "plans_product_idx";
  DROP INDEX "_plans_v_version_version__order_idx";
  DROP INDEX "_plans_v_version_version_product_idx";
  DROP INDEX "service_price_groups__order_idx";
  DROP INDEX "_service_price_groups_v_version_version__order_idx";
  DROP INDEX "service_prices__order_idx";
  DROP INDEX "service_prices_slug_idx";
  DROP INDEX "_service_prices_v_version_version__order_idx";
  DROP INDEX "_service_prices_v_version_version_slug_idx";
  DROP INDEX "pages_blocks_price_list_product_idx";
  DROP INDEX "_pages_v_blocks_price_list_product_idx";
  DROP INDEX "users_konfirs_client_idx";
  DROP INDEX "orders_bundle_idx";
  DROP INDEX "payload_locked_documents_rels_products_id_idx";
  DROP INDEX "payload_locked_documents_rels_modules_id_idx";
  DROP INDEX "payload_locked_documents_rels_bundles_id_idx";
  DROP INDEX "payload_locked_documents_rels_limits_id_idx";
  DROP INDEX "payload_locked_documents_rels_add_ons_id_idx";
  DROP INDEX "payload_locked_documents_rels_prices_id_idx";
  DROP INDEX "payload_locked_documents_rels_plan_seats_id_idx";
  ALTER TABLE "plans_locales" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "_plans_v_locales" ALTER COLUMN "version_description" SET NOT NULL;
  ALTER TABLE "plans" ADD COLUMN "price" numeric NOT NULL;
  ALTER TABLE "plans" ADD COLUMN "period" "enum_plans_period" DEFAULT 'month' NOT NULL;
  ALTER TABLE "plans" ADD COLUMN "active" boolean DEFAULT true;
  ALTER TABLE "plans" ADD COLUMN "coming_later" boolean DEFAULT false;
  ALTER TABLE "plans" ADD COLUMN "order" numeric DEFAULT 0;
  ALTER TABLE "_plans_v" ADD COLUMN "version_price" numeric NOT NULL;
  ALTER TABLE "_plans_v" ADD COLUMN "version_period" "enum__plans_v_version_period" DEFAULT 'month' NOT NULL;
  ALTER TABLE "_plans_v" ADD COLUMN "version_active" boolean DEFAULT true;
  ALTER TABLE "_plans_v" ADD COLUMN "version_coming_later" boolean DEFAULT false;
  ALTER TABLE "_plans_v" ADD COLUMN "version_order" numeric DEFAULT 0;
  ALTER TABLE "service_price_groups" ADD COLUMN "order" numeric DEFAULT 0;
  ALTER TABLE "_service_price_groups_v" ADD COLUMN "version_order" numeric DEFAULT 0;
  ALTER TABLE "service_prices" ADD COLUMN "order" numeric DEFAULT 0;
  ALTER TABLE "service_prices" ADD COLUMN "client_price" varchar;
  ALTER TABLE "service_prices" ADD COLUMN "regular_price" varchar;
  ALTER TABLE "_service_prices_v" ADD COLUMN "version_order" numeric DEFAULT 0;
  ALTER TABLE "_service_prices_v" ADD COLUMN "version_client_price" varchar;
  ALTER TABLE "_service_prices_v" ADD COLUMN "version_regular_price" varchar;
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "extras_heading" varchar;
  ALTER TABLE "pages_blocks_price_list" ADD COLUMN "extras_note" varchar;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "extras_heading" varchar;
  ALTER TABLE "_pages_v_blocks_price_list" ADD COLUMN "extras_note" varchar;
  ALTER TABLE "courses" ADD COLUMN "price_net" numeric;
  ALTER TABLE "_courses_v" ADD COLUMN "version_price_net" numeric;
  ALTER TABLE "pages_blocks_price_list_plans_features" ADD CONSTRAINT "pages_blocks_price_list_plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_plans" ADD CONSTRAINT "pages_blocks_price_list_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_extras_items_availability" ADD CONSTRAINT "pages_blocks_price_list_extras_items_availability_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list_extras_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_price_list_extras_items" ADD CONSTRAINT "pages_blocks_price_list_extras_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_plans_features" ADD CONSTRAINT "_pages_v_blocks_price_list_plans_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_plans" ADD CONSTRAINT "_pages_v_blocks_price_list_plans_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items_availability" ADD CONSTRAINT "_pages_v_blocks_price_list_extras_items_availabilit_4d53e0bb_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list_extras_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_price_list_extras_items" ADD CONSTRAINT "_pages_v_blocks_price_list_extras_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_price_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "document_settings_rels" ADD CONSTRAINT "document_settings_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."document_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "document_settings_rels" ADD CONSTRAINT "document_settings_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_document_settings_v_rels" ADD CONSTRAINT "_document_settings_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_document_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_document_settings_v_rels" ADD CONSTRAINT "_document_settings_v_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_price_list_plans_features_order_idx" ON "pages_blocks_price_list_plans_features" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_plans_features_parent_id_idx" ON "pages_blocks_price_list_plans_features" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_plans_features_locale_idx" ON "pages_blocks_price_list_plans_features" USING btree ("_locale");
  CREATE INDEX "pages_blocks_price_list_plans_order_idx" ON "pages_blocks_price_list_plans" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_plans_parent_id_idx" ON "pages_blocks_price_list_plans" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_plans_locale_idx" ON "pages_blocks_price_list_plans" USING btree ("_locale");
  CREATE INDEX "pages_blocks_price_list_extras_items_availability_order_idx" ON "pages_blocks_price_list_extras_items_availability" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_extras_items_availability_parent_id_idx" ON "pages_blocks_price_list_extras_items_availability" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_extras_items_availability_locale_idx" ON "pages_blocks_price_list_extras_items_availability" USING btree ("_locale");
  CREATE INDEX "pages_blocks_price_list_extras_items_order_idx" ON "pages_blocks_price_list_extras_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_price_list_extras_items_parent_id_idx" ON "pages_blocks_price_list_extras_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_price_list_extras_items_locale_idx" ON "pages_blocks_price_list_extras_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_price_list_plans_features_order_idx" ON "_pages_v_blocks_price_list_plans_features" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_plans_features_parent_id_idx" ON "_pages_v_blocks_price_list_plans_features" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_plans_features_locale_idx" ON "_pages_v_blocks_price_list_plans_features" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_price_list_plans_order_idx" ON "_pages_v_blocks_price_list_plans" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_plans_parent_id_idx" ON "_pages_v_blocks_price_list_plans" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_plans_locale_idx" ON "_pages_v_blocks_price_list_plans" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_availability_order_idx" ON "_pages_v_blocks_price_list_extras_items_availability" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_availabili_c9f4b21f_idx" ON "_pages_v_blocks_price_list_extras_items_availability" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_availability_locale_idx" ON "_pages_v_blocks_price_list_extras_items_availability" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_order_idx" ON "_pages_v_blocks_price_list_extras_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_parent_id_idx" ON "_pages_v_blocks_price_list_extras_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_price_list_extras_items_locale_idx" ON "_pages_v_blocks_price_list_extras_items" USING btree ("_locale");
  CREATE INDEX "document_settings_rels_order_idx" ON "document_settings_rels" USING btree ("order");
  CREATE INDEX "document_settings_rels_parent_idx" ON "document_settings_rels" USING btree ("parent_id");
  CREATE INDEX "document_settings_rels_path_idx" ON "document_settings_rels" USING btree ("path");
  CREATE INDEX "document_settings_rels_plans_id_idx" ON "document_settings_rels" USING btree ("plans_id");
  CREATE INDEX "_document_settings_v_rels_order_idx" ON "_document_settings_v_rels" USING btree ("order");
  CREATE INDEX "_document_settings_v_rels_parent_idx" ON "_document_settings_v_rels" USING btree ("parent_id");
  CREATE INDEX "_document_settings_v_rels_path_idx" ON "_document_settings_v_rels" USING btree ("path");
  CREATE INDEX "_document_settings_v_rels_plans_id_idx" ON "_document_settings_v_rels" USING btree ("plans_id");
  ALTER TABLE "plans" DROP COLUMN "_order";
  ALTER TABLE "plans" DROP COLUMN "product_id";
  ALTER TABLE "plans" DROP COLUMN "state";
  ALTER TABLE "plans" DROP COLUMN "places";
  ALTER TABLE "plans" DROP COLUMN "cta_href";
  ALTER TABLE "plans_locales" DROP COLUMN "badge";
  ALTER TABLE "plans_locales" DROP COLUMN "cta_label";
  ALTER TABLE "_plans_v" DROP COLUMN "version__order";
  ALTER TABLE "_plans_v" DROP COLUMN "version_product_id";
  ALTER TABLE "_plans_v" DROP COLUMN "version_state";
  ALTER TABLE "_plans_v" DROP COLUMN "version_places";
  ALTER TABLE "_plans_v" DROP COLUMN "version_cta_href";
  ALTER TABLE "_plans_v_locales" DROP COLUMN "version_badge";
  ALTER TABLE "_plans_v_locales" DROP COLUMN "version_cta_label";
  ALTER TABLE "service_price_groups" DROP COLUMN "_order";
  ALTER TABLE "service_price_groups_locales" DROP COLUMN "note";
  ALTER TABLE "_service_price_groups_v" DROP COLUMN "version__order";
  ALTER TABLE "_service_price_groups_v_locales" DROP COLUMN "version_note";
  ALTER TABLE "service_prices" DROP COLUMN "_order";
  ALTER TABLE "service_prices_locales" DROP COLUMN "slug";
  ALTER TABLE "_service_prices_v" DROP COLUMN "version__order";
  ALTER TABLE "_service_prices_v_locales" DROP COLUMN "version_slug";
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "product_id";
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "details_heading";
  ALTER TABLE "pages_blocks_price_list" DROP COLUMN "details_note";
  ALTER TABLE "pages_blocks_service_prices" DROP COLUMN "included_title";
  ALTER TABLE "pages_blocks_service_prices" DROP COLUMN "included_lead";
  ALTER TABLE "pages_blocks_service_prices" DROP COLUMN "included_after";
  ALTER TABLE "pages_blocks_service_prices" DROP COLUMN "rules_title";
  ALTER TABLE "pages_blocks_service_prices" DROP COLUMN "pdf";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "product_id";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "details_heading";
  ALTER TABLE "_pages_v_blocks_price_list" DROP COLUMN "details_note";
  ALTER TABLE "_pages_v_blocks_service_prices" DROP COLUMN "included_title";
  ALTER TABLE "_pages_v_blocks_service_prices" DROP COLUMN "included_lead";
  ALTER TABLE "_pages_v_blocks_service_prices" DROP COLUMN "included_after";
  ALTER TABLE "_pages_v_blocks_service_prices" DROP COLUMN "rules_title";
  ALTER TABLE "_pages_v_blocks_service_prices" DROP COLUMN "pdf";
  ALTER TABLE "users" DROP COLUMN "konfirs_client";
  ALTER TABLE "users" DROP COLUMN "client_until";
  ALTER TABLE "subscriptions" DROP COLUMN "places";
  ALTER TABLE "orders" DROP COLUMN "bundle_id";
  ALTER TABLE "orders" DROP COLUMN "line_title";
  ALTER TABLE "orders" DROP COLUMN "line_unit_net";
  ALTER TABLE "orders" DROP COLUMN "line_period";
  ALTER TABLE "orders" DROP COLUMN "line_places";
  ALTER TABLE "orders" DROP COLUMN "line_client_price";
  ALTER TABLE "orders" DROP COLUMN "line_trial_price";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "products_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "modules_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "bundles_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "limits_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "add_ons_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "prices_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "plan_seats_id";
  DROP TYPE "public"."enum_products_state";
  DROP TYPE "public"."enum__products_v_version_state";
  DROP TYPE "public"."enum_plans_opens";
  DROP TYPE "public"."enum_plans_state";
  DROP TYPE "public"."enum__plans_v_version_opens";
  DROP TYPE "public"."enum__plans_v_version_state";
  DROP TYPE "public"."enum_modules_in_plans_state";
  DROP TYPE "public"."enum_modules_state";
  DROP TYPE "public"."enum__modules_v_version_in_plans_state";
  DROP TYPE "public"."enum__modules_v_version_state";
  DROP TYPE "public"."enum_bundles_state";
  DROP TYPE "public"."enum__bundles_v_version_state";
  DROP TYPE "public"."enum_limits_state";
  DROP TYPE "public"."enum__limits_v_version_state";
  DROP TYPE "public"."enum_add_ons_state";
  DROP TYPE "public"."enum__add_ons_v_version_state";
  DROP TYPE "public"."enum_prices_kind";
  DROP TYPE "public"."enum_prices_period";
  DROP TYPE "public"."enum_prices_client_kind";
  DROP TYPE "public"."enum_prices_basis";
  DROP TYPE "public"."enum__prices_v_version_kind";
  DROP TYPE "public"."enum__prices_v_version_period";
  DROP TYPE "public"."enum__prices_v_version_client_kind";
  DROP TYPE "public"."enum__prices_v_version_basis";
  DROP TYPE "public"."enum_plan_seats_status";
  DROP TYPE "public"."enum_orders_line_period";`)
}
