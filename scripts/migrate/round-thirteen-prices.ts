import type { Payload } from 'payload';
import { sql } from '@payloadcms/db-postgres';
import { generateNKeysBetween } from 'payload/shared';
import { readCell } from '../../src/lib/prices/cells';
import { slugify } from '../../src/lib/slug';
import { seedCatalogue, SERVICE_LIST_TEXT, setPrices, withPrices } from '../seed/catalogue';

/**
 * The move to one catalogue, on a database that already has prices.
 *
 * They stood in four places: on a plan, on a training, typed as text on a
 * service, and in the section of a page. The columns go away, so what is in
 * them is read here first and written as prices once the new shape stands.
 */
type Row = Record<string, unknown>;
interface Db {
  execute: (query: ReturnType<typeof sql>) => Promise<{ rows: Row[] }>;
}

export interface OldPrices {
  plans: Row[];
  courses: Row[];
  services: Row[];
  /** What stood in the section of a page, for a plan of the same name. */
  packages: Row[];
  details: Row[];
}

export async function readOldPrices(db: unknown): Promise<OldPrices> {
  const execute = (query: ReturnType<typeof sql>) => (db as Db).execute(query);
  const rows = async (query: ReturnType<typeof sql>) => (await execute(query)).rows;

  // The placeholders of the seed. What Veljko typed himself stays.
  await execute(sql`delete from "service_prices" where id in (
    select _parent_id from "service_prices_locales" where name like '[PLACEHOLDER]%')`);
  // Their history first: a version may not be left without its group.
  await execute(sql`delete from "_service_prices_v" where parent_id is null`);
  await execute(sql`delete from "service_price_groups" where id not in (
    select group_id from "service_prices" union select version_group_id from "_service_prices_v")`);
  await execute(sql`delete from "_service_price_groups_v" where parent_id is null`);
  // The three plans of the seed that nobody ever bought.
  await execute(sql`delete from "plans" where price = 0
    and id not in (select plan_id from "orders" where plan_id is not null)
    and id not in (select plan_id from "subscriptions" where plan_id is not null)`);
  await execute(sql`delete from "_plans_v" where parent_id is null`);

  return {
    plans: await rows(sql`select id, price, period from "plans" order by "order", id`),
    courses: await rows(
      sql`select id, price_net from "courses" where pricing = 'paid' and price_net is not null`,
    ),
    services: await rows(
      sql`select id, client_price, regular_price from "service_prices" order by "order", id`,
    ),
    packages: await rows(
      sql`select distinct on (lower(name)) lower(name) as slug, price
          from "pages_blocks_price_list_plans" where _locale = 'sr' and price <> ''`,
    ),
    details: await rows(
      sql`select id, _parent_id, _locale::text as locale, extras_heading, extras_note
          from "pages_blocks_price_list"`,
    ),
  };
}

/** Straight after the shape: what the new columns may not be without. */
export async function fillNewColumns(db: unknown, old: OldPrices): Promise<void> {
  const run = (query: ReturnType<typeof sql>) => (db as Db).execute(query);

  if (old.plans.length) {
    const { rows } = await run(
      sql`insert into "products" ("slug", "state", "_order") values ('baza-znanja', 'shown', 'a0') returning id`,
    );
    const at = rows[0]!.id as number;
    await run(sql`insert into "products_locales" ("name", "description", "_locale", "_parent_id")
      values ('Baza znanja', 'Mišljenja, rešenja i praksa, sa objašnjenjem šta svaki od njih menja.', 'sr', ${at})`);
    // Bought under the old names: they stay for the orders and are not sold.
    await run(sql`update "plans" set product_id = ${at}, state = 'hidden'`);
    await run(sql`update "_plans_v" set version_product_id = ${at}, version_state = 'hidden'`);
    await run(sql`insert into "plans_opens" ("order", "parent_id", "value")
      select n, p.id, v::"enum_plans_opens" from "plans" p,
      (values (1, 'knowledge'), (2, 'documents')) as o(n, v)`);
  }
  const names = await run(sql`select id, name from "service_prices_locales"`);
  for (const row of names.rows) {
    await run(
      sql`update "service_prices_locales" set slug = ${slugify(String(row.name))} where id = ${row.id}`,
    );
  }
  const versions = await run(sql`select id, version_name from "_service_prices_v_locales"`);
  for (const row of versions.rows) {
    await run(
      sql`update "_service_prices_v_locales" set version_slug = ${slugify(String(row.version_name))} where id = ${row.id}`,
    );
  }
  await run(sql`alter table "plans" alter column "product_id" set not null`);
  await run(sql`alter table "_plans_v" alter column "version_product_id" set not null`);
  await run(sql`alter table "service_prices_locales" alter column "slug" set not null`);
  await run(sql`alter table "_service_prices_v_locales" alter column "version_slug" set not null`);

  const inOrder = async (
    table: 'plans' | 'service_prices' | 'service_price_groups',
    ids: unknown[],
  ) => {
    const keys = generateNKeysBetween(null, null, ids.length);
    for (const [place, id] of ids.entries()) {
      await run(
        sql`update ${sql.identifier(table)} set "_order" = ${keys[place]} where id = ${id}`,
      );
    }
  };
  await inOrder(
    'plans',
    old.plans.map((one) => one.id),
  );
  await inOrder(
    'service_prices',
    old.services.map((one) => one.id),
  );
  const groups = await run(sql`select id from "service_price_groups" order by id`);
  await inOrder(
    'service_price_groups',
    groups.rows.map((one) => one.id),
  );

  // What an order says it bought no longer comes from the plan of today.
  await run(sql`update "orders" o set line_title = l.title, line_period = 'once'
    from "courses_locales" l where l._parent_id = o.course_id and l._locale = 'sr'`);
  await run(sql`update "orders" o set line_title = l.name, line_places = 1
    from "plans_locales" l where l._parent_id = o.plan_id and l._locale = 'sr'`);
  for (const plan of old.plans) {
    await run(sql`update "orders" set line_period = ${plan.period}::text::"enum_orders_line_period"
      where plan_id = ${plan.id}`);
  }
  // From what was charged, not from the price of today. The amount is with VAT.
  await run(sql`update "orders" set line_unit_net = round(amount
      / (case when (select vat_registered from "billing" limit 1) then 1.2 else 1 end)
      / greatest(coalesce(case when plan_id is null then seats end, 1), 1), 2)
    where line_title is not null`);
}

const how = { depth: 0, overrideAccess: true, context: { skipRevalidate: true } } as const;

/** At the very end, through Payload: the prices, the catalogue and the pages. */
export async function moveToCatalogue(payload: Payload, old: OldPrices): Promise<void> {
  const { totalDocs } = await payload.count({ collection: 'pages', overrideAccess: true });
  // An empty database: the seed that follows brings all of this itself.
  if (!totalDocs) return;

  for (const plan of old.plans) {
    await setPrices(payload, 'plans', plan.id as number, [
      { kind: 'amount', amount: Number(plan.price), period: plan.period },
    ]);
  }
  for (const course of old.courses) {
    await setPrices(payload, 'courses', course.id as number, [
      { kind: 'amount', amount: Number(course.price_net), period: 'once' },
    ]);
  }
  for (const one of old.services) {
    const said = readCell(String(one.regular_price ?? ''));
    const client = readCell(String(one.client_price ?? ''), true);
    if (!said || !client) {
      console.warn(
        `  cenu usluge ${String(one.id)} upišite ponovo: „${String(one.regular_price)}”, „${String(one.client_price)}”`,
      );
    }
    await setPrices(payload, 'servicePrices', one.id as number, [
      {
        kind: said?.kind ?? 'amount',
        amount: said?.amount ?? null,
        clientKind: client?.kind ?? 'same',
        clientAmount: client?.amount ?? null,
        clientPercent: client?.percent ?? null,
      },
    ]);
  }

  await seedCatalogue(payload);

  for (const one of old.packages) {
    const said = readCell(String(one.price));
    if (said?.amount === null || said?.amount === undefined) continue;
    const { docs } = await payload.find({
      collection: 'plans',
      where: { slug: { equals: one.slug } },
      limit: 1,
      ...how,
    });
    if (docs[0]) {
      await setPrices(payload, 'plans', docs[0].id, [{ ...said, period: 'month' }]);
    }
  }

  // It has a price now, so it does not say "Besplatan" beside it.
  await payload.update({
    collection: 'programs',
    where: { and: [{ slug: { equals: 'kpdv' } }, { licenceKind: { equals: 'free' } }] },
    data: { licenceKind: 'commercial' },
    ...how,
  });

  await pricesOnPages(payload, old);
  console.log('  cene: jedan katalog, ekran „Cene”');
}

async function pricesOnPages(payload: Payload, old: OldPrices): Promise<void> {
  const products = Object.fromEntries(
    (await payload.find({ collection: 'products', pagination: false, ...how })).docs.map((one) => [
      one.slug,
      one.id,
    ]),
  );
  const { docs } = await payload.find({
    collection: 'pages',
    locale: 'sr',
    draft: true,
    pagination: false,
    ...how,
  });
  for (const page of docs as unknown as Row[]) {
    const blocks = (page.blocks ?? []) as (Row & { blockType: string })[];
    let changed = false;
    const next = blocks.map((block) => {
      if (block.blockType === 'priceList' && !block.product && page.site === 'liro') {
        changed = true;
        const was = old.details.find((one) => one._parent_id === page.id && one.locale === 'sr');
        return {
          ...block,
          product: products['liro-business-apps'],
          detailsHeading: was?.extras_heading ?? null,
          detailsNote: was?.extras_note ?? null,
        };
      }
      const rules = block.rules as { items?: unknown[] } | undefined;
      if (block.blockType === 'servicePrices' && !rules?.items?.length) {
        changed = true;
        return { ...block, ...SERVICE_LIST_TEXT };
      }
      return block;
    });
    const added = withPrices(String(page.site), String(page.slug), next, products);
    if (!changed && !added) continue;
    await payload.update({
      collection: 'pages',
      id: page.id as number,
      locale: 'sr',
      draft: page._status !== 'published',
      data: { blocks: added ?? next, _status: page._status } as never,
      ...how,
    });
  }
  await englishBlocks(payload, old, products['liro-business-apps'] as number);
}

/**
 * The sections of an English page are rows of their own, and a list of
 * prices is not saved without its product in either language.
 */
async function englishBlocks(payload: Payload, old: OldPrices, product: number): Promise<void> {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { site: { equals: 'liro' } },
    locale: 'en',
    fallbackLocale: false,
    draft: true,
    pagination: false,
    ...how,
  });
  for (const page of docs as unknown as Row[]) {
    const blocks = (page.blocks ?? []) as (Row & { blockType: string })[];
    if (!blocks.some((one) => one.blockType === 'priceList' && !one.product)) continue;
    const was = old.details.find((one) => one._parent_id === page.id && one.locale === 'en');
    await payload.update({
      collection: 'pages',
      id: page.id as number,
      locale: 'en',
      draft: page._status !== 'published',
      data: {
        blocks: blocks.map((one) =>
          one.blockType === 'priceList' && !one.product
            ? {
                ...one,
                product,
                detailsHeading: was?.extras_heading ?? null,
                detailsNote: was?.extras_note ?? null,
              }
            : one,
        ),
        _status: page._status,
      } as never,
      ...how,
    });
  }
}
