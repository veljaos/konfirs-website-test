/**
 * The cover of a post that has no picture.
 *
 * A flat field of colour with the category name in the corner read as a
 * missing image, which is what the review said. This draws something
 * instead: one of four quiet geometric patterns, picked from the category's
 * own name, in a tint taken from the same name.
 *
 * Everything is derived from the name, so a category looks the same on every
 * page and in every list, and two neighbouring cards differ unless they
 * belong together. It is drawn rather than loaded: no file to make, nothing
 * to download, and it scales to any card.
 */

const PATTERNS = ['grid', 'dots', 'rays', 'arcs'] as const;
type Pattern = (typeof PATTERNS)[number];

/** A stable number from a name, so the same name always draws the same thing. */
function hashOf(name: string): number {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + (character.codePointAt(0) ?? 0)) % 100003;
  return hash;
}

export function categoryHue(name?: string | null): number {
  const text = (name ?? '').trim();
  return text ? hashOf(text) % 360 : 210;
}

export function categoryPattern(name?: string | null): Pattern {
  const text = (name ?? '').trim();
  return PATTERNS[text ? hashOf(text) % PATTERNS.length : 0] as Pattern;
}

export function CategoryCover({
  category,
  className,
}: {
  category?: string | null;
  className?: string;
}) {
  const hue = categoryHue(category);
  const pattern = categoryPattern(category);
  // Long names are cut rather than shrunk: the word is texture, and a
  // category called "Knjigovodstvo za ugostiteljstvo" set small enough to
  // fit would read as a caption somebody forgot to style.
  const name = (category ?? '').trim().slice(0, 14);
  const id = `cover-${String(hue)}-${pattern}`;

  // Two tints of one hue: the field and the drawing. Fixed lightness and
  // saturation, so every category sits behind the ink at the same contrast.
  const field = `hsl(${String(hue)} 38% 94%)`;
  const ink = `hsl(${String(hue)} 42% 62%)`;

  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      role="presentation"
      aria-hidden
      className={className}
    >
      <rect width="320" height="200" fill={field} />
      <defs>
        {pattern === 'grid' ? (
          <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0v24" fill="none" stroke={ink} strokeWidth="1" opacity="0.5" />
          </pattern>
        ) : null}
        {pattern === 'dots' ? (
          <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="2.5" fill={ink} opacity="0.55" />
          </pattern>
        ) : null}
        {pattern === 'rays' ? (
          <pattern
            id={id}
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line x1="0" y1="0" x2="0" y2="18" stroke={ink} strokeWidth="3" opacity="0.4" />
          </pattern>
        ) : null}
        {pattern === 'arcs' ? (
          <pattern id={id} width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M0 32a32 32 0 0 1 32-32"
              fill="none"
              stroke={ink}
              strokeWidth="2"
              opacity="0.45"
            />
          </pattern>
        ) : null}
      </defs>
      <rect width="320" height="200" fill={`url(#${id})`} />
      {/* A soft wash from the bottom, so the category name sits on something
          quiet rather than on the middle of the pattern. */}
      <rect width="320" height="200" fill={field} opacity="0.35" />
      {/*
       * The category's own name, set large and very quiet.
       *
       * Round 7b asked for a designed cover rather than a coloured block:
       * pattern, colour and typography. The word is the typography, and it
       * is set as texture rather than as a label, at an opacity where it
       * reads as part of the drawing. The chip under the picture is what
       * actually names the category; this is the drawing's own material.
       */}
      {name ? (
        <text
          x="16"
          y="176"
          fill={ink}
          opacity="0.3"
          fontSize="46"
          fontWeight="600"
          fontFamily="var(--font-heading, system-ui), system-ui, sans-serif"
          letterSpacing="-1"
        >
          {name}
        </text>
      ) : null}
    </svg>
  );
}
