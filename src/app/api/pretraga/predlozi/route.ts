import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload, type Payload } from 'payload';
import config from '@payload-config';
import { SOURCES } from '@/lib/search/documents';
import { embedTexts, embeddingsConfigured } from '@/lib/search/embed';
import { SEEDED_SYNONYMS } from '@/lib/search/meili';
import { fold, tokens } from '@/lib/search/serbian';
import { nearestPassages, vectorsReady } from '@/lib/search/vectors';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { SITE_KEYS, type SiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** Who may ask: the same roles that may read a draft. */
const STAFF = ['admin', 'editor'];

/**
 * What to put in "Pretraga i veze", suggested.
 *
 * Two things, and neither is written anywhere by itself: words a reader
 * would type for this text, and the pages nearest to it by meaning. The
 * editor reads them and decides. Suggesting is cheap to be wrong about;
 * filling a field is not, because nobody checks a field that filled itself.
 *
 * Only staff can ask, and only about a document they can read.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  const roles = (user as { roles?: string[] } | null)?.roles ?? [];
  if (!roles.some((role) => STAFF.includes(role))) {
    return NextResponse.json({ error: 'Nije dozvoljeno.' }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    collection?: unknown;
    id?: unknown;
    locale?: unknown;
  } | null;

  const collection = typeof body?.collection === 'string' ? body.collection : '';
  const id = typeof body?.id === 'string' || typeof body?.id === 'number' ? body.id : null;
  const locale = (LOCALES as readonly string[]).includes(String(body?.locale))
    ? (String(body?.locale) as Locale)
    : 'sr';
  if (!collection || id === null) {
    return NextResponse.json({ error: 'Nedostaje dokument.' }, { status: 400 });
  }

  const row = (await payload
    .findByID({
      collection: collection as never,
      id,
      locale,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!row) return NextResponse.json({ error: 'Dokument nije nađen.' }, { status: 404 });

  const source = SOURCES.find((one) => one.collection === collection);
  const title = String(row[source?.titleField ?? 'title'] ?? '');
  const text = [title, ...(source?.excerptFields ?? []).map((field) => String(row[field] ?? ''))]
    .filter(Boolean)
    .join('\n');

  return NextResponse.json({
    keywords: suggestedWords(text),
    related: await nearestPages(payload, text, row, locale),
  });
}

/**
 * The other words for what this text is about.
 *
 * Every word of the title and the summary is looked up in the synonym list
 * Veljko edits, and what comes back are the names the text does not use for
 * itself. Nothing is invented: a suggestion is only ever a word somebody
 * already wrote down as meaning the same thing.
 */
function suggestedWords(text: string): string[] {
  const said = new Set(tokens(text));
  const out = new Set<string>();

  for (const word of said) {
    for (const other of SEEDED_SYNONYMS[word] ?? []) {
      if (!said.has(fold(other))) out.add(other);
    }
  }
  return [...out].slice(0, 12);
}

/** The three nearest pages by meaning, this host first. */
async function nearestPages(
  payload: Payload,
  text: string,
  row: Record<string, unknown>,
  locale: Locale,
): Promise<{ title: string; path: string; site: string }[]> {
  if (!text.trim() || !embeddingsConfigured() || !(await vectorsReady(payload))) return [];

  const embedded = await embedTexts([text]);
  const vector = embedded?.[0];
  if (!vector) return [];

  const own = (typeof row.site === 'string' ? row.site : 'www') as SiteKey;
  const found = await nearestPassages(payload, vector, {
    sites: [...SITE_KEYS],
    locale,
    limit: 12,
  });

  const mine = found.filter((one) => one.site === own);
  const rest = found.filter((one) => one.site !== own);

  return [...mine, ...rest]
    .filter(
      (one) =>
        one.title !==
        String(
          row[SOURCES.find((s) => s.collection === row.collection)?.titleField ?? 'title'] ?? '',
        ),
    )
    .slice(0, 3)
    .map((one) => ({ title: one.title, path: one.path, site: one.site }));
}
