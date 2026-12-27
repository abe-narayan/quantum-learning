// Server only, and the only file that knows Supabase URLs.
import { env } from "./config";

type Init = Omit<RequestInit, "headers"> & { headers?: Record<string, string> };

function call(path: string, apiKey: string, init: Init): Promise<Response> {
  return fetch(env.supabaseUrl() + path, {
    ...init,
    headers: {
      apikey: apiKey,
      // Secret keys are refused when the request looks like it came from a browser.
      "User-Agent": "studyquantum-server",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(8000),
  });
}

/**
 * `path` is relative to /auth/v1, for example "/user". With `visitor`, the
 * reader's address, Supabase counts its per-address limits on the reader and
 * not on this server, which every reader shares. It accepts the address only
 * beside the secret key, and only once IP forwarding is on in its dashboard.
 */
export function authApi(path: string, init: Init = {}, visitor?: string | null): Promise<Response> {
  if (!visitor) return call(`/auth/v1${path}`, env.publishableKey(), init);
  return call(`/auth/v1${path}`, env.secretKey(), {
    ...init,
    headers: { ...init.headers, "Sb-Forwarded-For": visitor },
  });
}

export function authAdmin(path: string, init: Init = {}): Promise<Response> {
  return call(`/auth/v1${path}`, env.secretKey(), init);
}

/** Carries the status and the database's error code only, never a value from a row. */
export class DbError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`database request failed (${status}${code ? ` ${code}` : ""})`);
    this.name = "DbError";
  }
}

/** PostgREST parameters, for example `{ select: "*", user_id: "eq.<id>" }`. */
export type Query = Record<string, string> | string;

function client(apiKey: () => string, token?: string) {
  async function rest<T>(method: string, path: string, body?: unknown, prefer?: string): Promise<T> {
    const response = await call(`/rest/v1/${path}`, apiKey(), {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(prefer ? { Prefer: prefer } : {}),
      },
    });
    const text = await response.text();
    if (!response.ok) {
      let code = "";
      try {
        code = String((JSON.parse(text) as { code?: unknown }).code ?? "");
      } catch {
        // Not JSON; the status says enough.
      }
      throw new DbError(response.status, code);
    }
    return (text ? JSON.parse(text) : null) as T;
  }

  const search = (query: Query) => new URLSearchParams(query).toString();

  /** Without a filter, an update or delete would reach every row the key can see. */
  function filtered(table: string, query: Query): string {
    const params = search(query);
    if (!params) throw new Error(`refusing to change every row of ${table}`);
    return `${table}?${params}`;
  }

  return {
    select<T = Record<string, unknown>>(table: string, query: Query = { select: "*" }): Promise<T[]> {
      return rest<T[]>("GET", `${table}?${search(query)}`);
    },
    /**
     * Inserts, or overwrites the row that clashes on `onConflict`. With
     * `ignoreDuplicates` a clashing row is left alone and is not returned, so an
     * empty result means someone else already wrote it.
     */
    upsert<T = Record<string, unknown>>(
      table: string,
      rows: object | object[],
      onConflict: string,
      options: { ignoreDuplicates?: boolean } = {},
    ): Promise<T[]> {
      const resolution = options.ignoreDuplicates ? "ignore-duplicates" : "merge-duplicates";
      return rest<T[]>(
        "POST",
        `${table}?${search({ on_conflict: onConflict })}`,
        Array.isArray(rows) ? rows : [rows],
        `resolution=${resolution},return=representation`,
      );
    },
    /** Returns the rows that were changed. */
    update<T = Record<string, unknown>>(table: string, query: Query, patch: object): Promise<T[]> {
      return rest<T[]>("PATCH", filtered(table, query), patch, "return=representation");
    },
    async remove(table: string, query: Query): Promise<void> {
      await rest<unknown>("DELETE", filtered(table, query));
    },
    rpc<T = unknown>(fn: string, args: object): Promise<T> {
      return rest<T>("POST", `rpc/${fn}`, args);
    },
  };
}

/** As the reader: Row Level Security applies. */
export function db(accessToken: string) {
  return client(env.publishableKey, accessToken);
}

/** Bypasses Row Level Security: cron, webhook, reports, rate limits and account setup or deletion only. */
export function adminDb() {
  return client(env.secretKey);
}
