'use server';

import { acceptedNow } from '@/lib/legal/store';
import { whatsApp } from '@/lib/payload/queries';
import { headers } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { relationIds } from '@/lib/payload/ids';
import { deliver, officeAddress } from '@/lib/email/transport';
import {
  calculatorResultEmail,
  confirmationEmail,
  newsletterOptInEmail,
  officeNotificationEmail,
} from '@/lib/email/templates';
import { track } from '@/lib/events/track';
import { siteOrigin, type SiteKey } from '@/lib/site';
import { checkForAutomation, HONEYPOT_FIELD, STARTED_AT_FIELD } from './anti-spam';
import { readAnswers, sentOf } from './guided';
import { guidedForm } from './guided.server';
import { leadRows, type LeadRow } from './lead-rows';
import { isLeadKind, type LeadKind } from './kinds';
import { checkPib } from './pib';
import {
  calculatorResultSchema,
  guidedLeadSchema,
  newsletterSchema,
  resultRowsSchema,
  schemaForKind,
} from './schemas';
import type { FormState } from './state';

/** Fields a form may send more than once; they arrive as a list, not a string. */
const MANY = new Set(['uploadIds', 'problems']);

function toObject(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (key === HONEYPOT_FIELD || key === STARTED_AT_FIELD) continue;
    if (typeof value !== 'string') continue;
    if (MANY.has(key)) {
      const existing = Array.isArray(out[key]) ? (out[key] as string[]) : [];
      if (value) existing.push(value);
      out[key] = existing;
      continue;
    }
    if (value !== '') out[key] = value;
  }
  return out;
}

/**
 * Every form on the platform ends up here. The shape of the answers differs by
 * kind, the handling does not: validate, store, tell the office, tell the
 * sender what happens next.
 */
export async function submitLead(_previous: FormState, formData: FormData): Promise<FormState> {
  const kindRaw = String(formData.get('kind') ?? '');
  if (!isLeadKind(kindRaw)) return { status: 'error', message: 'errorBody' };
  const kind: LeadKind = kindRaw;

  const automation = checkForAutomation({
    honeypot: formData.get(HONEYPOT_FIELD)?.toString(),
    startedAt: formData.get(STARTED_AT_FIELD)?.toString(),
  });

  // A machine is told the same thing a person is told, and nothing is stored.
  if (automation.looksAutomated) return { status: 'success' };

  const raw = toObject(formData);
  // The questions are read as they stand now, in Serbian: that is what the
  // office reads, whichever language they were asked in.
  const guided = formData.get('guided') ? await guidedForm(kind, DEFAULT_LOCALE) : null;
  const said = guided ? readAnswers(guided, sentOf(formData)) : null;
  const parsed = (guided ? guidedLeadSchema : schemaForKind(kind)).safeParse(raw);

  if (!parsed.success || Object.keys(said?.errors ?? {}).length) {
    const errors: Record<string, string> = { ...said?.errors };
    for (const issue of parsed.error?.issues ?? []) {
      const field = issue.path.join('.') || 'form';
      errors[field] = issue.message === 'pibInvalid' ? 'pibInvalid' : 'fieldInvalid';
    }
    if (errors.email) errors.email = 'emailInvalid';
    return {
      status: 'error',
      errors,
      message: 'errorTitle',
      ...(guided && { sent: sentOf(formData) }),
    };
  }

  const values = parsed.data as Record<string, unknown>;
  const site = (values.site as SiteKey) ?? 'www';

  if (kind === 'newsletter') {
    const signup = newsletterSchema.parse(values);
    await subscribeToNewsletter(signup.email, site, signup.sourceUrl ?? null);
    await track({
      kind: 'form_submitted',
      site,
      path: signup.sourceUrl ?? undefined,
      meta: { kind },
    });
    return { status: 'success' };
  }

  if (kind === 'kalkulator') return sendCalculatorResult(values);

  const payload = await payloadClient();
  const headerList = await headers();
  const pib = typeof values.pib === 'string' ? checkPib(values.pib) : null;

  const answers: Record<string, unknown> = { ...values, ...(said && { answers: said.answers }) };
  delete answers.kind;
  delete answers.site;
  if (pib) answers.pibChecksumOk = pib.checksumOk;

  const uploadIds = relationIds(values.uploadIds);

  const lead = await payload.create({
    collection: 'leads',
    data: {
      kind,
      site,
      name: String(values.name),
      email: String(values.email),
      company: typeof values.company === 'string' ? values.company : undefined,
      pib: pib?.normalised || undefined,
      message: typeof values.message === 'string' ? values.message : undefined,
      payload: answers,
      files: uploadIds.length ? uploadIds : undefined,
      status: 'new',
      sourceUrl: typeof values.sourceUrl === 'string' ? values.sourceUrl : undefined,
      utm: readUtm(headerList.get('referer')),
      consentAt: new Date().toISOString(),
      acceptedTexts: await acceptedNow(payload, ['obrada-podataka-o-licnosti']),
      newsletterOptIn: Boolean(values.newsletterOptIn),
    },
    overrideAccess: true,
    context: { skipRevalidate: true },
  });

  if (uploadIds.length) {
    await Promise.all(
      uploadIds.map((id) =>
        payload
          .update({
            collection: 'privateUploads',
            id,
            data: { lead: lead.id },
            overrideAccess: true,
            context: { skipRevalidate: true },
          })
          .catch(() => undefined),
      ),
    );
  }

  const files = await filesOf(uploadIds);
  const rows = leadRows(answers);

  const office = officeNotificationEmail({
    kind,
    subject: guided?.mailSubject,
    leadId: lead.id,
    adminUrl: `${siteOrigin('www')}/admin/collections/leads/${lead.id}`,
    rows,
    fileLinks: files.map((file) => ({
      name: file.filename,
      url: `${siteOrigin('www')}/admin/collections/privateUploads/${file.id}`,
    })),
    sourceUrl: typeof values.sourceUrl === 'string' ? values.sourceUrl : null,
  });

  await deliver({
    to: officeAddress(),
    subject: office.subject,
    html: office.html,
    text: office.text,
    replyTo: String(values.email),
    tag: `lead-${kind}`,
  });

  const confirmation = confirmationEmail({
    kind,
    name: String(values.name),
    rows,
    fileNames: files.map((file) => file.filename),
    whatsapp: await whatsApp(),
  });

  await deliver({
    to: String(values.email),
    subject: confirmation.subject,
    html: confirmation.html,
    text: confirmation.text,
    tag: `confirm-${kind}`,
  });

  if (values.newsletterOptIn) {
    await subscribeToNewsletter(String(values.email), site, null).catch(() => undefined);
  }

  await track({
    kind: 'form_submitted',
    site,
    path: typeof values.sourceUrl === 'string' ? values.sourceUrl : undefined,
    meta: { kind, leadId: lead.id, files: files.length },
  });

  // The questionnaire is the only conversion on konfirs.com, so it is also
  // counted under its own name, with what the offer will have to answer:
  // who is asking, how big they are, and what they came for.
  if (kind === 'intake') {
    await track({
      kind: 'upitnik_submitted',
      site,
      path: typeof values.sourceUrl === 'string' ? values.sourceUrl : undefined,
      meta: {
        entity: typeof values.entity === 'string' ? values.entity : 'doo',
        employees: typeof values.employees === 'string' ? values.employees : null,
        need: typeof values.need === 'string' ? values.need : null,
        files: files.length,
      },
    });
  }

  return { status: 'success', reference: String(lead.id) };
}

/**
 * "Send me this result." The figures come from the browser as the shell
 * rendered them, so the e-mail and the screen cannot disagree; they are
 * re-validated here all the same, because anything posted from a browser is
 * a claim and not a fact.
 */
async function sendCalculatorResult(values: Record<string, unknown>): Promise<FormState> {
  const request = calculatorResultSchema.parse(values);

  let rows: LeadRow[] = [];
  try {
    rows = resultRowsSchema.parse(JSON.parse(request.result));
  } catch {
    return { status: 'error', message: 'errorBody' };
  }
  if (!rows.length) return { status: 'error', message: 'errorBody' };

  const url =
    request.sourceUrl && request.sourceUrl.startsWith(siteOrigin(request.site))
      ? request.sourceUrl
      : `${siteOrigin(request.site)}/kalkulatori/${request.calculator}`;

  const payload = await payloadClient();
  const lead = await payload.create({
    collection: 'leads',
    data: {
      kind: 'kalkulator',
      site: request.site,
      name: request.email.split('@')[0] ?? request.email,
      email: request.email,
      payload: {
        calculator: request.calculator,
        calculatorName: request.calculatorName,
        year: request.year,
        rows,
      },
      status: 'new',
      sourceUrl: request.sourceUrl,
      consentAt: new Date().toISOString(),
      acceptedTexts: await acceptedNow(payload, ['obrada-podataka-o-licnosti']),
      newsletterOptIn: false,
    },
    overrideAccess: true,
    context: { skipRevalidate: true },
  });

  const mail = calculatorResultEmail({
    calculatorName: request.calculatorName,
    year: request.year,
    rows,
    url,
  });

  await deliver({
    to: request.email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    tag: 'calculator-result',
  });

  await track({
    kind: 'calculator_used',
    site: request.site,
    path: request.sourceUrl,
    meta: { calculator: request.calculator, sentByEmail: true, year: request.year },
  });

  return { status: 'success', reference: String(lead.id) };
}

function readUtm(referer: string | null): Record<string, string> | undefined {
  if (!referer) return undefined;
  try {
    const url = new URL(referer);
    const out: Record<string, string> = {};
    for (const [key, value] of url.searchParams.entries()) {
      if (key.startsWith('utm_')) out[key] = value;
    }
    return Object.keys(out).length ? out : undefined;
  } catch {
    return undefined;
  }
}

async function filesOf(ids: number[]): Promise<{ id: string | number; filename: string }[]> {
  if (!ids.length) return [];
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'privateUploads',
    where: { id: { in: ids } },
    limit: 10,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs.map((doc) => ({
    id: (doc as { id: string | number }).id,
    filename: String((doc as { filename?: string }).filename ?? 'dokument'),
  }));
}

/**
 * Double opt-in. The address is stored with a token and nothing is sent to it
 * until the token comes back, so an address typed by somebody else never
 * receives anything.
 */
async function subscribeToNewsletter(
  email: string,
  site: SiteKey,
  sourceUrl: string | null,
): Promise<void> {
  const payload = await payloadClient();
  const token = randomBytes(24).toString('base64url');

  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });

  const current = existing.docs[0] as { id: string | number; newsletter?: boolean } | undefined;

  if (current) {
    if (current.newsletter) return;
    await payload.update({
      collection: 'users',
      id: current.id,
      data: { newsletterToken: token },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } else {
    await payload.create({
      collection: 'leads',
      data: {
        kind: 'newsletter',
        site,
        name: email.split('@')[0] ?? email,
        email,
        status: 'new',
        consentAt: new Date().toISOString(),
        acceptedTexts: await acceptedNow(payload, ['obrada-podataka-o-licnosti']),
        newsletterOptIn: true,
        sourceUrl: sourceUrl ?? undefined,
        payload: { newsletterToken: token },
      },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  }

  const confirmUrl = `${siteOrigin(site)}/api/newsletter/confirm?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
  const mail = newsletterOptInEmail(confirmUrl);
  await deliver({
    to: email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    tag: 'newsletter-optin',
  });
}
