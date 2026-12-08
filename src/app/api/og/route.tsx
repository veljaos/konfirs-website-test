import { ImageResponse } from 'next/og';
import { ogPalette } from '@/lib/og/palette';
import { isSiteKey, SITES, type SiteKey } from '@/lib/site';

/**
 * The share image, drawn per page: the title, the host it belongs to, and the
 * author when there is one.
 *
 * Everything is in the address, so the image is a pure function of its query
 * and can be cached hard. It is drawn with the layout engine's own font: the
 * brand faces are web fonts loaded by next/font and are not readable from
 * here, and the alternative, fetching a font file at render time, would put a
 * third party in the path of every preview. The face changes in one place
 * once Veljko supplies the files; see docs/DECISIONS.md.
 */
export const runtime = 'nodejs';

const WIDTH = 1200;
const HEIGHT = 630;

/** A title longer than this is cut: it would not be read at thumbnail size. */
const MAX_TITLE = 120;
const MAX_LINE = 60;

export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const askedSite = query.get('site') ?? undefined;
  const site: SiteKey = isSiteKey(askedSite) ? askedSite : 'www';
  const palette = ogPalette(site);
  const accent = palette.accent;

  const title = clamp(query.get('title') ?? SITES[site].name, MAX_TITLE);
  const author = clamp(query.get('author') ?? '', MAX_LINE);
  const kicker = clamp(query.get('kicker') ?? '', MAX_LINE);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: palette.ground,
        color: palette.ink,
        padding: '72px 80px',
        // A single rule of accent along the top edge, which is the whole of
        // the brand's colour on an otherwise monochrome page.
        borderTop: `16px solid ${accent}`,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {kicker ? (
          <div
            style={{
              fontSize: 28,
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: accent,
              marginBottom: 24,
            }}
          >
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            fontSize: title.length > 70 ? 56 : 68,
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: -1,
            display: 'flex',
          }}
        >
          {title}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 32, fontWeight: 600 }}>{SITES[site].name}</div>
          <div style={{ fontSize: 24, color: palette.muted }}>{SITES[site].host}</div>
        </div>
        {author ? (
          <div style={{ fontSize: 24, color: palette.muted, display: 'flex' }}>{author}</div>
        ) : null}
      </div>
    </div>,
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        // The image depends on nothing but its query, so it may be kept for a
        // long time by anything that caches it.
        'cache-control': 'public, max-age=3600, s-maxage=86400, immutable',
      },
    },
  );
}

function clamp(value: string, limit: number): string {
  const text = value.replace(/\s+/g, ' ').trim();
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}
