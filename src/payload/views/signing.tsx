import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { SigningActions } from './signing-actions';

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
        <h1>Documents to sign</h1>
        <p>This page is for administrators.</p>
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

  const rows = queued.docs as unknown as {
    id: number;
    number: string;
    kind: string;
    holderName: string;
    issuedOn?: string | null;
  }[];

  return frame(
    <div style={{ paddingBottom: '4rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Documents to sign</h1>
      <p style={{ opacity: 0.7, marginTop: 0, maxWidth: '44rem' }}>
        Download the ZIP, sign the files on your own computer with your card in Liro Bridge, and
        upload the ZIP back. Each file is checked on the way in: the signature has to cover the
        whole document, the signer has to be the certificate set in Akademija settings, and the
        content has to be the document we drew. Only then does the learner get it.
      </p>

      <SigningActions count={rows.length} />

      {rows.length ? (
        <table style={{ width: '100%', marginTop: '2rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left' }}>
              <th style={{ padding: '0.5rem 0' }}>Number</th>
              <th style={{ padding: '0.5rem 0' }}>Kind</th>
              <th style={{ padding: '0.5rem 0' }}>Holder</th>
              <th style={{ padding: '0.5rem 0' }}>Issued on</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid rgba(128,128,128,0.3)' }}>
                <td style={{ padding: '0.5rem 0' }}>
                  <a href={`/admin/collections/certificates/${row.id}`}>{row.number}</a>
                </td>
                <td style={{ padding: '0.5rem 0' }}>{row.kind}</td>
                <td style={{ padding: '0.5rem 0' }}>{row.holderName}</td>
                <td style={{ padding: '0.5rem 0' }}>{row.issuedOn ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ marginTop: '2rem' }}>Nothing is waiting for a signature.</p>
      )}

      {failed.docs.length ? (
        <>
          <h2 style={{ marginTop: '2.5rem' }}>Would not draw</h2>
          <p style={{ opacity: 0.7, marginTop: 0 }}>
            These never reached the queue. The message is the document engine&rsquo;s own.
          </p>
          <ul>
            {(failed.docs as unknown as { id: number; number: string; renderError?: string }[]).map(
              (row) => (
                <li key={row.id}>
                  <a href={`/admin/collections/certificates/${row.id}`}>{row.number}</a>:{' '}
                  {row.renderError ?? 'no message'}
                </li>
              ),
            )}
          </ul>
        </>
      ) : null}
    </div>,
  );
}
