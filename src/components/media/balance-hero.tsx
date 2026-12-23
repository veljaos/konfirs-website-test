import * as React from 'react';
import { asset, inVersion } from '@/lib/assets/manifest';
import { requestedVersion } from '@/lib/assets/version';

/**
 * HERO-01: the trial balance, the Liro Business Apps card that lands on it,
 * and the green line between them.
 *
 * Three layers in one SVG coordinate space, so the whole composition scales
 * as one piece and the line cannot drift off the row it points at:
 *
 *   1. the sheet, `hero-01_www_bruto-bilans.svg`, drawn by Veljko and a
 *      friend, text already outlined, tilted -6 degrees;
 *   2. the supplier-invoice card, EKRAN-W01, flat over the sheet's lower
 *      right, its top edge across the highlighted row;
 *   3. the line and the check badge, drawn here in code.
 *
 * The sheet carries `id="row-4350"` on the rectangle of the "Dobavljači u
 * zemlji" row, at `x=20 y=282 w=720 h=38` of its own 760x600 viewBox. The
 * line's end is that rectangle's position after the tilt, worked out once
 * below rather than guessed, so the badge sits on the row at every width.
 *
 * The motion runs once, on load, and never again: the card arrives, the line
 * draws, the badge pops. Under `prefers-reduced-motion` every animation is
 * reduced to nothing by globals.css and the finished state is what is in the
 * markup, which is also what a crawler and a reader without JavaScript see.
 */

/** The sheet's own box inside the composition. */
export const SHEET = { x: 30, y: 40, width: 760, height: 600 } as const;
export const TILT = -6;
const CENTRE = { x: SHEET.x + SHEET.width / 2, y: SHEET.y + SHEET.height / 2 } as const;

/** The highlighted row, in the sheet's own coordinates. */
export const ROW = { x: 20, y: 282, width: 720, height: 38 } as const;

/** A point of the sheet, where the tilt puts it in the composition. */
export function tilted(x: number, y: number): [number, number] {
  const radians = (TILT * Math.PI) / 180;
  const dx = SHEET.x + x - CENTRE.x;
  const dy = SHEET.y + y - CENTRE.y;
  return [
    CENTRE.x + dx * Math.cos(radians) - dy * Math.sin(radians),
    CENTRE.y + dx * Math.sin(radians) + dy * Math.cos(radians),
  ];
}

/** Where the badge lands: on the row, left of the card that covers its end. */
const [BADGE_X, BADGE_Y] = tilted(ROW.x + 210, ROW.y + ROW.height / 2);
export const BADGE = { x: BADGE_X, y: BADGE_Y } as const;

/** The card, flat, over the sheet's lower right. EKRAN-W01 is 398 x 385. */
export const CARD = { x: 560, y: 310, width: 395, height: 382 } as const;

/** Where the line leaves the card. */
export const LINE_START = { x: CARD.x + 6, y: CARD.y + 106 } as const;

export async function BalanceHero({
  sheet,
  card,
  alt,
}: {
  /** Layer 1, replaceable in the admin. */
  sheet?: string;
  /** Layer 2, replaceable in the admin. */
  card?: string;
  /** Empty marks the composition as decoration. */
  alt?: string;
}) {
  const version = await requestedVersion();
  const sheetFile = sheet ?? inVersion(asset('HERO-01'), version).file;
  const cardFile = card ?? inVersion(asset('EKRAN-W01'), version).file;

  // The line leaves the card's left edge and curves back to the badge.
  const start = LINE_START;
  const path = `M ${String(start.x)} ${String(start.y)} C ${String(start.x - 70)} ${String(
    start.y,
  )}, ${String(BADGE_X + 90)} ${String(BADGE_Y + 44)}, ${String(BADGE_X + 24)} ${String(BADGE_Y)}`;

  return (
    <svg
      viewBox="0 0 960 720"
      className="hero-balance mx-auto h-auto w-full max-w-[640px]"
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      focusable="false"
    >
      <image
        href={sheetFile}
        x={SHEET.x}
        y={SHEET.y}
        width={SHEET.width}
        height={SHEET.height}
        transform={`rotate(${String(TILT)} ${String(CENTRE.x)} ${String(CENTRE.y)})`}
        className="hero-balance-sheet"
      />

      <image
        href={cardFile}
        x={CARD.x}
        y={CARD.y}
        width={CARD.width}
        height={CARD.height}
        className="hero-balance-card"
      />

      <path
        d={path}
        fill="none"
        stroke="#2E7D4F"
        strokeWidth="2"
        strokeLinecap="round"
        className="hero-balance-line"
        pathLength={100}
      />

      <g className="hero-balance-badge" style={{ transformOrigin: `${BADGE_X}px ${BADGE_Y}px` }}>
        <circle cx={BADGE_X} cy={BADGE_Y} r="14" fill="#2E7D4F" />
        <path
          d={`M ${String(BADGE_X - 6)} ${String(BADGE_Y)} l 4 4 l 8 -9`}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
