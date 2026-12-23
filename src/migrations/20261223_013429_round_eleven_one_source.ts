import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A membership number is kept on the person, once, and the price block of a
 * service goes: Konfirs has no price list for bookkeeping, and the block was
 * drawn nowhere.
 *
 * A number that somebody typed on a card is carried over to the person
 * before the column goes, unless the person already has one.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    INSERT INTO "authors" ("name")
    SELECT DISTINCT trim(p."name") FROM "pages_blocks_team_section_people" p
    WHERE coalesce(trim(p."licence"), '') <> ''
      AND NOT EXISTS (SELECT 1 FROM "authors" a WHERE trim(a."name") = trim(p."name"));
    INSERT INTO "authors_licenses" ("_order", "_parent_id", "id", "name", "number")
    SELECT 1, a."id", md5('clanski-broj-' || a."id"), 'Ovlašćeni računovođa', min(trim(p."licence"))
    FROM "pages_blocks_team_section_people" p
    JOIN "authors" a ON trim(a."name") = trim(p."name")
    WHERE coalesce(trim(p."licence"), '') <> ''
      AND NOT EXISTS (SELECT 1 FROM "authors_licenses" l WHERE l."_parent_id" = a."id")
    GROUP BY a."id";`);
  await db.execute(sql`
   ALTER TABLE "services_pricing_includes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_pricing_includes_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_pricing_excludes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_pricing_excludes_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_pricing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_pricing_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_pricing_includes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_pricing_includes_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_pricing_excludes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_pricing_excludes_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_pricing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_pricing_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "services_pricing_includes" CASCADE;
  DROP TABLE "services_pricing_includes_locales" CASCADE;
  DROP TABLE "services_pricing_excludes" CASCADE;
  DROP TABLE "services_pricing_excludes_locales" CASCADE;
  DROP TABLE "services_pricing" CASCADE;
  DROP TABLE "services_pricing_locales" CASCADE;
  DROP TABLE "_services_v_version_pricing_includes" CASCADE;
  DROP TABLE "_services_v_version_pricing_includes_locales" CASCADE;
  DROP TABLE "_services_v_version_pricing_excludes" CASCADE;
  DROP TABLE "_services_v_version_pricing_excludes_locales" CASCADE;
  DROP TABLE "_services_v_version_pricing" CASCADE;
  DROP TABLE "_services_v_version_pricing_locales" CASCADE;
  ALTER TABLE "academy" ALTER COLUMN "fiscal_line" SET DEFAULT 'Fiskalni račun šaljemo na ovu imejl adresu.';
  ALTER TABLE "_academy_v" ALTER COLUMN "version_fiscal_line" SET DEFAULT 'Fiskalni račun šaljemo na ovu imejl adresu.';
  ALTER TABLE "pages_blocks_team_section_people" DROP COLUMN "licence";
  ALTER TABLE "_pages_v_blocks_team_section_people" DROP COLUMN "licence";
  ALTER TABLE "academy" DROP COLUMN "membership_number";
  ALTER TABLE "_academy_v" DROP COLUMN "version_membership_number";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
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
  
  ALTER TABLE "academy" ALTER COLUMN "fiscal_line" SET DEFAULT 'Fiskalni račun šaljemo na ovu e-adresu.';
  ALTER TABLE "_academy_v" ALTER COLUMN "version_fiscal_line" SET DEFAULT 'Fiskalni račun šaljemo na ovu e-adresu.';
  ALTER TABLE "pages_blocks_team_section_people" ADD COLUMN "licence" varchar;
  ALTER TABLE "_pages_v_blocks_team_section_people" ADD COLUMN "licence" varchar;
  ALTER TABLE "academy" ADD COLUMN "membership_number" varchar DEFAULT '008461';
  ALTER TABLE "_academy_v" ADD COLUMN "version_membership_number" varchar DEFAULT '008461';
  ALTER TABLE "services_pricing_includes" ADD CONSTRAINT "services_pricing_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_includes_locales" ADD CONSTRAINT "services_pricing_includes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing_includes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_excludes" ADD CONSTRAINT "services_pricing_excludes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_excludes_locales" ADD CONSTRAINT "services_pricing_excludes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing_excludes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing" ADD CONSTRAINT "services_pricing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_pricing_locales" ADD CONSTRAINT "services_pricing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_includes" ADD CONSTRAINT "_services_v_version_pricing_includes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_includes_locales" ADD CONSTRAINT "_services_v_version_pricing_includes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing_includes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_excludes" ADD CONSTRAINT "_services_v_version_pricing_excludes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_excludes_locales" ADD CONSTRAINT "_services_v_version_pricing_excludes_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing_excludes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing" ADD CONSTRAINT "_services_v_version_pricing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_pricing_locales" ADD CONSTRAINT "_services_v_version_pricing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_pricing"("id") ON DELETE cascade ON UPDATE no action;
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
  CREATE INDEX "_services_v_version_pricing_locales_parent_id_idx" ON "_services_v_version_pricing_locales" USING btree ("_parent_id");`)
}
