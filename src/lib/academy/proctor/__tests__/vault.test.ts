import { beforeAll, describe, expect, it } from 'vitest';
import { seal, unseal } from '../vault';

beforeAll(() => {
  process.env.PAYLOAD_SECRET ??= 'test-secret-for-the-vault';
});

describe('the recording vault', () => {
  it('gives back exactly what went in', () => {
    const plain = Buffer.from('a few bytes of a camera frame');
    const sealed = seal(plain);
    expect(unseal({ bytes: sealed.bytes, iv: sealed.iv, tag: sealed.tag })).toEqual(plain);
  });

  it('does not leave the bytes readable', () => {
    const sealed = seal(Buffer.from('jasno citljivo'));
    expect(sealed.bytes.toString('utf8')).not.toContain('citljivo');
  });

  it('uses a fresh initialisation vector every time', () => {
    const first = seal(Buffer.from('x'));
    const second = seal(Buffer.from('x'));
    expect(second.iv).not.toBe(first.iv);
    expect(second.bytes.equals(first.bytes)).toBe(false);
  });

  it('refuses a file whose bytes were changed', () => {
    const sealed = seal(Buffer.from('nepromenjeno'));
    const tampered = Buffer.from(sealed.bytes);
    tampered[0] = (tampered[0] ?? 0) ^ 0xff;
    expect(() => unseal({ bytes: tampered, iv: sealed.iv, tag: sealed.tag })).toThrow();
  });

  it('refuses a wrong tag', () => {
    const sealed = seal(Buffer.from('nepromenjeno'));
    const other = seal(Buffer.from('nesto drugo'));
    expect(() => unseal({ bytes: sealed.bytes, iv: sealed.iv, tag: other.tag })).toThrow();
  });
});
