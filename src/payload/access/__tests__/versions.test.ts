import { describe, expect, it, vi } from 'vitest';
import type { Access } from 'payload';
import { collections } from '@/payload/collections';
import { globals } from '@/payload/globals';

// Two hooks reach for the running site's configuration; no hook runs here.
vi.mock('@payload-config', () => ({ default: {} }));

/**
 * The versions of a document are for staff.
 *
 * Payload lets any signed-in user read them where nothing says otherwise,
 * and a learner is a signed-in user: the versions of a test carry the right
 * answers.
 */
const learner = { id: 9, roles: ['subscriber'] };
const editor = { id: 2, roles: ['editor'], sites: [] };
const ask = (access: Access | undefined, user: unknown) =>
  access?.({ req: { user } } as Parameters<Access>[0]);

const versioned = [...collections, ...globals].filter((one) => one.versions);

describe('who may read the versions', () => {
  it('covers the tests, the prices and the yearly figures', () => {
    const slugs = versioned.map((one) => one.slug);
    for (const slug of ['tests', 'plans', 'servicePrices', 'calculatorParameters', 'academy']) {
      expect(slugs).toContain(slug);
    }
  });

  it.each(versioned.map((one) => [one.slug, one] as const))('%s', (_slug, one) => {
    const access = one.access?.readVersions as Access | undefined;
    expect(access, 'without a rule Payload lets in everybody who is signed in').toBeDefined();
    expect(ask(access, null)).toBe(false);
    expect(ask(access, learner)).toBe(false);
    // The contracts of the firm and the legal texts are the administrator's alone.
    expect(Boolean(ask(access, editor))).toBe(!['firmDocuments', 'legalTexts'].includes(one.slug));
  });
});
