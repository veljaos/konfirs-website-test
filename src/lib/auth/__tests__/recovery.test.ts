import { describe, expect, it } from 'vitest';
import {
  RECOVERY_CODE_COUNT,
  generateRecoveryCode,
  generateRecoveryCodes,
  hashRecoveryCode,
  matchRecoveryCode,
  normalizeRecoveryCode,
  unusedCount,
  verifyRecoveryCode,
} from '../recovery';

describe('recovery codes', () => {
  it('writes a code a person can copy off paper', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateRecoveryCode();
      expect(code).toMatch(/^[A-HJ-NP-TV-Z2-9]{5}-[A-HJ-NP-TV-Z2-9]{5}$/);
      // The characters that are misread are not in it.
      expect(code).not.toMatch(/[OIL01U]/);
    }
  });

  it('gives ten different codes', () => {
    const codes = generateRecoveryCodes();
    expect(codes).toHaveLength(RECOVERY_CODE_COUNT);
    expect(new Set(codes).size).toBe(RECOVERY_CODE_COUNT);
  });

  it('reads a code back however it was typed', () => {
    const code = 'A3F7K-9QM2X';
    const stored = hashRecoveryCode(code);
    for (const typed of ['A3F7K-9QM2X', 'a3f7k-9qm2x', 'A3F7K9QM2X', ' a3f7k 9qm2x ']) {
      expect(verifyRecoveryCode(typed, stored), typed).toBe(true);
    }
  });

  it('refuses a code that is not the one', () => {
    const stored = hashRecoveryCode('A3F7K-9QM2X');
    expect(verifyRecoveryCode('A3F7K-9QM2Y', stored)).toBe(false);
    expect(verifyRecoveryCode('', stored)).toBe(false);
  });

  it('salts, so the same code twice is two different rows', () => {
    const first = hashRecoveryCode('A3F7K-9QM2X');
    const second = hashRecoveryCode('A3F7K-9QM2X');
    expect(first).not.toBe(second);
    expect(verifyRecoveryCode('A3F7K-9QM2X', first)).toBe(true);
    expect(verifyRecoveryCode('A3F7K-9QM2X', second)).toBe(true);
  });

  it('refuses a stored value that is not one of ours', () => {
    expect(verifyRecoveryCode('A3F7K-9QM2X', '')).toBe(false);
    expect(verifyRecoveryCode('A3F7K-9QM2X', 'nonsense')).toBe(false);
    expect(verifyRecoveryCode('A3F7K-9QM2X', 'ab:cd')).toBe(false);
  });

  it('normalizes away everything that is not a letter or a digit', () => {
    expect(normalizeRecoveryCode(' a3f7k-9qm2x\n')).toBe('A3F7K9QM2X');
  });

  it('finds which code was used, and ignores one already used', () => {
    const codes = ['A3F7K-9QM2X', 'B4G8M-2RN3Y', 'C5H9N-3SP4Z'];
    const stored = codes.map((code) => ({ hash: hashRecoveryCode(code) }));

    expect(matchRecoveryCode(codes[1]!, stored)).toEqual({ index: 1 });

    const withUsed = stored.map((entry, index) =>
      index === 1 ? { ...entry, usedAt: '2027-01-02T10:00:00.000Z' } : entry,
    );
    expect(matchRecoveryCode(codes[1]!, withUsed)).toBeNull();
    expect(matchRecoveryCode(codes[2]!, withUsed)).toEqual({ index: 2 });
  });

  it('counts what is left', () => {
    const stored = generateRecoveryCodes(4).map((code, index) => ({
      hash: hashRecoveryCode(code),
      usedAt: index < 3 ? '2027-01-02T10:00:00.000Z' : null,
    }));
    expect(unusedCount(stored)).toBe(1);
  });
});
