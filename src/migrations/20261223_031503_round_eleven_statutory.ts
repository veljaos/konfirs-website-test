import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_calculators_kind" ADD VALUE 'zatezna-kamata';
  ALTER TYPE "public"."enum_calculators_kind" ADD VALUE 'otpremnina';
  ALTER TYPE "public"."enum__calculators_v_version_kind" ADD VALUE 'zatezna-kamata';
  ALTER TYPE "public"."enum__calculators_v_version_kind" ADD VALUE 'otpremnina';
  CREATE TABLE "statutory_figures_reference_rates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"from" timestamp(3) with time zone NOT NULL,
  	"rate" numeric NOT NULL
  );
  
  CREATE TABLE "statutory_figures_meetings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" timestamp(3) with time zone NOT NULL,
  	"checked" boolean DEFAULT false
  );
  
  CREATE TABLE "statutory_figures_average_wages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"month" timestamp(3) with time zone NOT NULL,
  	"gross" numeric NOT NULL,
  	"net" numeric NOT NULL,
  	"source" varchar NOT NULL
  );
  
  CREATE TABLE "statutory_figures" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"interest_confirmed" boolean DEFAULT false,
  	"margin_debt" numeric DEFAULT 8 NOT NULL,
  	"margin_public" numeric DEFAULT 10 NOT NULL,
  	"severance_confirmed" boolean DEFAULT false,
  	"redundancy_divisor" numeric DEFAULT 3 NOT NULL,
  	"retirement_wages" numeric DEFAULT 2 NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_statutory_figures_v_version_reference_rates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" timestamp(3) with time zone NOT NULL,
  	"rate" numeric NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_statutory_figures_v_version_meetings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"day" timestamp(3) with time zone NOT NULL,
  	"checked" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_statutory_figures_v_version_average_wages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"month" timestamp(3) with time zone NOT NULL,
  	"gross" numeric NOT NULL,
  	"net" numeric NOT NULL,
  	"source" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_statutory_figures_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_interest_confirmed" boolean DEFAULT false,
  	"version_margin_debt" numeric DEFAULT 8 NOT NULL,
  	"version_margin_public" numeric DEFAULT 10 NOT NULL,
  	"version_severance_confirmed" boolean DEFAULT false,
  	"version_redundancy_divisor" numeric DEFAULT 3 NOT NULL,
  	"version_retirement_wages" numeric DEFAULT 2 NOT NULL,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "statutory_figures_reference_rates" ADD CONSTRAINT "statutory_figures_reference_rates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."statutory_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "statutory_figures_meetings" ADD CONSTRAINT "statutory_figures_meetings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."statutory_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "statutory_figures_average_wages" ADD CONSTRAINT "statutory_figures_average_wages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."statutory_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_statutory_figures_v_version_reference_rates" ADD CONSTRAINT "_statutory_figures_v_version_reference_rates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_statutory_figures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_statutory_figures_v_version_meetings" ADD CONSTRAINT "_statutory_figures_v_version_meetings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_statutory_figures_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_statutory_figures_v_version_average_wages" ADD CONSTRAINT "_statutory_figures_v_version_average_wages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_statutory_figures_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "statutory_figures_reference_rates_order_idx" ON "statutory_figures_reference_rates" USING btree ("_order");
  CREATE INDEX "statutory_figures_reference_rates_parent_id_idx" ON "statutory_figures_reference_rates" USING btree ("_parent_id");
  CREATE INDEX "statutory_figures_meetings_order_idx" ON "statutory_figures_meetings" USING btree ("_order");
  CREATE INDEX "statutory_figures_meetings_parent_id_idx" ON "statutory_figures_meetings" USING btree ("_parent_id");
  CREATE INDEX "statutory_figures_average_wages_order_idx" ON "statutory_figures_average_wages" USING btree ("_order");
  CREATE INDEX "statutory_figures_average_wages_parent_id_idx" ON "statutory_figures_average_wages" USING btree ("_parent_id");
  CREATE INDEX "_statutory_figures_v_version_reference_rates_order_idx" ON "_statutory_figures_v_version_reference_rates" USING btree ("_order");
  CREATE INDEX "_statutory_figures_v_version_reference_rates_parent_id_idx" ON "_statutory_figures_v_version_reference_rates" USING btree ("_parent_id");
  CREATE INDEX "_statutory_figures_v_version_meetings_order_idx" ON "_statutory_figures_v_version_meetings" USING btree ("_order");
  CREATE INDEX "_statutory_figures_v_version_meetings_parent_id_idx" ON "_statutory_figures_v_version_meetings" USING btree ("_parent_id");
  CREATE INDEX "_statutory_figures_v_version_average_wages_order_idx" ON "_statutory_figures_v_version_average_wages" USING btree ("_order");
  CREATE INDEX "_statutory_figures_v_version_average_wages_parent_id_idx" ON "_statutory_figures_v_version_average_wages" USING btree ("_parent_id");
  CREATE INDEX "_statutory_figures_v_created_at_idx" ON "_statutory_figures_v" USING btree ("created_at");
  CREATE INDEX "_statutory_figures_v_updated_at_idx" ON "_statutory_figures_v" USING btree ("updated_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "statutory_figures_reference_rates" CASCADE;
  DROP TABLE "statutory_figures_meetings" CASCADE;
  DROP TABLE "statutory_figures_average_wages" CASCADE;
  DROP TABLE "statutory_figures" CASCADE;
  DROP TABLE "_statutory_figures_v_version_reference_rates" CASCADE;
  DROP TABLE "_statutory_figures_v_version_meetings" CASCADE;
  DROP TABLE "_statutory_figures_v_version_average_wages" CASCADE;
  DROP TABLE "_statutory_figures_v" CASCADE;
  ALTER TABLE "calculators" ALTER COLUMN "kind" SET DATA TYPE text;
  DROP TYPE "public"."enum_calculators_kind";
  CREATE TYPE "public"."enum_calculators_kind" AS ENUM('neto-bruto', 'pausalni-porez', 'troskovi-prve-godine', 'pdv-prag', 'isplati-li-se', 'kursna-lista', 'test-samostalnosti');
  ALTER TABLE "calculators" ALTER COLUMN "kind" SET DATA TYPE "public"."enum_calculators_kind" USING "kind"::"public"."enum_calculators_kind";
  ALTER TABLE "_calculators_v" ALTER COLUMN "version_kind" SET DATA TYPE text;
  DROP TYPE "public"."enum__calculators_v_version_kind";
  CREATE TYPE "public"."enum__calculators_v_version_kind" AS ENUM('neto-bruto', 'pausalni-porez', 'troskovi-prve-godine', 'pdv-prag', 'isplati-li-se', 'kursna-lista', 'test-samostalnosti');
  ALTER TABLE "_calculators_v" ALTER COLUMN "version_kind" SET DATA TYPE "public"."enum__calculators_v_version_kind" USING "version_kind"::"public"."enum__calculators_v_version_kind";`)
}
