import { describe, expect, it } from 'vitest';
import { accountItems, currentItem, currentPage } from '@/lib/account/nav';

const items = accountItems({
  overview: 'Pregled',
  trainings: 'Obuke i ispiti',
  trainingsShort: 'Obuke',
  payments: 'Plaćanja i računi',
  paymentsShort: 'Plaćanja',
  documents: 'Dokumenti i upiti',
  documentsShort: 'Dokumenti',
  account: 'Profil i bezbednost',
  accountShort: 'Nalog',
  inquiries: 'Moji upiti',
  security: 'Bezbednost',
  data: 'Moji podaci',
  subscription: 'Pretplata',
});

/**
 * Which of the five places a path belongs to.
 *
 * The overview's address is a prefix of every other, so "the first href
 * that matches" marks every page as the overview. The longest match is the
 * right one, and this is what says so.
 *
 * A child marks its group as well as itself: standing on Bezbednost lights
 * "Nalog" in the phone's bar and "Bezbednost" in the sidebar.
 */
describe('the app shell', () => {
  it('has five places, in order', () => {
    expect(items.map((item) => item.key)).toEqual([
      'overview',
      'trainings',
      'payments',
      'documents',
      'account',
    ]);
  });

  it('gives every place a word short enough for a phone', () => {
    for (const item of items) {
      expect(item.short.split(/\s+/)).toHaveLength(1);
      expect(item.short.length).toBeLessThanOrEqual(10);
    }
  });

  it('marks the overview on the overview', () => {
    expect(currentItem(items, '/nalog')).toBe('overview');
  });

  it('marks the longest match, not the first', () => {
    expect(currentItem(items, '/nalog/obuke')).toBe('trainings');
    expect(currentItem(items, '/nalog/placanja')).toBe('payments');
  });

  it('marks the section a page inside it belongs to', () => {
    expect(currentItem(items, '/nalog/obuke/citanje-bilansa')).toBe('trainings');
  });

  it('lights the group for a page inside it, and the page in the sidebar', () => {
    expect(currentItem(items, '/nalog/bezbednost')).toBe('account');
    expect(currentPage(items, '/nalog/bezbednost')).toBe('security');
    expect(currentItem(items, '/nalog/upiti')).toBe('documents');
    expect(currentPage(items, '/nalog/upiti')).toBe('inquiries');
    expect(currentItem(items, '/nalog/pretplata')).toBe('payments');
    expect(currentPage(items, '/nalog/pretplata')).toBe('subscription');
  });

  it('ignores the language in the address', () => {
    expect(currentItem(items, '/en/nalog/podaci')).toBe('account');
    expect(currentItem(items, '/sr/nalog')).toBe('overview');
  });

  it('ignores the query', () => {
    expect(currentItem(items, '/nalog/upiti?strana=2')).toBe('documents');
  });

  it('marks nothing outside the account', () => {
    expect(currentItem(items, '/kalkulatori')).toBeNull();
  });

  it('does not take /nalogovanje for /nalog', () => {
    expect(currentItem(items, '/nalogovanje')).toBeNull();
  });
});
