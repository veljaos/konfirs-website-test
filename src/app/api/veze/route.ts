import { NextResponse } from 'next/server';
import { cookies, headers } from 'next/headers';
import { getPayload, type Payload } from 'payload';
import config from '@payload-config';
import { isAdmin } from '@/lib/access';
import { checkLimit, clearFailures, recordFailure } from '@/lib/auth/attempts';
import { RECENT_COOKIE, RECENT_MINUTES, readRecent, signRecent } from '@/lib/auth/recent';
import { verifyTotp } from '@/lib/auth/totp';
import { checkConnection } from '@/lib/connections/check';
import {
  SERVICES,
  cleanAddress,
  fieldNamed,
  secretsSentTo,
  type ConnectionService,
} from '@/lib/connections/services';
import { clear, rows, write } from '@/lib/connections/store';
import { VAULT_CLOSED, vault } from '@/lib/connections/vault';
import { connectionChangedEmail } from '@/lib/email/templates';
import { deliver, officeAddress } from '@/lib/email/transport';
import { recordChange } from '@/payload/hooks/settings-log';

export const dynamic = 'force-dynamic';

const PRODUCTION =
  'Prelazite na pravi SEF. Od sada je svaka faktura prava: stiže kupcu i Poreskoj upravi, i ne može da se obriše. Da li ste sigurni?';

interface Who {
  id: number | string;
  email: string;
  name?: string | null;
  _sid?: string;
}

interface Sent {
  action?: 'confirm' | 'save' | 'remove' | 'mode' | 'check';
  code?: string;
  name?: string;
  value?: string;
  service?: string;
  sure?: boolean;
}

const answer = (body: object, status = 200) => NextResponse.json(body, { status });

/**
 * Everything the screen "Veze i ključevi" does.
 *
 * An administrator, with the second factor confirmed again in the last ten
 * minutes, for every action but the confirmation itself. Nothing in an
 * answer, in an error or in a log carries a value that was typed.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const head = await headers();
  const { user } = await payload.auth({ headers: head });
  if (!isAdmin(user as never)) {
    return answer({ message: 'Veze i ključeve menja samo administrator.' }, 403);
  }
  const who = user as unknown as Who;
  const session = who._sid ?? '';
  const secret = payload.secret;
  const sent = (await request.json().catch(() => ({}))) as Sent;
  const jar = await cookies();

  if (sent.action === 'confirm') {
    const until = await confirm(payload, who, String(sent.code ?? ''), head);
    if (typeof until === 'string') return answer({ message: until }, 400);
    const response = answer({ until });
    response.cookies.set(
      RECENT_COOKIE,
      signRecent({ user: String(who.id), session }, secret, Date.now()),
      {
        httpOnly: true,
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: RECENT_MINUTES * 60,
      },
    );
    return response;
  }

  const recent = readRecent(
    jar.get(RECENT_COOKIE)?.value,
    { user: String(who.id), session },
    secret,
    Date.now(),
  );
  if (!recent) {
    return answer(
      { confirm: true, message: 'Potvrdite još jednom kodom iz aplikacije za prijavu.' },
      401,
    );
  }

  try {
    switch (sent.action) {
      case 'save':
        return await save(payload, who, String(sent.name ?? ''), String(sent.value ?? ''));
      case 'remove':
        return await remove(payload, who, String(sent.name ?? ''));
      case 'mode':
        return await choose(payload, who, sent);
      case 'check':
        return answer(await checkConnection(payload, String(sent.service ?? '')));
      default:
        return answer({ message: 'Nepoznata radnja.' }, 400);
    }
  } catch {
    // The error itself is left out on purpose: what failed is known, and a
    // message from the database may quote the row it was given.
    console.error(`[connections] ${String(sent.action)} failed.`);
    return answer({ message: 'Nije uspelo. Ništa nije promenjeno.' }, 500);
  }
}

/** The code from the authenticator, good once. Answers until when, or why not. */
async function confirm(
  payload: Payload,
  who: Who,
  code: string,
  head: Headers,
): Promise<number | string> {
  const keys = {
    ip: head.get('x-forwarded-for')?.split(',')[0]?.trim() || head.get('x-real-ip'),
    account: who.email,
  };
  const limit = await checkLimit(payload, 'totp', keys);
  if (!limit.allowed) return 'Previše pokušaja. Sačekajte pa pokušajte ponovo.';

  const full = (await payload.findByID({
    collection: 'users',
    id: who.id,
    depth: 0,
    overrideAccess: true,
    showHiddenFields: true,
  })) as unknown as { totpSecret?: string | null; totpLastStep?: number | null };
  if (!full.totpSecret) return 'Ovaj nalog nema aplikaciju za prijavu. Podesite je u bezbednosti.';
  const result = verifyTotp(full.totpSecret, code, { lastAcceptedStep: full.totpLastStep });
  if (!result.valid) {
    await recordFailure(payload, 'totp', keys);
    return result.reason === 'replayed'
      ? 'Taj kôd je već upotrebljen. Sačekajte sledeći.'
      : 'Kôd nije tačan.';
  }
  await payload.update({
    collection: 'users',
    id: who.id,
    data: { totpLastStep: result.step } as never,
    overrideAccess: true,
  });
  await clearFailures(payload, 'totp', keys);
  return Date.now() + RECENT_MINUTES * 60_000;
}

const nameOf = (who: Who) => who.name?.trim() || who.email;

/** Write the change down and tell the office. Neither says the value. */
async function announce(
  payload: Payload,
  who: Who,
  service: ConnectionService,
  what: string,
  before: string,
  after: string,
): Promise<void> {
  await recordChange({
    req: { payload: payload as never, user: who },
    where: `Veze i ključevi → ${service.title}`,
    changes: [{ field: what, before, after }],
  });
  const message = connectionChangedEmail({
    service: service.title,
    what,
    after,
    by: nameOf(who),
    at: new Date(),
  });
  for (const to of new Set([officeAddress(), who.email])) {
    await deliver({ to, ...message, tag: 'veze' }).catch(() => {
      console.error('[connections] the message about a change was not sent.');
    });
  }
}

async function save(payload: Payload, who: Who, name: string, typed: string) {
  const found = fieldNamed(name);
  if (!found) return answer({ message: 'Nepoznato polje.' }, 400);
  const { service, field } = found;
  const state = vault();
  if (!state.open) return answer({ message: VAULT_CLOSED[state.reason] }, 400);

  let value = typed.trim();
  if (!value) return answer({ message: 'Polje je prazno, pa ništa nije upisano.' }, 400);
  if (value.length > (field.long ? 20_000 : 500)) {
    return answer({ message: 'Upisano je predugačko.' }, 400);
  }
  if (field.secret && !field.long && /\s/.test(value)) {
    return answer({ message: 'U upisanom ima razmaka. Prekopirajte samo ključ.' }, 400);
  }
  if (field.kind === 'address') {
    const address = cleanAddress(value);
    if (!address) {
      return answer(
        { message: 'Adresa mora da počne sa https:// i da nema ničeg posle nje.' },
        400,
      );
    }
    value = address;
  }

  const all = await rows(payload);
  const before = all.get(name);
  // A key goes only where it was entered for. With a new address the old key
  // leaves, or whoever can change the address could have it sent to them.
  const moved =
    field.kind === 'address' && (before?.value ?? field.fallback ?? '') !== value
      ? secretsSentTo(name).filter((one) => all.has(one))
      : [];
  await clear(payload, moved);
  await write(payload, {
    name,
    value,
    secret: field.secret === true,
    by: { id: who.id, name: nameOf(who) },
  });
  await announce(
    payload,
    who,
    service,
    field.label,
    before ? 'upisano' : '',
    moved.length ? 'nova adresa, stari ključ je obrisan' : before ? 'upisano novo' : 'upisano',
  );
  return answer({
    message: moved.length
      ? 'Adresa je sačuvana. Ključ je obrisan, jer je bio za staru adresu. Upišite ga ponovo.'
      : 'Sačuvano.',
  });
}

async function remove(payload: Payload, who: Who, name: string) {
  const all = await rows(payload);
  // A choice is taken back as well, and then `.env` decides again.
  const chosen = SERVICES.find((one) => one.mode?.name === name);
  if (chosen?.mode) {
    if (!all.has(name)) return answer({ message: 'Ništa nije izabrano.' });
    await clear(payload, [name]);
    await announce(payload, who, chosen, chosen.mode.label, 'izabrano', 'nije izabrano');
    return answer({ message: 'Sačuvano.' });
  }
  const found = fieldNamed(name);
  if (!found) return answer({ message: 'Nepoznato polje.' }, 400);
  if (!all.has(name)) return answer({ message: 'Polje je već prazno.' });
  // The same rule as for a new address: the default is another address too.
  const gone = found.field.kind === 'address' ? [name, ...secretsSentTo(name)] : [name];
  await clear(payload, gone);
  await announce(payload, who, found.service, found.field.label, 'upisano', 'obrisano');
  return answer({ message: 'Obrisano.' });
}

async function choose(payload: Payload, who: Who, sent: Sent) {
  const service = SERVICES.find((one) => one.id === sent.service);
  const option = service?.mode?.options.find((one) => one.value === sent.value);
  if (!service?.mode || !option) return answer({ message: 'Nepoznat izbor.' }, 400);
  const { name, label, options } = service.mode;
  const before = (await rows(payload)).get(name)?.value ?? '';
  if (before === option.value) return answer({ message: 'Već je izabrano.' });
  if (service.id === 'sef' && option.value === 'production' && sent.sure !== true) {
    return answer({ ask: PRODUCTION });
  }
  await write(payload, {
    name,
    value: option.value,
    secret: false,
    by: { id: who.id, name: nameOf(who) },
  });
  const was = options.find((one) => one.value === before)?.label ?? '';
  await announce(payload, who, service, label, was, option.label);
  return answer({ message: 'Sačuvano.' });
}
