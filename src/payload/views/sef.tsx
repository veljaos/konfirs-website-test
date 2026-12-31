import Link from 'next/link';
import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isEditor, type Role } from '@/lib/access';
import { sefConnection } from '@/lib/connections/store';
import { formatRsd } from '@/lib/academy/invoices/money';
import { dan, trenutak } from './format';
import { SefActions, SendAgain } from './sef-actions';

/**
 * "Čeka slanje na SEF": the invoices that have not reached the system yet.
 *
 * A company registered in the system of electronic invoices must receive its
 * invoices there, and sending it a PDF instead is not a substitute. So an
 * invoice that cannot be sent is never quietly dropped: it is issued, marked
 * as belonging in SEF, and waits here where it can be seen, retried, or
 * uploaded by hand in the SEF web application.
 *
 * Without a key nothing can be sent at all, and the page says so in
 * the first line rather than showing an empty list.
 */
export default async function Sef({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;

  const frame = (children: React.ReactNode) => (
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
      <Gutter>{children}</Gutter>
    </DefaultTemplate>
  );

  if (!isEditor(user)) {
    return frame(
      <>
        <h1>Čeka slanje na SEF</h1>
        <p>Ova strana je za urednika i administratora.</p>
      </>,
    );
  }

  const waiting = await req.payload.find({
    collection: 'invoices',
    where: {
      and: [{ 'sef.required': { equals: true } }, { sentAt: { exists: false } }],
    },
    sort: 'number',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  const sent = await req.payload.find({
    collection: 'invoices',
    where: { 'sef.sentAt': { exists: true } },
    sort: '-sef.sentAt',
    limit: 25,
    depth: 0,
    overrideAccess: true,
  });

  type Row = {
    id: number | string;
    number: string;
    series: string;
    amountGross?: number | null;
    issuedOn?: string | null;
    sef?: {
      status?: string | null;
      sefId?: string | null;
      sentAt?: string | null;
      attempts?: number | null;
      lastError?: string | null;
      lastTriedAt?: string | null;
    } | null;
  };

  const rows = waiting.docs as unknown as Row[];
  const done = sent.docs as unknown as Row[];
  const sef = await sefConnection(req.payload);

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Čeka slanje na SEF</h1>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Kupac upisan u sistem elektronskih faktura fakturu dobija tamo, i PDF imejlom nije zamena za
        to. Zato se faktura izda i ovde čeka dok ne prođe. Ništa se ne šalje dvaput: broj fakture je
        i oznaka zahteva, pa isti broj uvek daje isti dokument u SEF-u.
      </p>

      {sef ? (
        <p style={{ opacity: 0.7 }}>
          Šaljemo na <code>{sef.host}</code>
          {sef.mode === 'production' ? ', pravi SEF.' : ', probni SEF.'}
        </p>
      ) : (
        <p
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '0.5rem',
            background: 'rgba(200,140,0,0.12)',
            maxWidth: '44rem',
          }}
        >
          <strong>SEF ključ nije podešen.</strong> Dok nije, ništa odavde ne može da se pošalje.
          Fakture ispod otvorite, preuzmite PDF i otpremite ih u SEF-u ručno, ili upišite ključ na
          strani <Link href="/admin/veze">Veze i ključevi</Link> pa pritisnite dugme.
        </p>
      )}

      <SefActions waiting={sef ? rows.length : 0} />

      {rows.length ? (
        <table style={{ width: '100%', marginTop: '2rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Broj</th>
              <th style={{ padding: '0.5rem 0' }}>Iznos</th>
              <th style={{ padding: '0.5rem 0' }}>Izdato</th>
              <th style={{ padding: '0.5rem 0' }}>Pokušaja</th>
              <th style={{ padding: '0.5rem 0' }}>Poslednja greška</th>
              <th style={{ padding: '0.5rem 0' }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>
                  <a href={`/admin/collections/invoices/${String(row.id)}`}>{row.number}</a>
                </td>
                <td style={{ padding: '0.5rem 0', fontVariantNumeric: 'tabular-nums' }}>
                  {formatRsd(Number(row.amountGross ?? 0), true)}
                </td>
                <td style={{ padding: '0.5rem 0' }}>{dan(row.issuedOn)}</td>
                <td style={{ padding: '0.5rem 0', fontVariantNumeric: 'tabular-nums' }}>
                  {String(row.sef?.attempts ?? 0)}
                </td>
                <td style={{ padding: '0.5rem 0', maxWidth: '24rem', opacity: 0.75 }}>
                  {(row.sef?.lastError ?? '').slice(0, 200)}
                </td>
                <td style={{ padding: '0.5rem 0' }}>
                  <SendAgain id={row.id} label="Pošaljite" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ marginTop: '2rem' }}>Nijedna faktura ne čeka slanje.</p>
      )}

      <h2 style={{ marginTop: '3rem' }}>Poslednje poslato</h2>
      {done.length ? (
        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Broj</th>
              <th style={{ padding: '0.5rem 0' }}>Oznaka u SEF-u</th>
              <th style={{ padding: '0.5rem 0' }}>Poslato</th>
              <th style={{ padding: '0.5rem 0' }} />
            </tr>
          </thead>
          <tbody>
            {done.map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>
                  <a href={`/admin/collections/invoices/${String(row.id)}`}>{row.number}</a>
                </td>
                <td style={{ padding: '0.5rem 0', fontVariantNumeric: 'tabular-nums' }}>
                  {row.sef?.sefId ?? ''}
                </td>
                <td style={{ padding: '0.5rem 0' }}>{trenutak(row.sef?.sentAt)}</td>
                <td style={{ padding: '0.5rem 0' }}>
                  <SendAgain id={row.id} label="Pošaljite ponovo" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Još ništa nije poslato kroz SEF.</p>
      )}
    </div>,
  );
}
