import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { analyticsScript } from '../analytics';

const SCRIPT = 'NEXT_PUBLIC_UMAMI_SCRIPT_URL';
const ID = 'NEXT_PUBLIC_UMAMI_WEBSITE_ID';

const before = { script: process.env[SCRIPT], id: process.env[ID] };

beforeEach(() => {
  process.env[SCRIPT] = 'https://umami.konfirs.com/script.js';
  process.env[ID] = '00000000-0000-0000-0000-000000000000';
});

afterEach(() => {
  if (before.script === undefined) delete process.env[SCRIPT];
  else process.env[SCRIPT] = before.script;
  if (before.id === undefined) delete process.env[ID];
  else process.env[ID] = before.id;
});

describe('analyticsScript', () => {
  it('loads on an ordinary page', () => {
    expect(analyticsScript('/blog')?.id).toBe('00000000-0000-0000-0000-000000000000');
    expect(analyticsScript('/')?.src).toBe('https://umami.konfirs.com/script.js');
  });

  it('loads nothing when there is no analytics server configured', () => {
    delete process.env[SCRIPT];
    expect(analyticsScript('/blog')).toBeNull();

    process.env[SCRIPT] = 'https://umami.konfirs.com/script.js';
    process.env[ID] = '   ';
    expect(analyticsScript('/blog')).toBeNull();
  });

  it('stays out of the members area and the preview', () => {
    expect(analyticsScript('/nalog')).toBeNull();
    expect(analyticsScript('/nalog/pretplata/predracun/KA-P-2027-000001')).toBeNull();
    expect(analyticsScript('/preview/posts/17')).toBeNull();
  });

  it('does not mistake a page that merely starts with those letters', () => {
    expect(analyticsScript('/nalogodavac')).not.toBeNull();
    expect(analyticsScript('/preview-rada')).not.toBeNull();
  });
});
