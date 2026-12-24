'use client';

import { useDocumentInfo, useFormFields, useLocale } from '@payloadcms/ui';
import { rowPaths } from '@/lib/i18n/addresses-of';
import { absoluteUrl } from '@/lib/i18n/paths';
import { isLocale } from '@/lib/i18n/locales';
import {
  DESCRIPTION_MAX,
  DESCRIPTION_MIN,
  headTitle,
  TITLE_MAX,
  withYear,
  YEAR_MARK,
  yearOf,
} from '@/lib/seo/words';
import { isSiteKey, SITES } from '@/lib/site';

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

/** The first of the page's own sentences that can stand in for a description. */
const OWN_DESCRIPTION = ['excerpt', 'oneLiner', 'summary', 'description', 'question'];

export function useSearchWords() {
  const { collectionSlug } = useDocumentInfo();
  const { code } = useLocale();
  return useFormFields(([fields]) => {
    const get = (name: string) => fields[name]?.value;
    const site = isSiteKey(text(get('site'))) ? (text(get('site')) as keyof typeof SITES) : 'www';
    const own = text(get('title')) || text(get('name')) || text(get('term'));
    const year = yearOf({
      validFrom: get('validFrom'),
      validUntil: get('validUntil'),
      validityNote: get('validityNote'),
    });
    const locale = isLocale(code) ? code : 'sr';
    const row = { site, slug: text(get('slug')), title: own || 'x' };
    const found = rowPaths(collectionSlug ?? '', row, isSiteKey);
    return {
      title: headTitle(text(get('seo.title')), own, SITES[site].name, year),
      description: withYear(
        text(get('seo.description')) ||
          (OWN_DESCRIPTION.map((name) => text(get(name))).find(Boolean) ?? ''),
        year,
      ),
      url: absoluteUrl(found?.paths.sr ?? `/${row.slug}`, found?.site ?? site, locale),
      site: SITES[site].name,
      marked: text(get('seo.title')).includes(YEAR_MARK),
    };
  });
}

const cut = (value: string, at: number): string =>
  value.length > at ? `${value.slice(0, at).replace(/\s+\S*$/, '')} …` : value;

function Card({ label, width, words }: { label: string; width: number; words: Words }) {
  const phone = width < 500;
  const url = new URL(words.url);
  const trail = [url.host, ...url.pathname.split('/').filter(Boolean)].join(' › ');
  return (
    <figure style={{ margin: 0, maxWidth: width, flex: `1 1 ${String(phone ? 280 : 420)}px` }}>
      <figcaption style={{ fontSize: '0.8rem', marginBottom: '0.35rem' }}>{label}</figcaption>
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--theme-elevation-150)',
          borderRadius: phone ? 12 : 4,
          padding: '0.9rem 1rem',
          color: '#4d5156',
          fontFamily: 'Arial, sans-serif',
          fontSize: 14,
          lineHeight: 1.5,
          overflowWrap: 'anywhere',
        }}
      >
        <div style={{ color: '#202124' }}>{words.site}</div>
        <div style={{ fontSize: 12 }}>{trail}</div>
        <div
          style={{ color: '#1a0dab', fontSize: phone ? 18 : 20, lineHeight: 1.3, margin: '4px 0' }}
        >
          {cut(words.title || 'Naslov još nije napisan', phone ? 70 : TITLE_MAX)}
        </div>
        <div>{cut(words.description || 'Opis još nije napisan.', phone ? 120 : 158)}</div>
      </div>
    </figure>
  );
}

type Words = ReturnType<typeof useSearchWords>;

function Count({ name, now, from, to }: { name: string; now: number; from?: number; to: number }) {
  const good = now <= to && now >= (from ?? 1);
  return (
    <li style={{ color: good ? 'var(--theme-success-600)' : 'var(--theme-warning-600)' }}>
      {name}: {now}{' '}
      {from ? `(dobro je od ${String(from)} do ${String(to)})` : `(dobro je do ${String(to)})`}
      {good ? '' : now > to ? ', predugačko' : ', prekratko'}
    </li>
  );
}

/** "Kako izgleda na Google-u": the page as somebody searching meets it. */
export function GooglePreview() {
  const words = useSearchWords();
  return (
    <div style={{ margin: '0.5rem 0 1.5rem' }}>
      <h4 style={{ margin: '0 0 0.5rem' }}>Kako izgleda na Google-u</h4>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <Card label="Na računaru" width={600} words={words} />
        <Card label="Na telefonu" width={360} words={words} />
      </div>
      <ul style={{ margin: '0.75rem 0 0', paddingLeft: '1.1rem' }}>
        <Count name="Naslov" now={words.title.length} to={TITLE_MAX} />
        <Count
          name="Opis"
          now={words.description.length}
          from={DESCRIPTION_MIN}
          to={DESCRIPTION_MAX}
        />
      </ul>
      <p style={{ fontSize: '0.8rem', margin: '0.5rem 0 0' }}>
        Google ponekad sam izabere drugu rečenicu sa strane. Ovo je ono što mu nudimo.
        {words.marked ? ' Na mestu {godina} stoji godina iz podataka te strane.' : ''}
      </p>
    </div>
  );
}
