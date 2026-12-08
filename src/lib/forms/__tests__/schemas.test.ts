import { describe, expect, it } from 'vitest';
import { checkForAutomation, MIN_FILL_MS } from '../anti-spam';
import { intakeSchema, newsletterSchema, schemaForKind, shortLeadSchema } from '../schemas';

const base = {
  kind: 'contact' as const,
  site: 'www' as const,
  name: 'Milica Jovanović',
  email: 'milica@primer.rs',
  consent: 'on' as const,
};

describe('shortLeadSchema', () => {
  it('accepts a filled short form', () => {
    const parsed = shortLeadSchema.parse({ ...base, message: 'Treba mi ponuda za knjigovodstvo.' });
    expect(parsed.email).toBe('milica@primer.rs');
    expect(parsed.consent).toBe(true);
    expect(parsed.newsletterOptIn).toBe(false);
  });

  it('refuses a form without consent or without an address', () => {
    expect(() =>
      shortLeadSchema.parse({ ...base, consent: undefined, message: 'Zdravo svima' }),
    ).toThrow();
    expect(() =>
      shortLeadSchema.parse({ ...base, email: 'nije-adresa', message: 'Zdravo svima' }),
    ).toThrow();
  });

  it('trims the tax number down to digits and refuses a short one', () => {
    const parsed = shortLeadSchema.parse({
      ...base,
      pib: '100 002 887',
      message: 'Pitanje o PDV-u.',
    });
    expect(parsed.pib).toBe('100002887');
    expect(() =>
      shortLeadSchema.parse({ ...base, pib: '12345', message: 'Pitanje o PDV-u.' }),
    ).toThrow();
  });

  it('has no telephone field', () => {
    const parsed = shortLeadSchema.parse({ ...base, message: 'Pitanje.', phone: '060' } as never);
    expect('phone' in parsed).toBe(false);
  });
});

describe('intakeSchema', () => {
  it('needs only the contact step', () => {
    const parsed = intakeSchema.parse({ ...base, kind: 'intake' });
    expect(parsed.company).toBeUndefined();
    expect(parsed.problems).toBeUndefined();
    expect(parsed.uploadIds).toBeUndefined();
  });

  it('keeps the answers it is given', () => {
    const parsed = intakeSchema.parse({
      ...base,
      kind: 'prelazak',
      company: 'Primer d.o.o.',
      registryNumber: '08774633',
      mb: '08774633',
      employees: '6-20',
      need: 'prelazak',
      vatStatus: 'registered',
      problems: ['ne-dobijam-odgovore', 'kazne-i-rokovi'],
      uploadIds: ['u1', 'u2'],
    });
    expect(parsed.employees).toBe('6-20');
    expect(parsed.mb).toBe('08774633');
    expect(parsed.problems).toEqual(['ne-dobijam-odgovore', 'kazne-i-rokovi']);
    expect(parsed.uploadIds).toEqual(['u1', 'u2']);
  });

  it('refuses a registration number that is not eight digits', () => {
    expect(() => intakeSchema.parse({ ...base, kind: 'intake', mb: '1234567' })).toThrow();
  });
});

describe('newsletterSchema', () => {
  it('takes an address and a consent and nothing else', () => {
    const parsed = newsletterSchema.parse({ email: 'a@b.rs', consent: 'on', site: 'www' });
    expect(parsed).toEqual({ email: 'a@b.rs', consent: true, site: 'www' });
  });
});

describe('schemaForKind', () => {
  it('routes each kind to the shape it uses', () => {
    expect(schemaForKind('newsletter')).toBe(newsletterSchema);
    expect(schemaForKind('intake')).toBe(intakeSchema);
    expect(schemaForKind('contact')).toBe(shortLeadSchema);
  });
});

describe('checkForAutomation', () => {
  it('catches a filled honeypot', () => {
    expect(checkForAutomation({ honeypot: 'http://spam' })).toEqual({
      looksAutomated: true,
      reason: 'honeypot',
    });
  });

  it('catches an instant submission', () => {
    const now = 1_000_000;
    expect(checkForAutomation({ startedAt: now - 200, now })).toEqual({
      looksAutomated: true,
      reason: 'too-fast',
    });
  });

  it('lets a person through', () => {
    const now = 1_000_000;
    expect(checkForAutomation({ startedAt: now - MIN_FILL_MS - 1, now })).toEqual({
      looksAutomated: false,
    });
    expect(checkForAutomation({})).toEqual({ looksAutomated: false });
  });
});
