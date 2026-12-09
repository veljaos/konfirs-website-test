import { describe, expect, it } from 'vitest';
import { refId, relationId, relationIds } from '../ids';

describe('relationId', () => {
  it('reads a number, a numeric string and a populated row alike', () => {
    expect(relationId(7)).toBe(7);
    expect(relationId('7')).toBe(7);
    // A page read at depth 2 gets the row itself, not its id. Answering null
    // here once turned the exam page into a 404.
    expect(relationId({ id: 7, title: 'A test' })).toBe(7);
    expect(relationId({ id: '7' })).toBe(7);
  });

  it('answers null for everything that is not an id', () => {
    expect(relationId(null)).toBeNull();
    expect(relationId(undefined)).toBeNull();
    expect(relationId('')).toBeNull();
    expect(relationId('abc')).toBeNull();
    expect(relationId(1.5)).toBeNull();
    expect(relationId({})).toBeNull();
    expect(relationId({ id: null })).toBeNull();
  });
});

describe('relationIds', () => {
  it('keeps the ids it can read and drops the rest', () => {
    expect(relationIds([1, '2', { id: 3 }, null, 'x'])).toEqual([1, 2, 3]);
    expect(relationIds(null)).toEqual([]);
  });
});

describe('refId', () => {
  it('gives the id, and throws where there is none', () => {
    expect(refId({ id: 4 })).toBe(4);
    expect(() => refId(null)).toThrow();
  });
});
