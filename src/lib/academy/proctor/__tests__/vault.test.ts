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
    // Long enough that two sealings of the same bytes cannot collide by
    // chance. With a single byte they collide once in two hundred and fifty
    // six runs, which is a test that fails on its own about twice a year and
    // tells you nothing when it does.
    const same = Buffer.from('isti sadrzaj, dva puta zapecacen, trideset dva bajta i vise');
    const first = seal(same);
    const second = seal(same);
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
