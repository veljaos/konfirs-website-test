import { describe, expect, it } from 'vitest';
import { readViews } from '../severance-views';
import { SEVERANCE_VIEWS } from '../../../../scripts/seed/severance-views';

const row = (side: string, checked: boolean, title = side) => ({ side, checked, title });

describe('the two views of the severance base', () => {
  it('names only a source somebody opened', () => {
    const views = readViews({
      heading: 'Dva stava',
      sources: [row('gross', true), row('net', true), row('net', false, 'neproveren')],
    });
    expect(views?.net.map((one) => one.title)).toEqual(['net']);
  });

  it('is not shown with one side only', () => {
    expect(readViews({ heading: 'Dva stava', sources: [row('gross', true)] })).toBeNull();
  });

  // The appellate ruling was overturned by the one named for the other view.
  it('starts with the one source that was read', () => {
    const checked = SEVERANCE_VIEWS.sources.filter((one) => one.checked);
    expect(checked.map((one) => one.url)).toEqual([expect.stringContaining('vrh.sud.rs')]);
    expect(readViews(SEVERANCE_VIEWS)).toBeNull();
  });
});
