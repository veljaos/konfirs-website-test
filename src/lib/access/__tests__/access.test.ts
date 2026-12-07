import { describe, expect, it } from 'vitest';
import {
  accessVerdict,
  canAccess,
  canEditSite,
  hasActiveSubscription,
  subscriptionIsCurrent,
} from '../index';
import type { ViewerLike } from '../types';

const now = new Date('2027-03-15T10:00:00Z');

const member = (subs: ViewerLike['subscriptions'] = []): ViewerLike => ({
  id: 1,
  roles: ['member'],
  subscriptions: subs,
});

describe('subscriptionIsCurrent', () => {
  it('accepts an active subscription inside its dates', () => {
    expect(
      subscriptionIsCurrent(
        { status: 'active', validFrom: '2027-01-01', validUntil: '2027-12-31' },
        now,
      ),
    ).toBe(true);
  });

  it('accepts the last day itself', () => {
    expect(subscriptionIsCurrent({ status: 'active', validUntil: '2027-03-15' }, now)).toBe(true);
  });

  it('refuses one that has run out, not yet started, or is not active', () => {
    expect(subscriptionIsCurrent({ status: 'active', validUntil: '2027-03-14' }, now)).toBe(false);
    expect(subscriptionIsCurrent({ status: 'active', validFrom: '2027-04-01' }, now)).toBe(false);
    expect(subscriptionIsCurrent({ status: 'pending', validUntil: '2027-12-31' }, now)).toBe(false);
    expect(subscriptionIsCurrent({ status: 'cancelled', validUntil: '2027-12-31' }, now)).toBe(
      false,
    );
  });

  it('treats an open-ended active subscription as current', () => {
    expect(subscriptionIsCurrent({ status: 'active' }, now)).toBe(true);
  });
});

describe('canAccess', () => {
  it('lets anyone read public content', () => {
    expect(canAccess(null, { access: 'public' }, now)).toBe(true);
    expect(canAccess(null, {}, now)).toBe(true);
  });

  it('requires an account for e-mail level', () => {
    expect(canAccess(null, { access: 'email' }, now)).toBe(false);
    expect(canAccess(member(), { access: 'email' }, now)).toBe(true);
  });

  it('requires a current subscription for subscription level', () => {
    expect(canAccess(member(), { access: 'subscription' }, now)).toBe(false);
    expect(
      canAccess(
        member([{ status: 'active', validUntil: '2027-12-31' }]),
        { access: 'subscription' },
        now,
      ),
    ).toBe(true);
    expect(
      canAccess(
        member([{ status: 'expired', validUntil: '2026-12-31' }]),
        { access: 'subscription' },
        now,
      ),
    ).toBe(false);
  });

  it('lets staff read everything', () => {
    expect(canAccess({ id: 2, roles: ['editor'] }, { access: 'subscription' }, now)).toBe(true);
    expect(canAccess({ id: 3, roles: ['admin'] }, { access: 'subscription' }, now)).toBe(true);
  });
});

describe('accessVerdict', () => {
  it('says which door is shut', () => {
    expect(accessVerdict(null, { access: 'email' }, now)).toEqual({
      allowed: false,
      reason: 'login-required',
    });
    expect(accessVerdict(member(), { access: 'subscription' }, now)).toEqual({
      allowed: false,
      reason: 'subscription-required',
    });
    expect(accessVerdict(member(), { access: 'email' }, now)).toEqual({ allowed: true });
  });
});

describe('hasActiveSubscription', () => {
  it('is false without a viewer', () => {
    expect(hasActiveSubscription(null, now)).toBe(false);
  });
});

describe('canEditSite', () => {
  it('limits an editor to their sites and lets an admin anywhere', () => {
    expect(canEditSite({ id: 1, roles: ['editor'], sites: ['www'] }, 'www')).toBe(true);
    expect(canEditSite({ id: 1, roles: ['editor'], sites: ['www'] }, 'liro')).toBe(false);
    expect(canEditSite({ id: 1, roles: ['editor'], sites: [] }, 'liro')).toBe(true);
    expect(canEditSite({ id: 1, roles: ['admin'] }, 'liro')).toBe(true);
    expect(canEditSite({ id: 1, roles: ['member'] }, 'www')).toBe(false);
  });
});
