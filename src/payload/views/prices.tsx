import type { AdminViewServerProps } from 'payload';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, isEditor, type Role } from '@/lib/access';
import { priceSheet } from '@/lib/prices/sheet';
import { indexable } from '@/lib/seo/indexable';
import { PriceSheetTable } from './prices-table';

/**
 * "Cene": every price of everything on one screen.
 *
 * Payload's own list edits one row at a time, which is right for a text and
 * hopeless for forty amounts. This one is typed into like a spreadsheet.
 */
export default async function PricesView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  const user = req.user as unknown as { id: string | number; roles?: Role[] | null } | null;
  const allowed = isEditor(user);
  const sheet = allowed ? await priceSheet(req.payload) : null;
  const only = typeof searchParams?.stavka === 'string' ? searchParams.stavka : null;

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <h1 style={{ marginBottom: '0.5rem' }}>Cene</h1>
        {sheet ? (
          <PriceSheetTable sheet={sheet} only={only} canSave={isAdmin(user)} open={indexable()} />
        ) : (
          <p>Ovu stranu vide samo urednici.</p>
        )}
      </Gutter>
    </DefaultTemplate>
  );
}
