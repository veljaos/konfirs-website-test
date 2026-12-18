import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { PageHeading } from '@/components/content/page-heading';
import { currentViewer } from '@/lib/auth/viewer';
import { LEAD_KIND_META, type LeadKind } from '@/lib/forms/kinds';
import { formatDateTime } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { accountContext } from '../_lib';

export const dynamic = 'force-dynamic';

/**
 * Everything this reader has sent us, and where each of it stands.
 *
 * A lead is found by the account it is tied to and by the address it was
 * sent from, because most of them are sent before anybody opens an account.
 * Only the four statuses a sender can act on are shown as words; what we
 * called it internally is not their business.
 */
export default async function InquiriesPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) redirect(`${localePath('/nalog/prijava', locale)}?dalje=%2Fnalog%2Fupiti`);

  const t = await getTranslations('inquiries');
  const account = await getTranslations('account');
  const payload = await payloadClient();

  const found = await payload.find({
    collection: 'leads',
    where: {
      or: [{ user: { equals: viewer.id } }, { email: { equals: viewer.email } }],
    },
    sort: '-createdAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });

  const leads = found.docs as unknown as RawLead[];

  return (
    <div className="section">
      <div className="container-site">
        <PageHeading size="app">{account('inquiries')}</PageHeading>
        <p className="mt-4 measure text-ink-body">{t('intro')}</p>

        {leads.length === 0 ? (
          <Alert tone="info" className="mt-8 max-w-prose">
            <p>{t('empty')}</p>
          </Alert>
        ) : (
          <ul className="mt-8 flex flex-col">
            {leads.map((lead) => (
              <li key={String(lead.id)} className="border-b border-border py-5 last:border-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <p className="font-medium">{labelOf(lead.kind)}</p>
                  <p className="text-sm text-ink-body tabular-nums">
                    {lead.createdAt ? formatDateTime(lead.createdAt, locale) : ''}
                  </p>
                </div>
                <p className="mt-1 text-sm text-ink-body">
                  {t(`statuses.${lead.status ?? 'new'}`)}
                  {lead.answeredAt
                    ? ` · ${t('answeredAt', { date: formatDateTime(lead.answeredAt, locale) })}`
                    : ''}
                </p>
                {lead.message ? (
                  <p className="mt-3 measure whitespace-pre-line">{shorten(lead.message)}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        <p className="mt-12 measure text-sm text-ink-body">{t('writtenOnly')}</p>

        <p className="mt-6">
          <Link
            href={localePath('/nalog', locale)}
            className="text-accent-text underline underline-offset-4"
          >
            {account('overview')}
          </Link>
        </p>
      </div>
    </div>
  );
}

/** The kind as the sender would name it, not as the admin column does. */
function labelOf(kind: string | undefined): string {
  if (!kind) return '';
  const meta = LEAD_KIND_META[kind as LeadKind];
  return meta?.label ?? kind;
}

function shorten(message: string): string {
  const trimmed = message.trim();
  return trimmed.length > 400 ? `${trimmed.slice(0, 400)}…` : trimmed;
}

interface RawLead {
  id?: number | string;
  kind?: string;
  status?: string;
  message?: string | null;
  createdAt?: string;
  answeredAt?: string | null;
}

export const metadata: Metadata = { robots: { index: false, follow: false } };
