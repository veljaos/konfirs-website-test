'use server';

import { payloadClient } from '@/lib/payload/client';
import { findByMb, readCompanyKey } from './companies';
import { companySummary, isActive, statusName } from './format';

/**
 * What the first step of the questionnaire learns from a number.
 *
 * `found` fills the confirmation card. `not-found` and `pib` both mean the
 * same thing to the visitor — type the company's name — but they are told
 * apart here so each can say why, and `pib` is the common one: APR's open
 * data has no tax numbers in it at all.
 */
export type CompanyLookup =
  | {
      status: 'found';
      mb: string;
      name: string;
      summary: string;
      status_label: string;
      active: boolean;
    }
  | { status: 'not-found'; mb: string }
  | { status: 'pib'; pib: string }
  | { status: 'invalid' };

export async function lookupCompany(raw: string): Promise<CompanyLookup> {
  const key = readCompanyKey(raw ?? '');
  if (key.kind === 'unknown') return { status: 'invalid' };
  if (key.kind === 'pib') return { status: 'pib', pib: key.value };

  const payload = await payloadClient();
  const company = await findByMb(payload, key.value);
  if (!company) return { status: 'not-found', mb: key.value };

  return {
    status: 'found',
    mb: company.mb,
    name: company.name,
    summary: companySummary(company),
    status_label: statusName(company.status),
    active: isActive(company.status),
  };
}
