import { describe, expect, it } from 'vitest';
import { assessIndependence, readTicked, writeTicked } from '../test-samostalnosti';

const nine = (positions: number[]) =>
  Array.from({ length: 9 }, (_, index) => positions.includes(index));

describe('assessIndependence', () => {
  it('passes while fewer than the threshold are met', () => {
    const result = assessIndependence(nine([0, 1, 2, 3]), 5);
    expect(result.met).toBe(4);
    expect(result.passes).toBe(true);
    expect(result.metPositions).toEqual([0, 1, 2, 3]);
  });

  it('fails at the threshold itself, not one past it', () => {
    expect(assessIndependence(nine([0, 1, 2, 3, 4]), 5).passes).toBe(false);
  });

  it('passes with nothing ticked', () => {
    const result = assessIndependence(nine([]), 5);
    expect(result).toMatchObject({ met: 0, total: 9, passes: true });
  });

  it('falls back to five when the threshold is nonsense', () => {
    expect(assessIndependence(nine([0, 1, 2, 3, 4]), 0).threshold).toBe(5);
    expect(assessIndependence(nine([0, 1, 2, 3]), Number.NaN).passes).toBe(true);
  });

  it('reads the threshold an editor typed', () => {
    expect(assessIndependence(nine([0, 1, 2]), 3).passes).toBe(false);
  });
});

describe('the ticked criteria in the address', () => {
  it('survives a round trip', () => {
    const ticked = nine([1, 4, 8]);
    expect(readTicked(writeTicked(ticked), 9)).toEqual(ticked);
  });

  it('ignores anything that is not a criterion', () => {
    expect(readTicked('1,99,-2,abc', 9)).toEqual(nine([1]));
    expect(readTicked('', 9)).toEqual(nine([]));
  });
});
