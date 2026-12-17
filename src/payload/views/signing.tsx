import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { SigningActions } from './signing-actions';
import { CERTIFICATE_STATUS_LABELS, type CertificateStatus } from '@/lib/academy/model';
import { dan, VRSTA } from './format';

/**
 * "Za potpis": the documents waiting for Veljko's card.
 *
 * The page exists because the signature happens on a person's computer and
 * nowhere else. There is no button here that signs anything, and there never
 * will be: the server has no key and is not meant to have one.
 */
export default async function Signing({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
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

  if (!isAdmin(user)) {
    return frame(
      <>
        <h1>Dokumenti za potpis</h1>
        <p>Ova strana je samo za administratora.</p>
      </>,
    );
  }

  const queued = await req.payload.find({
    collection: 'certificates',
    where: { and: [{ status: { equals: 'queued' } }, { needsSignature: { equals: true } }] },
    sort: 'number',
    limit: 200,
    depth: 1,
    overrideAccess: true,
  });

  const failed = await req.payload.find({
    collection: 'certificates',
    where: { status: { equals: 'failed' } },
    sort: '-createdAt',
    limit: 20,
    depth: 0,
    overrideAccess: true,
  });

  // Every Potvrda somebody has asked for, and where it has got to. A
  // Sertifikat is issued by finishing a training and needs no such list; a
  // Potvrda is made because a person asked, so the asking is worth seeing.
  const requests = await req.payload.find({
    collection: 'certificates',
    where: { and: [{ kind: { equals: 'potvrda' } }, { requestedAt: { exists: true } }] },
    sort: '-requestedAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });

  const rows = queued.docs as unknown as {
    id: number;
    number: string;
    kind: string;
    holderName: string;
    issuedOn?: string | null;
  }[];

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Dokumenti za potpis</h1>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Preuzmite ZIP, potpišite fajlove u eUpravi, pa vratite potpisane nazad. Svaki fajl se
        proverava na ulazu: potpis mora da pokriva ceo dokument, potpisnik mora da bude sertifikat
        upisan u podešavanjima Akademije, i tekst na strani mora da bude onaj koji smo nacrtali. Tek
        tada dokument stiže do polaznika.
      </p>

      <SigningActions count={rows.length} />

      {rows.length ? (
        <table style={{ width: '100%', marginTop: '2rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Broj</th>
              <th style={{ padding: '0.5rem 0' }}>Vrsta</th>
              <th style={{ padding: '0.5rem 0' }}>Polaznik</th>
              <th style={{ padding: '0.5rem 0' }}>Izdato</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>
                  <a href={`/admin/collections/certificates/${row.id}`}>{row.number}</a>
                </td>
                <td style={{ padding: '0.5rem 0' }}>{VRSTA[row.kind] ?? row.kind}</td>
                <td style={{ padding: '0.5rem 0' }}>{row.holderName}</td>
                <td style={{ padding: '0.5rem 0' }}>{dan(row.issuedOn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ marginTop: '2rem' }}>Nijedan dokument ne čeka potpis.</p>
      )}

      <h2 style={{ marginTop: '2.5rem' }}>Zatražene potvrde</h2>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Potvrdu o završenoj obuci polaznik traži sa strane „Moje obuke”, kada mu zatreba za banku
        ili poslodavca. Crta je Liro Folio i odmah stiže u red iznad, na potpis.
      </p>
      {requests.docs.length ? (
        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Broj</th>
              <th style={{ padding: '0.5rem 0' }}>Polaznik</th>
              <th style={{ padding: '0.5rem 0' }}>Obuka</th>
              <th style={{ padding: '0.5rem 0' }}>Zatraženo</th>
              <th style={{ padding: '0.5rem 0' }}>Stanje</th>
            </tr>
          </thead>
          <tbody>
            {(
              requests.docs as unknown as {
                id: number;
                number: string;
                holderName?: string;
                courseTitle?: string;
                requestedAt?: string | null;
                status?: string;
              }[]
            ).map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>
                  <a href={`/admin/collections/certificates/${row.id}`}>{row.number}</a>
                </td>
                <td style={{ padding: '0.5rem 0' }}>{row.holderName}</td>
                <td style={{ padding: '0.5rem 0' }}>{row.courseTitle}</td>
                <td style={{ padding: '0.5rem 0' }}>{dan(row.requestedAt)}</td>
                <td style={{ padding: '0.5rem 0' }}>
                  {CERTIFICATE_STATUS_LABELS[(row.status ?? 'queued') as CertificateStatus]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ marginTop: '1rem' }}>Nijedna potvrda nije zatražena.</p>
      )}

      {failed.docs.length ? (
        <>
          <h2 style={{ marginTop: '2.5rem' }}>Nisu mogli da se nacrtaju</h2>
          <p style={{ opacity: 0.7, marginTop: 0 }}>
            Ovi nisu ni stigli u red. Poruka je od servisa koji crta dokumente.
          </p>
          <ul>
            {(failed.docs as unknown as { id: number; number: string; renderError?: string }[]).map(
              (row) => (
                <li key={row.id}>
                  <a href={`/admin/collections/certificates/${row.id}`}>{row.number}</a>:{' '}
                  {row.renderError ?? 'bez poruke'}
                </li>
              ),
            )}
          </ul>
        </>
      ) : null}
    </div>,
  );
}
