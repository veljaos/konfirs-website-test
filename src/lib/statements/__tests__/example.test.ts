import { describe, expect, it } from 'vitest';
import en from '../../../../messages/en.json';
import sr from '../../../../messages/sr.json';
import {
  BALANCE_SHEET,
  INCOME_STATEMENT,
  STATEMENTS,
  amountOf,
  lineById,
  linesOf,
  readings,
} from '../example';

describe('the worked example', () => {
  it('gives every line its own id', () => {
    const ids = STATEMENTS.flatMap(linesOf).map((line) => line.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('sums every subtotal from lines that exist', () => {
    for (const line of STATEMENTS.flatMap(linesOf)) {
      for (const id of line.sums ?? []) expect(lineById(id), id).toBeDefined();
    }
  });

  it('computes each subtotal to the figure it is written as', () => {
    for (const line of STATEMENTS.flatMap(linesOf)) {
      if (!line.sums) continue;
      expect(amountOf(line), line.id).toBe(line.amount);
    }
  });

  it('balances: what the company owns equals who has a claim on it', () => {
    const assets = lineById('assetsSum');
    const liabilities = lineById('liabilitiesSum');
    expect(assets).toBeDefined();
    expect(liabilities).toBeDefined();
    expect(amountOf(assets!)).toBe(amountOf(liabilities!));
  });

  it('taxes the profit at the rate the example is written for', () => {
    const beforeTax = lineById('beforeTax');
    const tax = lineById('profitTax');
    expect(beforeTax).toBeDefined();
    expect(tax).toBeDefined();
    expect(-amountOf(tax!) / amountOf(beforeTax!)).toBeCloseTo(0.15, 10);
  });

  it('keeps the balance sheet a balance sheet and the result a result', () => {
    expect(BALANCE_SHEET.id).toBe('balance');
    expect(INCOME_STATEMENT.id).toBe('income');
    // Revenue in, costs out: every cost line is written as a negative, so the
    // page can print it with a minus and the subtotals can just add up.
    const costs = linesOf(INCOME_STATEMENT).filter((line) => !line.sums && line.id !== 'revenue');
    expect(costs.length).toBeGreaterThan(0);
    for (const line of costs) expect(line.amount, line.id).toBeLessThan(0);
  });

  it('has a label and a meaning for every line, in both languages', () => {
    for (const catalogue of [sr, en]) {
      const lines = catalogue.statements.lines as Record<
        string,
        { label?: string; meaning?: string } | undefined
      >;
      for (const line of STATEMENTS.flatMap(linesOf)) {
        expect(lines[line.id]?.label, line.id).toBeTruthy();
        expect(lines[line.id]?.meaning, line.id).toBeTruthy();
      }
    }
  });

  it('names every group the page prints a heading for', () => {
    for (const catalogue of [sr, en]) {
      const groups = catalogue.statements.groups as Record<string, string | undefined>;
      for (const statement of STATEMENTS) {
        for (const group of statement.groups) {
          // A group of one line is the grand total: the page prints the line's
          // own label and no heading, so it needs no name here.
          if (group.lines.length < 2) continue;
          expect(groups[group.id], group.id).toBeTruthy();
        }
      }
    }
  });

  it('names every reading in both languages', () => {
    for (const catalogue of [sr, en]) {
      const texts = catalogue.statements.readings as Record<
        string,
        { label?: string; meaning?: string } | string | undefined
      >;
      for (const reading of readings()) {
        const entry = texts[reading.id];
        expect(typeof entry === 'object' && entry?.label, reading.id).toBeTruthy();
        expect(typeof entry === 'object' && entry?.meaning, reading.id).toBeTruthy();
      }
    }
  });

  it('reads the four figures off the same table', () => {
    const byId = new Map(readings().map((each) => [each.id, each]));

    // 4.010.000 / 2.520.000
    expect(byId.get('liquidity')?.value).toBeCloseTo(1.591, 3);
    // 2.310.000 / 12.400.000 × 365
    expect(byId.get('collection')?.value).toBeCloseTo(68, 1);
    // 877.200 / 12.400.000
    expect(byId.get('margin')?.value).toBeCloseTo(0.0707, 4);
    // (1.200.000 + 2.520.000) / 5.610.000
    expect(byId.get('leverage')?.value).toBeCloseTo(0.663, 3);
  });
});
