import type { Payload } from 'payload';
import type { Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';

/**
 * The calculators and documents a post links to, as cards at its end.
 *
 * Read out of the article's own links rather than from a field somebody has
 * to keep in step with the text. A post that sends a reader to the paušal
 * calculator already links to it; asking an editor to say so twice is asking
 * for the two to disagree.
 */

export interface Mention {
  kind: 'calculators' | 'documents';
  id: number | string;
  title: string;
  slug: string;
  answers: string | null;
  description: string | null;
}

const PREFIXES = {
  '/kalkulatori/': 'calculators',
  '/dokumenti/': 'documents',
} as const;

/** Every internal address a lexical document links to. */
export function linksIn(value: unknown, found = new Set<string>()): Set<string> {
  if (!value || typeof value !== 'object') return found;

  if (Array.isArray(value)) {
    for (const one of value) linksIn(one, found);
    return found;
  }

  const node = value as Record<string, unknown>;
  const fields = node.fields as { url?: unknown; doc?: unknown } | undefined;
  const url = typeof fields?.url === 'string' ? fields.url : null;
  if (url) found.add(url);
  // A link to another address of this site is also stored as plain text in
  // some older posts, so the body's own `url` fields are what is read.
  for (const one of Object.values(node)) linksIn(one, found);
  return found;
}

/** The slug a link points at, with the collection it belongs to. */
function targetOf(url: string): { kind: Mention['kind']; slug: string } | null {
  const path = url.replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '');
  // `/sr/kalkulatori/...` and `/en/...` are the same document in another
  // language; the prefix is taken off so a link written either way is found.
  const withoutLocale = path.replace(/^\/(sr|en)(?=\/)/, '');
  for (const [prefix, kind] of Object.entries(PREFIXES)) {
    if (!withoutLocale.startsWith(prefix)) continue;
    const slug = withoutLocale.slice(prefix.length).replace(/\/$/, '');
    if (slug && !slug.includes('/')) return { kind: kind as Mention['kind'], slug };
  }
  return null;
}

export async function mentionedIn(
  payload: Payload,
  body: unknown,
  options: { site: SiteKey; locale: Locale },
): Promise<Mention[]> {
  const targets = [...linksIn(body)]
    .map(targetOf)
    .filter((one): one is { kind: Mention['kind']; slug: string } => one !== null);
  if (targets.length === 0) return [];

  const out: Mention[] = [];
  for (const kind of ['calculators', 'documents'] as const) {
    const slugs = [...new Set(targets.filter((one) => one.kind === kind).map((one) => one.slug))];
    if (slugs.length === 0) continue;

    const found = await payload
      .find({
        collection: kind,
        where: { and: [{ site: { equals: options.site } }, { slug: { in: slugs } }] },
        locale: options.locale,
        limit: slugs.length,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null);

    for (const row of (found?.docs ?? []) as unknown as Record<string, unknown>[]) {
      out.push({
        kind,
        id: row.id as number | string,
        title: String(row.title ?? row.name ?? ''),
        slug: String(row.slug ?? ''),
        answers: typeof row.answers === 'string' ? row.answers : null,
        description: typeof row.description === 'string' ? row.description : null,
      });
    }
  }
  return out;
}
