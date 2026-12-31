import type { AdminViewServerProps } from 'payload';
import { cookies } from 'next/headers';
import { DefaultTemplate } from '@payloadcms/next/templates';
import { Gutter } from '@payloadcms/ui';
import { isAdmin, type Role } from '@/lib/access';
import { RECENT_COOKIE, readRecent } from '@/lib/auth/recent';
import { SERVICES } from '@/lib/connections/services';
import { rows, sourceOf, stateOf } from '@/lib/connections/store';
import { VAULT_CLOSED, vault } from '@/lib/connections/vault';
import { ConnectionsForm } from './connections-form';
import { trenutak } from './format';

/**
 * "Podešavanja, Veze i ključevi": SEF, NBS, the card and the fiscal receipt.
 *
 * What is drawn here never has a key in it. A field that holds one says that
 * it does, with the last four characters, who typed it and when.
 */
export default async function Connections({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const { req, visibleEntities } = initPageResult;
  const user = (req.user ?? null) as unknown as {
    id: string | number;
    roles?: Role[] | null;
    _sid?: string;
  } | null;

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

  if (!user || !isAdmin(user)) {
    return frame(
      <>
        <h1>Veze i ključevi</h1>
        <p>Ova strana je za administratora.</p>
      </>,
    );
  }

  const all = await rows(req.payload);
  const state = Object.fromEntries(
    Object.entries(stateOf(all, process.env)).map(([name, one]) => [
      name,
      { ...one, enteredAt: one.enteredAt ? trenutak(one.enteredAt) : '' },
    ]),
  );
  const sources = Object.fromEntries(
    SERVICES.map((service) => [service.id, sourceOf(service.id, all, process.env)]),
  );
  const until = readRecent(
    (await cookies()).get(RECENT_COOKIE)?.value,
    { user: String(user.id), session: user._sid ?? '' },
    req.payload.secret,
  );
  const safe = vault();

  return frame(
    <div style={{ paddingBottom: '4rem', maxWidth: '52rem' }}>
      <h1 style={{ marginBottom: '0.25rem' }}>Veze i ključevi</h1>
      <p style={{ opacity: 0.75, marginTop: 0 }}>
        Ključ se upisuje, a posle se više ne vidi. Ostaju poslednja četiri znaka, ko ga je upisao i
        kada. O svakoj izmeni stiže imejl. Upisano ovde važi ispred onoga što stoji u .env na
        serveru.
      </p>
      <ConnectionsForm
        services={SERVICES}
        state={state}
        sources={sources}
        confirmedUntil={until}
        closed={safe.open ? null : VAULT_CLOSED[safe.reason]}
      />
    </div>,
  );
}
