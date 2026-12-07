import { describe, expect, it } from 'vitest';
import { signInThroughOurFlow } from '../sign-in';

type Args = Parameters<typeof signInThroughOurFlow>[0];

const call = (context: Record<string, unknown>, roles: string[] = ['member']) =>
  signInThroughOurFlow({
    context,
    user: { id: 1, email: 'ko@primer.rs', roles },
  } as unknown as Args);

describe('who may sign in without our flow', () => {
  it('lets our own flow through', () => {
    expect(call({ konfirsAuthFlow: true })).toMatchObject({ email: 'ko@primer.rs' });
  });

  it('refuses a member, who would otherwise skip the second factor', () => {
    expect(() => call({})).toThrow(/\/nalog\/prijava/);
  });

  it('refuses staff', () => {
    expect(() => call({}, ['admin'])).toThrow(/\/nalog\/prijava/);
    expect(() => call({}, ['editor'])).toThrow(/\/nalog\/prijava/);
  });

  it('is not fooled by a value a request could carry', () => {
    // The flag is passed in process by the server action. A string, a one or
    // anything else a body or a header could become is not it.
    for (const value of ['true', 1, {}, [], 'konfirsAuthFlow']) {
      expect(() => call({ konfirsAuthFlow: value })).toThrow(/\/nalog\/prijava/);
    }
  });

  it('refuses with 403, not 500', () => {
    try {
      call({});
      expect.unreachable('it should have thrown');
    } catch (error) {
      expect((error as { status?: number }).status).toBe(403);
    }
  });
});
