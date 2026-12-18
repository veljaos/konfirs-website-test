import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { trustStore } from '@/lib/academy/documents/worker';
import { dan } from './format';
import { AddSigner } from './signers-actions';

/**
 * "Dozvoljeni potpisnici": whose signature we accept, and which roots we
 * check it against.
 *
 * Two lists, because they answer two different questions. The first is who
 * is allowed to sign a document: a certificate, added by uploading
 * something signed with it, matched by its SHA-256. The second is what the
 * signature is checked against: the certification authorities in
 * `documents/trust/`.
 *
 * No subject line is ever typed here. A Serbian qualified certificate's
 * subject carries the holder's personal number, and a personal number is
 * masked before it is written down anywhere.
 */
/**
 * The certificates that run out within thirty days.
 *
 * In a function of its own because reading the clock is not something a
 * component may do while it renders, and because thirty days is the one
 * number here worth being able to find.
 */
async function expiringSoon<T extends { active?: boolean | null; notAfter?: string | null }>(
  signers: T[],
): Promise<T[]> {
  const soon = Date.now() + 30 * 24 * 60 * 60 * 1000;
  return signers.filter(
    (one) => one.active !== false && one.notAfter && new Date(one.notAfter).getTime() < soon,
  );
}

export default async function Signers({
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
        <h1>Dozvoljeni potpisnici</h1>
        <p>Ko sme da potpiše dokument nije uredničko pitanje. Ova strana je za administratora.</p>
      </>,
    );
  }

  const found = await req.payload.find({
    collection: 'allowedSigners',
    sort: 'holder',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  const signers = found.docs as unknown as {
    id: number | string;
    holder: string;
    issuer?: string | null;
    notAfter?: string | null;
    active?: boolean | null;
    sha256: string;
  }[];

  const store = await trustStore();

  const expiring = await expiringSoon(signers);

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Dozvoljeni potpisnici</h1>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Sertifikati kojima verujemo kad potpišu dokument. Dodaju se otpremanjem bilo kog PDF-a koji
        je tim sertifikatom potpisan: čita se sertifikat, a ne dokument, i pamti se njegov otisak.
        Lični broj se zamenjuje oznakom pre nego što se bilo gde upiše.
      </p>

      {signers.length === 0 ? (
        <p
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '0.5rem',
            background: 'rgba(200,140,0,0.12)',
            maxWidth: '44rem',
          }}
        >
          <strong>Lista je prazna, pa nijedan potpisan dokument ne prolazi.</strong> Otpremite ispod
          jedan PDF koji ste potpisali u eUpravi, i jedan koji ste potpisali ličnom kartom.
        </p>
      ) : null}

      {expiring.length ? (
        <p
          style={{
            padding: '0.75rem 1rem',
            borderRadius: '0.5rem',
            background: 'rgba(200,140,0,0.12)',
            maxWidth: '44rem',
          }}
        >
          <strong>Istek na vidiku.</strong>{' '}
          {expiring.map((one) => `${one.holder} (do ${dan(one.notAfter)})`).join(', ')}. Obnovite
          sertifikat i dodajte ga ovde pre tog datuma.
        </p>
      ) : null}

      <AddSigner />

      {signers.length ? (
        <table style={{ width: '100%', marginTop: '2rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Vlasnik</th>
              <th style={{ padding: '0.5rem 0' }}>Izdavalac</th>
              <th style={{ padding: '0.5rem 0' }}>Važi do</th>
              <th style={{ padding: '0.5rem 0' }}>Stanje</th>
              <th style={{ padding: '0.5rem 0' }}>Otisak</th>
            </tr>
          </thead>
          <tbody>
            {signers.map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>
                  <a href={`/admin/collections/allowedSigners/${String(row.id)}`}>{row.holder}</a>
                </td>
                <td style={{ padding: '0.5rem 0' }}>{row.issuer ?? ''}</td>
                <td style={{ padding: '0.5rem 0' }}>{dan(row.notAfter)}</td>
                <td style={{ padding: '0.5rem 0' }}>
                  {row.active === false ? 'Van upotrebe' : 'U upotrebi'}
                </td>
                <td
                  style={{
                    padding: '0.5rem 0',
                    fontFamily: 'monospace',
                    fontSize: '0.8em',
                    wordBreak: 'break-all',
                  }}
                >
                  {row.sha256}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <h2 style={{ marginTop: '3rem' }}>Skladište poverenja</h2>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Sertifikaciona tela prema kojima se potpis proverava. Potpis koji se ne vezuje ni za jedno
        od njih se odbija, a vremenski žig koji se ne vezuje daje upozorenje, ne odbijanje.
      </p>
      {store.length ? (
        <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Subjekat</th>
              <th style={{ padding: '0.5rem 0' }}>Vrsta</th>
              <th style={{ padding: '0.5rem 0' }}>Važi do</th>
              <th style={{ padding: '0.5rem 0' }}>SHA-256</th>
            </tr>
          </thead>
          <tbody>
            {store.map((row) => (
              <tr key={row.sha256} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>{row.subject}</td>
                <td style={{ padding: '0.5rem 0' }}>
                  {row.kind === 'root' ? 'Koren' : 'Izdavalac'}
                </td>
                <td style={{ padding: '0.5rem 0' }}>{dan(row.notAfter)}</td>
                <td
                  style={{
                    padding: '0.5rem 0',
                    fontFamily: 'monospace',
                    fontSize: '0.8em',
                    wordBreak: 'break-all',
                  }}
                >
                  {row.sha256}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>Skladište nije dostupno: pogon za dokumente ne odgovara.</p>
      )}
    </div>,
  );
}
