import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isEditor, type Role } from '@/lib/access';
import { StatementForm } from './statement-form';

/**
 * "Izvod": reading a bank statement into the payment queue.
 *
 * Typing a payment in by hand is the main way, and it is one screen in the
 * Uplate collection. This is for the day the statement has thirty rows on
 * it: the file goes in, the account says how to read it, and every row that
 * matches a pro forma is settled on the spot.
 */
export default async function Statement({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as { id: string | number; roles?: Role[] | null } | null;

  const accounts = isEditor(user)
    ? await req.payload.find({
        collection: 'bankAccounts',
        limit: 50,
        depth: 0,
        sort: '-inUseFrom',
        overrideAccess: true,
      })
    : { docs: [] };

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
        <h1 style={{ marginBottom: '0.25rem' }}>Uvoz izvoda</h1>
        {isEditor(user) ? (
          <>
            <p style={{ opacity: 0.7, marginTop: 0 }}>
              A CSV or XLSX from the bank. Which column holds what is saved on the account, so a new
              bank is a mapping and not new code. Every row is matched the same way a payment typed
              in by hand is: the reference first, then the amount and the PIB.
            </p>
            <StatementForm
              accounts={(
                accounts.docs as unknown as { id: number; number: string; bank: string }[]
              ).map((row) => ({ id: row.id, label: `${row.bank} · ${row.number}` }))}
            />
          </>
        ) : (
          <p>Ova strana je za zaposlene.</p>
        )}
      </Gutter>
    </DefaultTemplate>
  );
}
