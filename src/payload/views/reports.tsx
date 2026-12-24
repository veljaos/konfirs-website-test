import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { dan, trenutak } from './format';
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
        <h1 style={{ marginBottom: '0.25rem' }}>Izveštaji</h1>
        <p style={{ opacity: 0.7, margin: 0 }}>
          Izbrojano {trenutak(summary.generatedAt)}. Skorašnje znači poslednjih {summary.days} dana.
          Posete su u Umamiju, ne ovde.
        </p>
      </header>

      {summary.empty ? (
        <p>
          Još ništa nije stiglo. Brojevi ispod su stvarni, pa ostaju na nuli dok neko ne popuni
          obrazac ili ne poruči.
        </p>
      ) : null}

      <section>
        <h2>Upiti</h2>
        <Figures
          rows={[
            ['Od početka', summary.leads.total],
            [`Poslednjih ${String(summary.days)} dana`, summary.leads.recent],
            ['Čeka odgovor', summary.leads.open],
          ]}
        />
        <Table caption="Po statusu" rows={summary.leads.byStatus} />
        <Table caption="Po obrascu" rows={summary.leads.byKind} />
        <Table caption="Po sajtu" rows={summary.leads.bySite} />
      </section>

      <section>
        <h2>Porudžbine</h2>
        <Figures
          rows={[
            ['Izdatih predračuna', summary.orders.issued],
            ['Plaćene', summary.orders.paid],
            ['Otkazane', summary.orders.cancelled],
            ['Izdato, neplaćeno (RSD)', summary.orders.unpaidValue],
            ['Plaćeno (RSD)', summary.orders.paidValue],
          ]}
        />
      </section>

      <section>
        <h2>Pretplate</h2>
        <Figures
          rows={[
            ['Aktivne', summary.subscriptions.active],
            ['Čeka uplatu', summary.subscriptions.pending],
            ['Istekle', summary.subscriptions.expired],
            ['Otkazane', summary.subscriptions.cancelled],
          ]}
        />
      </section>

      <section>
        <h2>Ljudi</h2>
        <Figures
          rows={[
            ['Nalozi', summary.people.accounts],
            ['Pristanak na vesti', summary.people.newsletter],
            ['Pristanak na praćenje', summary.people.trackingConsent],
            ['Sa drugim faktorom', summary.people.secondFactor],
          ]}
        />
      </section>

      <section>
        <h2>Podaci spolja</h2>
        <p style={{ opacity: 0.7, marginTop: 0 }}>
          Oba se preuzimaju po rasporedu i čitaju iz naše baze, nikad dok posetilac čeka. Datum koji
          se više ne pomera znači da posao ne uspeva: njegova pokretanja su u Poslovima.
        </p>
        <Figures
          rows={[
            ['Firmi u registru', summary.external.apr?.rows ?? 0],
            ['Sačuvanih kursnih lista', summary.external.rates?.lists ?? 0],
          ]}
        />
        <Table
          caption="Sa stanjem na dan"
          rows={[
            {
              key: `Registar APR, presek ${dan(summary.external.apr?.snapshot) || 'još nije preuzet'}`,
              count: summary.external.apr?.rows ?? 0,
            },
            {
              key: `Kursne liste, najnovija ${dan(summary.external.rates?.latest) || 'još nema nijedne'}`,
              count: summary.external.rates?.lists ?? 0,
            },
          ]}
        />
      </section>

      <section>
        <h2>Sadržaj</h2>
        <p style={{ opacity: 0.7, marginTop: 0 }}>
          Samo objavljeno. Napomena da tekst nije pročitan ne skriva stranu: i jedno i drugo je na
          sajtu, u pretrazi i u mapi sajta.
        </p>
        <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: '36rem' }}>
          <thead>
            <tr>
              <Th>Zbirka</Th>
              <Th align="right">Pročitano</Th>
              <Th align="right">Nije pročitano</Th>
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
