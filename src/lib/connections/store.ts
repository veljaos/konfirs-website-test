import type { Payload } from 'payload';
import { SEF_HOSTS, SERVICES, type SefMode, fieldsOf } from './services';
import { lastFour, seal, unseal, vault } from './vault';

/**
 * Reading and writing the connections.
 *
 * The rows are in a collection that no request can reach: not the REST API,
 * not the admin, not an export. This file is the only door, and a secret
 * leaves it only towards the code that sends it to its own service.
 */
export interface ConnectionRow {
  id: number;
  name: string;
  value?: string | null;
  sealed?: string | null;
  lastFour?: string | null;
  byName?: string | null;
  enteredAt?: string | null;
}

export async function rows(payload: Payload): Promise<Map<string, ConnectionRow>> {
  const { docs } = await payload.find({
    collection: 'connections',
    limit: 200,
    depth: 0,
    pagination: false,
    overrideAccess: true,
    showHiddenFields: true,
  });
  return new Map((docs as unknown as ConnectionRow[]).map((row) => [row.name, row]));
}

type Env = Record<string, string | undefined>;

/** An open value of a row, or the secret of one. Unreadable is an empty string. */
function read(row: ConnectionRow | undefined, env: Env): string {
  if (!row) return '';
  if (!row.sealed) return row.value?.trim() ?? '';
  const state = vault(env.SETTINGS_ENCRYPTION_KEY);
  return state.open ? (unseal(row.name, row.sealed, state.key) ?? '') : '';
}

export interface SefConnection {
  mode: SefMode;
  host: string;
  key: string;
  /** Where the key was found. */
  from: 'admin' | 'env';
}

/** The host, given bare or with the old `/api/publicApi` at its end. */
export const sefHostOf = (raw: string): string =>
  raw
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api\/publicApi$/i, '');

/**
 * Which SEF, and with which key.
 *
 * What is typed in the admin wins. The pair in `.env` is taken whole or not
 * at all: once somebody has chosen the test SEF, a key in `.env` that belongs
 * to the real one must not send a real invoice, so it counts only when it is
 * for the SEF that was chosen.
 */
export function resolveSef(all: Map<string, ConnectionRow>, env: Env): SefConnection | null {
  const envHost = sefHostOf(env.SEF_API_URL || SEF_HOSTS.production);
  const envKey = env.SEF_API_KEY?.trim() ?? '';
  const envMode: SefMode = envHost === SEF_HOSTS.production ? 'production' : 'test';

  const chosen = all.get('sef.mode')?.value as SefMode | undefined;
  const mode = chosen ?? envMode;
  const row = all.get(`sef.${mode}.key`);
  if (row && chosen) {
    const key = read(row, env);
    // A key that is there and cannot be opened is not "no key": falling back
    // to another one would send an invoice somewhere nobody asked for.
    if (!key) return null;
    const host = sefHostOf(read(all.get(`sef.${mode}.address`), env) || SEF_HOSTS[mode]);
    return { mode, host, key, from: 'admin' };
  }
  if (!envKey || envMode !== mode) return null;
  return { mode, host: envHost, key: envKey, from: 'env' };
}

export async function sefConnection(payload: Payload): Promise<SefConnection | null> {
  return resolveSef(await rows(payload), process.env);
}

export interface NbsConnection {
  username: string;
  password: string;
  licenceId: string;
  from: 'admin' | 'env';
}

/** All three from one place, never two from the admin and one from `.env`. */
export function resolveNbs(all: Map<string, ConnectionRow>, env: Env): NbsConnection | null {
  const typed = ['username', 'password', 'licenceId'].map((one) => all.get(`nbs.${one}`));
  const [username, password, licenceId] = typed.some(Boolean)
    ? typed.map((row) => read(row, env))
    : [env.NBS_USERNAME, env.NBS_PASSWORD, env.NBS_LICENCE_ID].map((one) => one?.trim() ?? '');
  if (!username || !password || !licenceId) return null;
  return { username, password, licenceId, from: typed.some(Boolean) ? 'admin' : 'env' };
}

export async function nbsConnection(payload: Payload): Promise<NbsConnection | null> {
  return resolveNbs(await rows(payload), process.env);
}

/** What the screen is told of one field. There is no value of a secret in it. */
export interface FieldState {
  name: string;
  value?: string;
  entered: boolean;
  lastFour?: string;
  byName?: string;
  enteredAt?: string;
  /** Sealed with a key the server no longer has. */
  unreadable?: boolean;
}

export function stateOf(all: Map<string, ConnectionRow>, env: Env): Record<string, FieldState> {
  const state: Record<string, FieldState> = {};
  const secret = new Set(
    SERVICES.flatMap(fieldsOf)
      .filter((field) => field.secret)
      .map((field) => field.name),
  );
  const names = SERVICES.flatMap((service) => [
    ...(service.mode ? [service.mode.name] : []),
    ...fieldsOf(service).map((field) => field.name),
  ]);
  for (const name of names) {
    const row = all.get(name);
    state[name] = {
      name,
      entered: Boolean(row),
      ...(row
        ? {
            byName: row.byName ?? '',
            enteredAt: row.enteredAt ?? '',
            ...(secret.has(name)
              ? { lastFour: row.lastFour ?? '', unreadable: read(row, env) === '' }
              : { value: row.value ?? '' }),
          }
        : {}),
    };
  }
  return state;
}

/** Where a service takes its data from now, in one word for the screen. */
export function sourceOf(
  id: string,
  all: Map<string, ConnectionRow>,
  env: Env,
): 'admin' | 'env' | 'none' {
  if (id === 'sef') return resolveSef(all, env)?.from ?? 'none';
  if (id === 'nbs') return resolveNbs(all, env)?.from ?? 'none';
  return 'none';
}

/** Write one field. A secret is sealed here and the plain text goes no further. */
export async function write(
  payload: Payload,
  options: {
    name: string;
    value: string;
    secret: boolean;
    by: { id: number | string; name: string };
  },
): Promise<void> {
  const { name, value, secret, by } = options;
  let data: Record<string, unknown> = { name, value, sealed: null, lastFour: null };
  if (secret) {
    const state = vault();
    if (!state.open) throw new Error('The vault is closed.');
    data = {
      name,
      value: null,
      sealed: seal(name, value, state.key),
      lastFour: lastFour(value),
    };
  }
  data = { ...data, by: Number(by.id), byName: by.name, enteredAt: new Date().toISOString() };
  const found = (await rows(payload)).get(name);
  if (found) {
    await payload.update({
      collection: 'connections',
      id: found.id,
      data: data as never,
      overrideAccess: true,
    });
  } else {
    await payload.create({ collection: 'connections', data: data as never, overrideAccess: true });
  }
}

export async function clear(payload: Payload, names: string[]): Promise<void> {
  if (!names.length) return;
  await payload.delete({
    collection: 'connections',
    where: { name: { in: names } },
    overrideAccess: true,
  });
}
