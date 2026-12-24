import { headers } from 'next/headers';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { absoluteUrl } from '@/lib/i18n/paths';
import { listPosts } from '@/lib/payload/queries';
import { changedAt } from '@/lib/seo/changed';
import { siteConfig, siteFromHost, siteOrigin } from '@/lib/site';

/**
 * One feed per host, at /feed.xml. It was at /blog/rss.xml before, and that
 * address still leads here.
 *
 * This route sits outside the `(sites)` tree on purpose. The proxy passes
 * anything with a file extension straight through without rewriting the host
 * into the path, so a feed has to work out its own host — which it does from
 * the same `Host` header and the same table the proxy uses.
 *
 * Always Latin: a feed reader has no way to ask for Cyrillic, and the
 * canonical form of every page is the Latin one.
 */
export const revalidate = 900;

export async function GET(): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const config = siteConfig(site);

  const posts = await listPosts({ site, locale: DEFAULT_LOCALE, limit: 40 });

  const items = posts.docs
    .map((doc) => doc as unknown as Record<string, unknown>)
    .map((post) => {
      const link = absoluteUrl(`/blog/${String(post.slug ?? '')}`, site, DEFAULT_LOCALE);
      const published = post.publishedAt ? new Date(String(post.publishedAt)) : null;
      const updated = changedAt(post);
      const description = text(post.excerpt) ?? text(post.tldr) ?? '';
      const author = asRow(post.author);
      const category = asRow(post.category);

      return [
        '    <item>',
        `      <title>${escape(String(post.title ?? ''))}</title>`,
        `      <link>${escape(link)}</link>`,
        `      <guid isPermaLink="true">${escape(link)}</guid>`,
        published && !Number.isNaN(published.getTime())
          ? `      <pubDate>${published.toUTCString()}</pubDate>`
          : null,
        updated ? `      <atom:updated>${new Date(updated).toISOString()}</atom:updated>` : null,
        description ? `      <description>${escape(description)}</description>` : null,
        author?.name ? `      <dc:creator>${escape(String(author.name))}</dc:creator>` : null,
        category?.name ? `      <category>${escape(String(category.name))}</category>` : null,
        '    </item>',
      ]
        .filter((line): line is string => line !== null)
        .join('\n');
    })
    .join('\n');

  const feedUrl = `${siteOrigin(site)}/feed.xml`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escape(config.name)}</title>
    <link>${escape(absoluteUrl('/blog', site, DEFAULT_LOCALE))}</link>
    <description>${escape(config.blurb)}</description>
    <language>sr-Latn-RS</language>
    <atom:link href="${escape(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=900, s-maxage=900',
    },
  });
}

function escape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

function asRow(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
