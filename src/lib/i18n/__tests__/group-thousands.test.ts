import { describe, expect, it } from 'vitest';
import { groupThousands } from '../format';

describe('groupThousands', () => {
  it('groups while somebody types', () => {
    expect(groupThousands('1')).toBe('1');
    expect(groupThousands('1250')).toBe('1.250');
    expect(groupThousands('1250000')).toBe('1.250.000');
  });

  it('accepts what people paste', () => {
    expect(groupThousands('1.250.000')).toBe('1.250.000');
    expect(groupThousands('1 250 000')).toBe('1.250.000');
    expect(groupThousands('1\u00a0250\u00a0000')).toBe('1.250.000');
    expect(groupThousands('100.000,50')).toBe('100.000,50');
  });

  it('leaves a half-typed decimal alone', () => {
    expect(groupThousands('1250,')).toBe('1.250,');
    expect(groupThousands('1250,5')).toBe('1.250,5');
  });

  it('drops letters and currency marks', () => {
    expect(groupThousands('100000 RSD')).toBe('100.000');
    expect(groupThousands('abc')).toBe('');
    expect(groupThousands('')).toBe('');
  });

  it('keeps one decimal mark', () => {
    expect(groupThousands('1,2,3')).toBe('1,23');
  });
});
