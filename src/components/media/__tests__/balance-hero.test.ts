import { describe, expect, it } from 'vitest';
import { BADGE, CARD, LINE_START, ROW, SHEET, TILT, tilted } from '../balance-hero';

/**
 * The badge has to sit on the highlighted row, not near it.
 *
 * The sheet is tilted, so the row's position on the page is not the position
 * written in the file. It used to be guessed; this checks the arithmetic
 * that replaced the guess, and fails if anyone changes the tilt, the sheet's
 * box or the row's box without moving the badge with it.
 */
describe('HERO-01, the balance composition', () => {
  it('rotates a point about the sheet centre', () => {
    const centre = { x: SHEET.x + SHEET.width / 2, y: SHEET.y + SHEET.height / 2 };
    const [x, y] = tilted(SHEET.width / 2, SHEET.height / 2);
    expect(x).toBeCloseTo(centre.x, 6);
    expect(y).toBeCloseTo(centre.y, 6);
  });

  it('puts the badge on the highlighted row', () => {
    // Undo the tilt and the badge must land inside the row's own rectangle.
    const radians = (-TILT * Math.PI) / 180;
    const centre = { x: SHEET.x + SHEET.width / 2, y: SHEET.y + SHEET.height / 2 };
    const dx = BADGE.x - centre.x;
    const dy = BADGE.y - centre.y;
    const x = centre.x + dx * Math.cos(radians) - dy * Math.sin(radians) - SHEET.x;
    const y = centre.y + dx * Math.sin(radians) + dy * Math.cos(radians) - SHEET.y;

    expect(x).toBeGreaterThanOrEqual(ROW.x);
    expect(x).toBeLessThanOrEqual(ROW.x + ROW.width);
    expect(y).toBeGreaterThanOrEqual(ROW.y);
    expect(y).toBeLessThanOrEqual(ROW.y + ROW.height);
  });

  it('is tilted the way the brief says, and no further', () => {
    expect(TILT).toBe(-6);
  });

  it('starts the line at the card and leaves the badge clear of it', () => {
    // The line leaves the card's left edge.
    expect(LINE_START.x).toBeGreaterThanOrEqual(CARD.x);
    expect(LINE_START.x).toBeLessThan(CARD.x + 40);
    expect(LINE_START.y).toBeGreaterThan(CARD.y);
    expect(LINE_START.y).toBeLessThan(CARD.y + CARD.height);
    // And the badge is not hidden under the card.
    expect(BADGE.x + 14).toBeLessThan(CARD.x);
  });

  it("keeps the card over the sheet's lower right", () => {
    expect(CARD.x).toBeGreaterThan(SHEET.x + SHEET.width / 2);
    expect(CARD.x).toBeLessThan(SHEET.x + SHEET.width);
    expect(CARD.y).toBeGreaterThan(SHEET.y + SHEET.height / 2 - 60);
  });
});
