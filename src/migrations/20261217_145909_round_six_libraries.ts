import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_library_of" AS ENUM('calculators', 'documents');
  CREATE TYPE "public"."enum__pages_v_blocks_library_of" AS ENUM('calculators', 'documents');
  CREATE TABLE "pages_blocks_library" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"of" "enum_pages_blocks_library_of" DEFAULT 'calculators',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"popular_heading" varchar,
  	"search_placeholder" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_library" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"of" "enum__pages_v_blocks_library_of" DEFAULT 'calculators',
  	"eyebrow" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"popular_heading" varchar,
  	"search_placeholder" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "calculators_inputs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "calculators_inputs_locales" (
  	"text" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "document_uses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"device_key" varchar,
  	"ip_hash" varchar,
  	"user_id" integer,
  	"document_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "document_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"free_without_account" numeric DEFAULT 1 NOT NULL,
  	"free_with_account" numeric DEFAULT 0 NOT NULL,
  	"window_days" numeric DEFAULT 30 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "document_settings_locales" (
  	"locked_message" varchar DEFAULT 'Za sledeće dokumente potrebna je pretplata.' NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "document_settings_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"plans_id" integer
  );
  
  ALTER TABLE "documents" ADD COLUMN "popular" boolean DEFAULT false;
  ALTER TABLE "documents_locales" ADD COLUMN "answers" varchar;
  ALTER TABLE "calculators" ADD COLUMN "popular" boolean DEFAULT false;
  ALTER TABLE "calculators_locales" ADD COLUMN "answers" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "document_uses_id" integer;
  ALTER TABLE "pages_blocks_library" ADD CONSTRAINT "pages_blocks_library_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_library" ADD CONSTRAINT "_pages_v_blocks_library_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_inputs" ADD CONSTRAINT "calculators_inputs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "calculators_inputs_locales" ADD CONSTRAINT "calculators_inputs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."calculators_inputs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "document_uses" ADD CONSTRAINT "document_uses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "document_uses" ADD CONSTRAINT "document_uses_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "document_settings_locales" ADD CONSTRAINT "document_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."document_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "document_settings_rels" ADD CONSTRAINT "document_settings_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."document_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "document_settings_rels" ADD CONSTRAINT "document_settings_rels_plans_fk" FOREIGN KEY ("plans_id") REFERENCES "public"."plans"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_library_order_idx" ON "pages_blocks_library" USING btree ("_order");
  CREATE INDEX "pages_blocks_library_parent_id_idx" ON "pages_blocks_library" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_library_path_idx" ON "pages_blocks_library" USING btree ("_path");
  CREATE INDEX "pages_blocks_library_locale_idx" ON "pages_blocks_library" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_library_order_idx" ON "_pages_v_blocks_library" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_library_parent_id_idx" ON "_pages_v_blocks_library" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_library_path_idx" ON "_pages_v_blocks_library" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_library_locale_idx" ON "_pages_v_blocks_library" USING btree ("_locale");
  CREATE INDEX "calculators_inputs_order_idx" ON "calculators_inputs" USING btree ("_order");
  CREATE INDEX "calculators_inputs_parent_id_idx" ON "calculators_inputs" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "calculators_inputs_locales_locale_parent_id_unique" ON "calculators_inputs_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "calculators_inputs_locales_parent_id_idx" ON "calculators_inputs_locales" USING btree ("_parent_id");
  CREATE INDEX "document_uses_device_key_idx" ON "document_uses" USING btree ("device_key");
  CREATE INDEX "document_uses_ip_hash_idx" ON "document_uses" USING btree ("ip_hash");
  CREATE INDEX "document_uses_user_idx" ON "document_uses" USING btree ("user_id");
  CREATE INDEX "document_uses_document_idx" ON "document_uses" USING btree ("document_id");
  CREATE INDEX "document_uses_updated_at_idx" ON "document_uses" USING btree ("updated_at");
  CREATE INDEX "document_uses_created_at_idx" ON "document_uses" USING btree ("created_at");
  CREATE UNIQUE INDEX "document_settings_locales_locale_parent_id_unique" ON "document_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "document_settings_locales_parent_id_idx" ON "document_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "document_settings_rels_order_idx" ON "document_settings_rels" USING btree ("order");
  CREATE INDEX "document_settings_rels_parent_idx" ON "document_settings_rels" USING btree ("parent_id");
  CREATE INDEX "document_settings_rels_path_idx" ON "document_settings_rels" USING btree ("path");
  CREATE INDEX "document_settings_rels_plans_id_idx" ON "document_settings_rels" USING btree ("plans_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_document_uses_fk" FOREIGN KEY ("document_uses_id") REFERENCES "public"."document_uses"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_document_uses_id_idx" ON "payload_locked_documents_rels" USING btree ("document_uses_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_library" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_library" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculators_inputs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "calculators_inputs_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "document_uses" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "document_settings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "document_settings_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "document_settings_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_library" CASCADE;
  DROP TABLE "_pages_v_blocks_library" CASCADE;
  DROP TABLE "calculators_inputs" CASCADE;
  DROP TABLE "calculators_inputs_locales" CASCADE;
  DROP TABLE "document_uses" CASCADE;
  DROP TABLE "document_settings" CASCADE;
  DROP TABLE "document_settings_locales" CASCADE;
  DROP TABLE "document_settings_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_document_uses_fk";
  
  DROP INDEX "payload_locked_documents_rels_document_uses_id_idx";
  ALTER TABLE "documents" DROP COLUMN "popular";
  ALTER TABLE "documents_locales" DROP COLUMN "answers";
  ALTER TABLE "calculators" DROP COLUMN "popular";
  ALTER TABLE "calculators_locales" DROP COLUMN "answers";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "document_uses_id";
  DROP TYPE "public"."enum_pages_blocks_library_of";
  DROP TYPE "public"."enum__pages_v_blocks_library_of";`)
}
