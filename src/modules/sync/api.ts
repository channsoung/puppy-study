import { service } from './config';

export type Problem = 'offline' | 'paused' | 'signed-out' | 'wrong-password' | 'not-ready' | 'failed';

export class SyncError extends Error {
  constructor(
    readonly problem: Problem,
    detail = '',
  ) {
    super(`${problem} ${detail}`);
  }
}

export interface Tokens {
  access: string;
  refresh: string;
  expiresAt: number;
  userId: string;
  email: string;
}

const TIMEOUT_MS = 45_000;

async function send(path: string, init: RequestInit & { headers?: Record<string, string> }): Promise<Response> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    return await fetch(`${service.url}${path}`, {
      ...init,
      signal: abort.signal,
      headers: { apikey: service.key, 'Content-Type': 'application/json', ...init.headers },
    });
  } catch (error) {
    throw new SyncError('offline', String(error));
  } finally {
    clearTimeout(timer);
  }
}

async function readTokens(response: Response): Promise<Tokens> {
  const body = (await response.json()) as {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: { id: string; email?: string };
  };
  return {
    access: body.access_token,
    refresh: body.refresh_token,
    // Renews a minute early.
    expiresAt: Date.now() + (body.expires_in - 60) * 1000,
    userId: body.user.id,
    email: body.user.email ?? '',
  };
}

const getProblem = (status: number): Problem =>
  status === 540 || status === 521 || status === 522 || status === 523 ? 'paused' : 'failed';

async function getTokens(grant: 'password' | 'refresh_token', body: object, refused: Problem): Promise<Tokens> {
  const response = await send(`/auth/v1/token?grant_type=${grant}`, { method: 'POST', body: JSON.stringify(body) });
  if (response.ok) return readTokens(response);
  if (response.status === 400 || response.status === 401 || response.status === 403) throw new SyncError(refused);
  throw new SyncError(getProblem(response.status), String(response.status));
}

export const signIn = (email: string, password: string) => getTokens('password', { email, password }, 'wrong-password');
export const renew = (refresh: string) => getTokens('refresh_token', { refresh_token: refresh }, 'signed-out');

/** Ends this device's sign-in on the service. It does not matter if this fails. */
export async function signOut(access: string): Promise<void> {
  await send('/auth/v1/logout?scope=local', { method: 'POST', headers: { Authorization: `Bearer ${access}` } });
}

export type Table = 'families' | 'children' | 'backups' | 'tasks';
/** Column and test, such as { child_id: 'eq.123' }. */
type Query = Record<string, string>;

export interface Api {
  read<T>(table: Table, query: Query): Promise<T[]>;
  /** Adds rows. Ones that already exist are left as they are. Returns the ones that were added. */
  add<T>(table: Table, rows: object[], key: string): Promise<T[]>;
  /** Adds one row, or replaces it. */
  put(table: Table, row: object, key: string): Promise<void>;
  /** Returns how many rows changed. */
  change(table: Table, query: Query, values: object): Promise<number>;
  remove(table: Table, query: Query): Promise<void>;
}

const PAGE = 500;

/** Talks to the tables for a signed-in parent. */
export function makeApi(getAccess: (renewNow: boolean) => Promise<string>): Api {
  const call = async (method: string, table: Table, query: Query, body?: object, prefer?: string) => {
    const path = `/rest/v1/${table}?${new URLSearchParams(query).toString()}`;
    const attempt = async (renewNow: boolean) =>
      send(path, {
        method,
        body: body && JSON.stringify(body),
        headers: { Authorization: `Bearer ${await getAccess(renewNow)}`, ...(prefer && { Prefer: prefer }) },
      });
    let response = await attempt(false);
    if (response.status === 401) response = await attempt(true);
    if (response.ok) return response;
    if (response.status === 401) throw new SyncError('signed-out');
    // The tables do not exist yet, or have no access rules.
    if (response.status === 404 || response.status === 403) throw new SyncError('not-ready', await response.text());
    throw new SyncError(getProblem(response.status), `${response.status} ${await response.text()}`);
  };

  return {
    async read<T>(table: Table, query: Query) {
      const rows: T[] = [];
      for (;;) {
        const page = (await (
          await call('GET', table, { limit: String(PAGE), offset: String(rows.length), ...query })
        ).json()) as T[];
        rows.push(...page);
        if (query.limit !== undefined || page.length < PAGE) return rows;
      }
    },
    add: async <T>(table: Table, rows: object[], key: string) =>
      (await (
        await call('POST', table, { on_conflict: key }, rows, 'resolution=ignore-duplicates,return=representation')
      ).json()) as T[],
    put: async (table, row, key) => {
      await call('POST', table, { on_conflict: key }, row, 'resolution=merge-duplicates,return=minimal');
    },
    change: async (table, query, values) =>
      ((await (await call('PATCH', table, query, values, 'return=representation')).json()) as unknown[]).length,
    remove: async (table, query) => {
      await call('DELETE', table, query, undefined, 'return=minimal');
    },
  };
}
