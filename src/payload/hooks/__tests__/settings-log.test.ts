import { describe, expect, it } from 'vitest';
import { differences } from '../settings-log';

/**
 * What a change log must get right: the fields that changed, and nothing
 * else. A log that writes a row every time a global is saved is a log
 * nobody reads.
 */
describe('differences', () => {
  it('sees a changed value and says what it was', () => {
    expect(differences({ bankAccount: '340-1-11' }, { bankAccount: '265-2-22' })).toEqual([
      { field: 'bankAccount', before: '340-1-11', after: '265-2-22' },
    ]);
  });

  it('says nothing when nothing changed', () => {
    const row = { bankAccount: '340-1-11', paymentCode: '221' };
    expect(differences(row, { ...row })).toEqual([]);
  });

  it('ignores the fields every save touches', () => {
    expect(
      differences(
        { updatedAt: '2026-12-01', globalType: 'billing', paymentCode: '221' },
        { updatedAt: '2026-12-14', globalType: 'billing', paymentCode: '221' },
      ),
    ).toEqual([]);
  });

  it('sees a field that appeared and one that went away', () => {
    expect(differences({ note: null }, { note: 'Pretplata' })).toEqual([
      { field: 'note', before: '', after: 'Pretplata' },
    ]);
    expect(differences({ note: 'Pretplata' }, { note: null })).toEqual([
      { field: 'note', before: 'Pretplata', after: '' },
    ]);
  });

  it('compares a list by what is in it', () => {
    expect(differences({ years: [{ year: 2027 }] }, { years: [{ year: 2027 }] })).toEqual([]);
    const changed = differences({ years: [{ year: 2027 }] }, { years: [{ year: 2028 }] });
    expect(changed).toHaveLength(1);
    expect(changed[0]?.field).toBe('years');
  });
});
