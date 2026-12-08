import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { reportSummary, type ReportSummary } from '@/lib/reports/summary';

/**
 * One page of figures, inside the admin, for whoever runs the business.
 *
 * It is English, like the rest of the admin, and it counts only rows this
 * site wrote itself. Visits belong to Umami: a page that puts an aggregate
 * visit count next to a row count invites somebody to read one as the other
 * and conclude something false about a month.
 *
 * Admins only. An editor can already see the collections they are allowed to
 * see; a total across all of them is a different thing to know.
 */
export default async function Reports({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;

  if (!isAdmin(user)) {
    return (
      <DefaultTemplate
        i18n={req.i18n}
        locale={initPageResult.locale}
        params={params}
        payload={req.payload}
        permissions={initPageResult.permissions}
        searchParams={searchParams}
        user={req.user ?? undefined}
        visibleEntities={visibleEntities}
      >
        <Gutter>
          <h1>Reports</h1>
          <p>This page is for administrators.</p>
        </Gutter>
      </DefaultTemplate>
    );
  }

  const summary = await reportSummary(req.payload);

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <ReportBody summary={summary} />
      </Gutter>
    </DefaultTemplate>
  );
}

function ReportBody({ summary }: { summary: ReportSummary }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', paddingBottom: '4rem' }}>
      <header>
        <h1 style={{ marginBottom: '0.25rem' }}>Reports</h1>
        <p style={{ opacity: 0.7, margin: 0 }}>
          Counted {new Date(summary.generatedAt).toISOString().replace('T', ' ').slice(0, 16)} UTC.
          Recent means the last {summary.days} days. Visits are in Umami, not here.
        </p>
      </header>

      {summary.empty ? (
        <p>
          Nothing has come in yet. The figures below are real counts, so they stay at zero until
          somebody fills in a form or places an order.
        </p>
      ) : null}

      <section>
        <h2>Enquiries</h2>
        <Figures
          rows={[
            ['All time', summary.leads.total],
            [`Last ${String(summary.days)} days`, summary.leads.recent],
            ['Waiting for an answer', summary.leads.open],
          ]}
        />
        <Table caption="By status" rows={summary.leads.byStatus} />
        <Table caption="By form" rows={summary.leads.byKind} />
        <Table caption="By host" rows={summary.leads.bySite} />
      </section>

      <section>
        <h2>Orders</h2>
        <Figures
          rows={[
            ['Pro formas issued', summary.orders.issued],
            ['Paid', summary.orders.paid],
            ['Cancelled', summary.orders.cancelled],
            ['Issued, unpaid (RSD)', summary.orders.unpaidValue],
            ['Paid (RSD)', summary.orders.paidValue],
          ]}
        />
      </section>

      <section>
        <h2>Subscriptions</h2>
        <Figures
          rows={[
            ['Active', summary.subscriptions.active],
            ['Waiting for payment', summary.subscriptions.pending],
            ['Expired', summary.subscriptions.expired],
            ['Cancelled', summary.subscriptions.cancelled],
          ]}
        />
      </section>

      <section>
        <h2>People</h2>
        <Figures
          rows={[
            ['Accounts', summary.people.accounts],
            ['Newsletter consent', summary.people.newsletter],
            ['Tracking consent', summary.people.trackingConsent],
            ['Second factor enrolled', summary.people.secondFactor],
          ]}
        />
      </section>

      <section>
        <h2>Data from outside</h2>
        <p style={{ opacity: 0.7, marginTop: 0 }}>
          Both of these are imported on a schedule and read from our own database, never fetched
          while a visitor waits. A date that has stopped moving means the job is failing: its runs
          are under Jobs.
        </p>
        <Figures
          rows={[
            ['Companies in the register', summary.external.apr?.rows ?? 0],
            ['Exchange-rate lists stored', summary.external.rates?.lists ?? 0],
          ]}
        />
        <Table
          caption="As of"
          rows={[
            {
              key: `APR register, cut-off ${summary.external.apr?.snapshot ?? 'not imported yet'}`,
              count: summary.external.apr?.rows ?? 0,
            },
            {
              key: `Exchange rates, newest list ${
                summary.external.rates?.latest ?? 'none stored yet'
              }`,
              count: summary.external.rates?.lists ?? 0,
            },
          ]}
        />
      </section>

      <section>
        <h2>Content</h2>
        <p style={{ opacity: 0.7, marginTop: 0 }}>
          Published rows only, split in two: ready means no placeholder note on it. A row with a
          note is live but kept out of the sitemap and out of search until the note goes, so it is
          not content a reader will find.
        </p>
        <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: '36rem' }}>
          <thead>
            <tr>
              <Th>Collection</Th>
              <Th align="right">Ready</Th>
              <Th align="right">Placeholder</Th>
            </tr>
          </thead>
          <tbody>
            {summary.content.map((row) => (
              <tr key={row.collection}>
                <Td>{row.collection}</Td>
                <Td align="right">{row.ready}</Td>
                <Td align="right">{row.placeholder}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Figures({ rows }: { rows: [string, number][] }) {
  return (
    <dl
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))',
        gap: '1rem',
        margin: '1rem 0 1.5rem',
      }}
    >
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt style={{ opacity: 0.7, fontSize: '0.85rem' }}>{label}</dt>
          <dd style={{ margin: 0, fontSize: '1.6rem', fontVariantNumeric: 'tabular-nums' }}>
            {value.toLocaleString('sr-RS')}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Table({ caption, rows }: { caption: string; rows: { key: string; count: number }[] }) {
  if (rows.length === 0) return null;

  return (
    <table style={{ borderCollapse: 'collapse', marginBottom: '1.5rem', minWidth: '18rem' }}>
      <caption style={{ textAlign: 'left', opacity: 0.7, paddingBottom: '0.25rem' }}>
        {caption}
      </caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <Td>{row.key}</Td>
            <Td align="right">{row.count}</Td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Th({ children, align = 'left' }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <th
      style={{
        textAlign: align,
        padding: '0.35rem 1rem 0.35rem 0',
        borderBottom: '1px solid currentColor',
        opacity: 0.7,
        fontWeight: 500,
      }}
    >
      {children}
    </th>
  );
}

function Td({ children, align = 'left' }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <td
      style={{
        textAlign: align,
        padding: '0.35rem 1rem 0.35rem 0',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {children}
    </td>
  );
}
