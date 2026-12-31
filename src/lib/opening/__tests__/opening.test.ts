import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

const { missingOnServer, printed } = await import('..');

const READY = {
  DATABASE_URI: 'postgres://x',
  PAYLOAD_SECRET: 'x'.repeat(40),
  NEXT_PUBLIC_ROOT_DOMAIN: 'konfirs.com',
  COOKIE_DOMAIN: '.konfirs.com',
  RESEND_API_KEY: 'x',
  EMAIL_FROM: 'x',
  EMAIL_OFFICE: 'x',
  LIRO_FOLIO_API_KEY: 'x',
  AKADEMIJA_DOCUMENTS_API_KEY: 'x',
  AKADEMIJA_NUMBER_KEY: 'x',
  WEBAUTHN_RP_ID: 'konfirs.com',
  WEBAUTHN_ORIGINS: 'https://konfirs.com',
  KONFIRS_INDEXABLE: 'true',
};

describe('what is missing before the opening', () => {
  it('is nothing that stops it once the server is ready', () => {
    expect(missingOnServer(READY).filter((one) => one.must)).toEqual([]);
  });
  it('names the key and never its value', () => {
    const list = missingOnServer({ ...READY, RESEND_API_KEY: '', EMAIL_FROM: 'tajna-vrednost' });
    expect(printed(list)).toContain('RESEND_API_KEY');
    expect(printed(list)).not.toContain('tajna-vrednost');
  });
  it('takes the example values for missing ones', () => {
    const list = missingOnServer({
      ...READY,
      PAYLOAD_SECRET: 'change-me-in-production',
      NEXT_PUBLIC_ROOT_DOMAIN: 'konfirs.localhost',
      KONFIRS_INDEXABLE: '',
    });
    expect(list.filter((one) => one.must)).toHaveLength(3);
  });
});
