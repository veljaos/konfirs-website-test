import { describe, expect, it } from 'vitest';
import { accountItems, currentItem } from '@/lib/account/nav';

const items = accountItems({
  overview: 'Pregled',
  trainings: 'Moje obuke',
  downloads: 'Preuzimanja',
  subscription: 'Pretplata',
  inquiries: 'Moji upiti',
  security: 'Bezbednost',
  data: 'Moji podaci',
});

/**
 * Which of the seven places a path belongs to.
 *
 * The overview's address is a prefix of every other, so "the first href
 * that matches" marks every page as the overview. The longest match is the
 * right one, and this is what says so.
 */
describe('the app shell', () => {
  it('has the seven places, in order', () => {
    expect(items.map((item) => item.key)).toEqual([
      'overview',
      'trainings',
      'documents',
      'subscription',
      'inquiries',
      'security',
      'data',
    ]);
  });

  it('marks the overview on the overview', () => {
    expect(currentItem(items, '/nalog')).toBe('overview');
  });

  it('marks the longest match, not the first', () => {
    expect(currentItem(items, '/nalog/obuke')).toBe('trainings');
    expect(currentItem(items, '/nalog/pretplata')).toBe('subscription');
  });

  it('marks the section a page inside it belongs to', () => {
    expect(currentItem(items, '/nalog/obuke/citanje-bilansa')).toBe('trainings');
  });

  it('ignores the language in the address', () => {
    expect(currentItem(items, '/en/nalog/podaci')).toBe('data');
    expect(currentItem(items, '/sr/nalog')).toBe('overview');
  });

  it('ignores the query', () => {
    expect(currentItem(items, '/nalog/upiti?strana=2')).toBe('inquiries');
  });

  it('marks nothing outside the account', () => {
    expect(currentItem(items, '/kalkulatori')).toBeNull();
  });

  it('does not take /nalogovanje for /nalog', () => {
    expect(currentItem(items, '/nalogovanje')).toBeNull();
  });
});
