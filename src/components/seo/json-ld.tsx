import type { JsonLd } from '@/lib/seo/json-ld';

/**
 * Structured data goes out as a script tag with the type search engines read.
 * The content security policy allows it because it carries no executable
 * code; see the Caddyfile.
 */
export function JsonLdScript({ data }: { data: (JsonLd | null)[] | JsonLd | null }) {
  const items = (Array.isArray(data) ? data : [data]).filter((item): item is JsonLd => !!item);
  if (!items.length) return null;

  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          // The payload is built in lib/seo from fields the page renders.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}
