import type { Payload } from 'payload';
import { isUnread } from '../../src/lib/blocks/placeholders';
import { LOCKED_MESSAGE } from '../../src/lib/documents/limit';
import { DEFAULT_LOCALE } from '../../src/lib/i18n/locales';
import { LJILJANA } from '../../src/lib/people';
import { ABOUT_HISTORY } from '../seed/pages/www';
import { SEVERANCE_VIEWS } from '../seed/severance-views';
import { seedGuidedForms } from '../seed/guided-forms';
import { seedPage } from '../seed/pages';
import { COOPERATION_PAGE, HANDOVER_FORM } from '../seed/pages/partners';
import { seedLegal } from '../seed/legal';
import { seedReminders, seedWithdrawal } from '../seed/withdrawal';
import { fillPeople } from '../seed/people';

type Row = Record<string, unknown>;

/**
 * What Veljko filled in in round thirteen, on a site that already runs: the
 * team, the history, the company's activity, how invoices are paid, and the
 * three documents a month. Each is written only where the old text still
 * stands; what somebody typed in the admin stays.
 */
export async function roundThirteenFacts(payload: Payload): Promise<void> {
  await fillPeople(payload);
  await aboutPage(payload);
  await generalRules(payload);
  await settings(payload);
  await programs(payload);
  await openSource(payload);
  await severance(payload);
  await partners(payload);
  await withdrawal(payload);
}

/**
 * The right to withdraw: the texts, how long a recording of an exam stays,
 * and the link in the Akademija's footer.
 */
async function withdrawal(payload: Payload): Promise<void> {
  await seedWithdrawal(payload);
  await seedLegal(payload);
  await cookies(payload);
  await seedReminders(payload);

  const academy = (await payload.findGlobal({
    slug: 'academy',
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;
  const days = Number(academy.retentionDays ?? 0);
  if (!days || days > 45) {
    await payload.updateGlobal({
      slug: 'academy',
      data: { retentionDays: 45 },
      overrideAccess: true,
    });
  }

  for (const locale of ['sr', 'en'] as const) {
    const chrome = (await payload.findGlobal({
      slug: 'siteSettings',
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    })) as unknown as { sites?: Row[] };
    const site = chrome.sites?.find((one) => one.site === 'akademija');
    const column = (site?.footerColumns as { links?: Row[] | null }[] | null | undefined)?.[0];
    if (!column?.links || column.links.length > 11) continue;
    const there = column.links.find((link) => link.href === '/odustanak');
    const label = locale === 'sr' ? 'Odustanak od kupovine' : 'Withdrawing from a purchase';
    if (there?.label) continue;
    if (there) there.label = label;
    else column.links.push({ label, href: '/odustanak' });
    await payload.updateGlobal({
      slug: 'siteSettings',
      locale,
      data: { sites: chrome.sites } as never,
      overrideAccess: true,
    });
  }
}

export async function pageBlocks(payload: Payload, slug: string, locale: 'sr' | 'en') {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: 'www' } }, { slug: { equals: slug } }] },
    locale: DEFAULT_LOCALE,
    draft: true,
    depth: 0,
    limit: 1,
    overrideAccess: true,
  });
  if (!docs[0]) return null;
  const page = (await payload.findByID({
    collection: 'pages',
    id: docs[0].id,
    locale,
    fallbackLocale: false,
    draft: true,
    depth: 0,
    overrideAccess: true,
  })) as unknown as { blocks?: Row[] | null; _status?: string };
  return { id: docs[0].id, blocks: page.blocks ?? [], draft: page._status === 'draft' };
}

export async function save(
  payload: Payload,
  page: { id: number | string; blocks: Row[]; draft: boolean },
  locale: 'sr' | 'en',
) {
  await payload.update({
    collection: 'pages',
    id: page.id,
    locale,
    draft: page.draft,
    data: { blocks: page.blocks } as never,
    overrideAccess: true,
  });
}

const unread = (value: unknown): boolean =>
  typeof value !== 'string' || !value.trim() || isUnread(value);

async function aboutPage(payload: Payload): Promise<void> {
  for (const locale of ['sr', 'en'] as const) {
    const page = await pageBlocks(payload, 'o-nama', locale);
    if (!page?.blocks.length) continue;
    const said: string[] = [];

    const history = page.blocks.find((one) => one.blockType === 'historyLine');
    const written = ABOUT_HISTORY[locale] as unknown as { entries: Row[] };
    for (const entry of (history?.entries as Row[] | undefined) ?? []) {
      const ours = written.entries.find((one) => one.asset === entry.asset);
      if (!ours || !unread(entry.when) || !unread(entry.title)) continue;
      Object.assign(entry, { when: ours.when, title: ours.title, text: ours.text });
      said.push(String(ours.title));
    }

    const team = page.blocks.find((one) => one.blockType === 'teamSection');
    for (const person of (team?.people as Row[] | undefined) ?? []) {
      // The text is on the person now, one for every place it is read.
      if (person.bio && unread(person.bio)) {
        person.bio = null;
        said.push(`tekst o osobi, ${String(person.name)}`);
      }
      if (
        person.name === LJILJANA.name &&
        /ovlašćen|licensed|certified/i.test(String(person.role))
      ) {
        person.role = locale === 'sr' ? 'glavni računovođa' : 'head accountant';
        said.push(`zvanje, ${LJILJANA.name}`);
      }
    }
    if (!said.length) continue;
    await save(payload, page, locale);
    console.log(`  O nama [${locale}]: ${said.join('; ')}`);
  }
}

/** Invoices in one sentence, and no section with a limit of liability. */
async function generalRules(payload: Payload): Promise<void> {
  const page = await pageBlocks(payload, 'pravno/opsta-pravila-poslovanja', 'sr');
  if (!page?.blocks.length) return;
  let changed = false;
  for (const block of page.blocks) {
    const content = block.content as { root?: { children?: Row[] } } | undefined;
    const nodes = content?.root?.children;
    if (!nodes) continue;
    const words = (node: Row): string =>
      typeof node.text === 'string'
        ? node.text
        : ((node.children as Row[] | undefined) ?? []).map(words).join('');
    const kept: Row[] = [];
    let section = '';
    for (const node of nodes) {
      if (node.type === 'heading') section = words(node).trim();
      if (section === 'Odgovornost') {
        changed = true;
        continue;
      }
      if (section === 'Naplata' && node.type === 'paragraph' && isUnread(words(node))) {
        const [first] = node.children as Row[];
        if (first) {
          first.text = 'Račun izdajemo poslednjeg dana u mesecu, a plaća se u roku od 10 dana.';
          node.children = [first];
          changed = true;
        }
      }
      kept.push(node);
    }
    content.root!.children = kept;
  }
  if (!changed) return;
  await save(payload, page, 'sr');
  console.log('  Opšta pravila: rok za račun, i bez dela o odgovornosti');
}

const ACTIVITY = {
  sr: 'Računovodstvene, knjigovodstvene i revizorske delatnosti; poresko savetovanje',
  en: 'Accounting, bookkeeping and auditing activities; tax consultancy',
};

/** The name of the activity, in both languages; the seed writes the code. */
export async function activity(payload: Payload): Promise<void> {
  for (const locale of ['sr', 'en'] as const) {
    const billing = await payload.findGlobal({
      slug: 'billing',
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    });
    if (unread(billing.activityName)) {
      await payload.updateGlobal({
        slug: 'billing',
        locale,
        data: {
          activityName: ACTIVITY[locale],
          ...(unread(billing.activityCode) ? { activityCode: '6920' } : {}),
        },
        overrideAccess: true,
      });
    }
  }
}

async function settings(payload: Payload): Promise<void> {
  await activity(payload);
  const documents = await payload.findGlobal({
    slug: 'documentSettings',
    locale: 'sr',
    depth: 0,
    overrideAccess: true,
  });
  const data: Row = {};
  if (documents.freeWithoutAccount === 1 && !documents.freeWithAccount) data.freeWithoutAccount = 3;
  if (documents.lockedMessage === 'Za sledeće dokumente potrebna je pretplata.') {
    data.lockedMessage = LOCKED_MESSAGE;
  }
  if (Object.keys(data).length === 0) return;
  await payload.updateGlobal({
    slug: 'documentSettings',
    locale: 'sr',
    data: data as never,
    overrideAccess: true,
  });
  console.log('  Dokumenti: tri besplatna u 30 dana');
}

async function severance(payload: Payload): Promise<void> {
  const row = await payload.findGlobal({
    slug: 'statutoryFigures',
    locale: 'sr',
    depth: 0,
    overrideAccess: true,
  });
  if (row.severanceViews?.sources?.length) return;
  await payload.updateGlobal({
    slug: 'statutoryFigures',
    locale: 'sr',
    data: { severanceViews: SEVERANCE_VIEWS } as never,
    overrideAccess: true,
  });
  console.log('  Otpremnina: dva stava o osnovici, sa izvorima za proveru');
}

/** Konfirs has programs of its own. The old address leads to them. */
async function openSource(payload: Payload): Promise<void> {
  const { docs } = await payload.delete({
    collection: 'pages',
    where: { slug: { equals: 'open-source' } },
    locale: DEFAULT_LOCALE,
    overrideAccess: true,
  });
  await payload.delete({
    collection: 'searchSynonyms',
    where: { term: { in: ['open source', 'otvoreni kod'] } },
    overrideAccess: true,
  });
  if (docs.length) console.log('  obrisana strana /open-source, stara adresa vodi na /programi');
}

async function programs(payload: Payload): Promise<void> {
  const lines = { kpdv: 'Radi na Windowsu.', 'liro-bridge': 'Radi na Windowsu, macOS-u i Linuxu.' };
  for (const [slug, requirements] of Object.entries(lines)) {
    const { docs } = await payload.find({
      collection: 'programs',
      where: { slug: { equals: slug } },
      locale: 'sr',
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    if (!docs[0] || !unread(docs[0].requirements)) continue;
    await payload.update({
      collection: 'programs',
      id: docs[0].id,
      locale: 'sr',
      data: { requirements } as never,
      overrideAccess: true,
    });
    console.log(`  ${docs[0].name}: ${requirements}`);
  }
}

/** The forms filled in step by step, the page /saradnja, and where each stands. */
async function partners(payload: Payload): Promise<void> {
  await seedGuidedForms(payload);
  await seedPage(payload, COOPERATION_PAGE);

  const page = await pageBlocks(payload, 'predaja-kancelarije', 'sr');
  if (page?.blocks.length && !page.blocks.some((one) => one.blockType === 'form')) {
    const { blocks } = page;
    const hero = blocks.find((one) => one.blockType === 'heroBand');
    if ((hero?.primaryCta as Row | undefined)?.href === '/kontakt') {
      hero!.primaryCta = { label: 'Popunite upitnik o kancelariji', href: '#upit' };
    }
    // The panel that sent people to /kontakt gives its place to the form.
    const last = blocks.at(-1);
    if (last?.blockType === 'ctaPanel') blocks.pop();
    await save(payload, { ...page, blocks: [...blocks, HANDOVER_FORM as Row] }, 'sr');
    console.log('  Predaja kancelarije: upitnik na strani');
  }

  // The shape is the same in both languages, so the place comes from Serbian
  // and the English words are written on it after.
  const read = async (locale: 'sr' | 'en') =>
    (
      (await payload.findGlobal({
        slug: 'siteSettings',
        locale,
        fallbackLocale: false,
        depth: 0,
        overrideAccess: true,
      })) as unknown as { sites?: (Row & { footerColumns?: { links?: Row[] | null }[] | null })[] }
    ).sites ?? [];
  const write = (locale: 'sr' | 'en', sites: unknown) =>
    payload.updateGlobal({
      slug: 'siteSettings',
      locale,
      data: { sites } as never,
      overrideAccess: true,
    });
  const linksOf = (sites: Awaited<ReturnType<typeof read>>) =>
    sites
      .flatMap((site) => site.footerColumns ?? [])
      .flatMap((column) => (column.links ? [column.links] : []));

  for (const locale of ['sr', 'en'] as const) {
    const sites = await read(locale);
    const links = linksOf(sites).find((some) =>
      some.some((link) => link.href === '/predaja-kancelarije'),
    );
    if (!links) continue;
    const there = links.find((link) => link.href === '/saradnja');
    if (there?.label) continue;
    const label = locale === 'sr' ? 'Saradnja' : 'Working together';
    if (there) there.label = label;
    else {
      const at = links.findIndex((link) => link.href === '/predaja-kancelarije');
      links.splice(at + 1, 0, { label, href: '/saradnja' });
    }
    await write(locale, sites);
  }
}

/** The page about cookies named two of them, and the code sets more. */
async function cookies(payload: Payload): Promise<void> {
  const page = await pageBlocks(payload, 'pravno/kolacici', 'sr');
  if (!page) return;
  const was = JSON.stringify(page.blocks);
  const now = was.replace(
    'i kolačić prijave, ako imate nalog. Oba su neophodna da bi sajt radio kako ste ga podesili.',
    'kolačiće prijave ako imate nalog i kolačić koji broji besplatno napravljene dokumente. Svi su naši i bez njih sajt ne bi radio kako ste ga podesili.',
  );
  if (now !== was) await save(payload, { ...page, blocks: JSON.parse(now) as Row[] }, 'sr');
}
