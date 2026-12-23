'use server';

import { z } from 'zod';
import { isLocale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { askToBeTold } from '@/lib/programs-waitlist';
import { checkForAutomation, HONEYPOT_FIELD, STARTED_AT_FIELD } from './anti-spam';
import { emailSchema } from './schemas';
import type { FormState } from './state';

const schema = z.object({
  program: z.string().trim().min(1).max(120),
  locale: z.string().refine(isLocale),
  email: emailSchema,
});

export async function waitForProgram(_: FormState, formData: FormData): Promise<FormState> {
  const automation = checkForAutomation({
    honeypot: formData.get(HONEYPOT_FIELD)?.toString(),
    startedAt: formData.get(STARTED_AT_FIELD)?.toString(),
  });
  // A machine is told the same thing a person is told, and nothing is stored.
  if (automation.looksAutomated) return { status: 'success' };

  const parsed = schema.safeParse({
    program: formData.get('program'),
    locale: formData.get('locale'),
    email: formData.get('email'),
  });
  if (!parsed.success) return { status: 'error', errors: { email: 'emailInvalid' } };

  const { program: slug, email, locale } = parsed.data;
  const taken = await askToBeTold(await payloadClient(), {
    slug,
    email,
    locale: locale as 'sr' | 'en',
  });
  return taken ? { status: 'success' } : { status: 'error', message: 'errorBody' };
}
