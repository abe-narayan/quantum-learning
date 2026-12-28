/**
 * A stand-in for the parts of Supabase and Resend the site uses, so that
 * accounts and email can be tried and tested on one computer with no account
 * anywhere and nothing leaving it.
 *
 *   npm run dev:accounts          stand-in, plus the site on http://localhost:3200
 *   node scripts/dev-accounts/server.mjs --no-next     stand-in only
 *
 * It keeps everything in .dev-accounts/ (git-ignored). Sign-in codes are printed
 * here and listed on the stand-in's own page; sent mail is saved as .html and
 * .txt files in .dev-accounts/outbox/. It is a test double: the sign-in pages
 * accept anyone, so it refuses to run in production.
 */
import { spawn } from "node:child_process";
import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Obviously fake values, the same on every machine. */
export const DEV_KEYS = {
  publishable: "sb_publishable_dev_not_a_real_key",
  secret: "sb_secret_dev_not_a_real_key",
  resend: "re_dev_not_a_real_key",
  hookSecret: `v1,whsec_${Buffer.from("dev-hook-secret-not-real").toString("base64")}`,
  webhookSecret: `whsec_${Buffer.from("dev-webhook-secret-not-real").toString("base64")}`,
  unsubscribe: "dev-unsubscribe-secret-not-real",
  cron: "dev-cron-secret-not-real",
};

const ACCESS_SECONDS = 3600;
const REUSE_MS = 10_000;
const CODE_MS = 5 * 60_000;
const OTP_MS = 60 * 60_000;

// ---- Tables: keys, defaults and row security, as the migration sets them ----

const now = () => new Date().toISOString();

/**
 * `owner` is the column a signed-in reader's rows are matched on, and `reader`
 * lists what that reader may do (`updates` limits which columns they may
 * change). A table with neither has no reader policy.
 */
const ALL = ["select", "insert", "update", "delete"];

export const TABLES = {
  profiles: {
    key: ["id"],
    owner: "id",
    reader: ["select", "update"],
    updates: ["time_zone", "updated_at"],
    defaults: { time_zone: () => "UTC", under16: () => true, created_at: now, updated_at: now },
  },
  progress: { key: ["user_id", "key"], owner: "user_id", reader: ALL, defaults: { updated_at: now } },
  summaries: { key: ["user_id"], owner: "user_id", reader: ["select", "insert", "update"], defaults: { updated_at: now } },
  email_choices: {
    key: ["user_id", "list"],
    owner: "user_id",
    reader: ["select", "insert", "update"],
    defaults: { changed_at: now, wording: () => "", source: () => "" },
  },
  email_consent_log: { key: ["id"], defaults: { id: () => randomUUID() } },
  email_log: { key: ["user_id", "kind", "period"], defaults: { claimed_at: now, sent_at: () => null, payload: () => null } },
  reports: {
    key: ["id"],
    defaults: { id: () => randomUUID(), created_at: now, page: () => "", section: () => null, browser: () => "" },
  },
};

// ---- Small helpers ----

const b64 = (value) => Buffer.from(value).toString("base64url");
const sha256 = (value) => createHash("sha256").update(value).digest("base64url");

function send(response, status, body, headers = {}) {
  const text = body === undefined ? "" : typeof body === "string" ? body : JSON.stringify(body);
  const type = typeof body === "string" ? "text/html; charset=utf-8" : "application/json";
  response.writeHead(status, { ...(text ? { "Content-Type": type } : {}), "Cache-Control": "no-store", ...headers });
  response.end(text);
}

/** GoTrue's error shape. */
const authError = (response, status, code, message) =>
  send(response, status, { code: status, error_code: code, msg: message });

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 2_000_000) throw new Error("body too large");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const page = (title, body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;color:#1c1e22;background:#fbfbf9}input,button,a.button{font:inherit;min-height:44px;padding:0 .75rem}button{cursor:pointer}label{display:block;margin:1rem 0 .25rem}td{padding:.25rem .75rem .25rem 0;vertical-align:top}@media(prefers-color-scheme:dark){body{background:#14161a;color:#e8e8e6}a{color:#9cc2ff}}</style></head>
<body>${body}</body></html>`;

// ---- The stand-in ----

/**
 * @param {{ dataDir: string, siteUrl: string, emailIntervalMs?: number, log?: (line: string) => void }} options
 */
export function createStandIn({ dataDir, siteUrl, emailIntervalMs = 60_000, log = () => {} }) {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    throw new Error("The accounts stand-in accepts any sign-in, so it never runs in production.");
  }
  const file = path.join(dataDir, "db.json");
  const outbox = path.join(dataDir, "outbox");
  mkdirSync(outbox, { recursive: true });

  const empty = () => ({
    jwtSecret: randomBytes(32).toString("hex"),
    users: {},
    sessions: {},
    refresh: {},
    flows: {},
    codes: {},
    otps: {},
    tables: {},
    idempotency: {},
    rate: {},
    mail: [],
  });
  const state = existsSync(file) ? { ...empty(), ...JSON.parse(readFileSync(file, "utf8")) } : empty();

  function save() {
    writeFileSync(`${file}.tmp`, JSON.stringify(state, null, 2));
    renameSync(`${file}.tmp`, file);
  }

  const rows = (table) => (state.tables[table] ??= []);

  /** The migration's trigger on email_choices. `before` is a row's old values. */
  function logChoice(row, before) {
    if (before && before.enabled === row.enabled && before.wording === row.wording) return;
    const { user_id, list, enabled, changed_at: at, wording, source } = row;
    rows("email_consent_log").push({ id: randomUUID(), user_id, list, enabled, at, wording, source });
  }

  // ---- Auth ----

  const sign = (body) => createHmac("sha256", state.jwtSecret).update(body).digest("base64url");

  function accessToken(userId, sessionId) {
    const exp = Math.floor(Date.now() / 1000) + ACCESS_SECONDS;
    const body = `${b64(JSON.stringify({ alg: "HS256", typ: "JWT" }))}.${b64(
      JSON.stringify({ sub: userId, session_id: sessionId, role: "authenticated", exp, jti: randomUUID() }),
    )}`;
    return `${body}.${sign(body)}`;
  }

  /** The user and session a bearer token stands for, or null if it is forged, expired or signed out. */
  function bearer(request) {
    const token = /^Bearer (.+)$/.exec(request.headers.authorization ?? "")?.[1];
    const [head, body, signature] = (token ?? "").split(".");
    if (!head || !body || !signature) return null;
    const expected = Buffer.from(sign(`${head}.${body}`));
    const given = Buffer.from(signature);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    const claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    const user = state.users[claims.sub];
    if (!user || !state.sessions[claims.session_id] || claims.exp * 1000 < Date.now()) return null;
    return { user, sessionId: claims.session_id };
  }

  const publicUser = (user) => ({
    id: user.id,
    aud: "authenticated",
    role: "authenticated",
    email: user.email,
    created_at: user.created_at,
    app_metadata: user.app_metadata,
    user_metadata: user.user_metadata,
    last_sign_in_at: user.last_sign_in_at,
    identities: user.app_metadata.providers.map((provider) => ({
      id: `${provider}-${user.id}`,
      provider,
      identity_data: { email: user.email },
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at,
    })),
  });

  function findUser(email) {
    return Object.values(state.users).find((u) => u.email === email);
  }

  function addUser(email, provider, metadata = {}) {
    let user = findUser(email);
    if (!user) {
      user = {
        id: randomUUID(),
        email,
        created_at: now(),
        app_metadata: { provider, providers: [provider] },
        user_metadata: metadata,
      };
      state.users[user.id] = user;
    } else if (!user.app_metadata.providers.includes(provider)) {
      user.app_metadata.providers.push(provider);
      if (!user.email_confirmed_at) {
        // What came before the address was proved does not count.
        user.user_metadata = metadata;
        delete user.password;
      }
    }
    return user;
  }

  function newRefresh(sessionId) {
    const token = randomBytes(16).toString("base64url");
    state.refresh[token] = { sessionId, usedAt: null, child: null };
    return token;
  }

  function sessionBody(user, sessionId, refreshToken) {
    return {
      access_token: accessToken(user.id, sessionId),
      token_type: "bearer",
      expires_in: ACCESS_SECONDS,
      expires_at: Math.floor(Date.now() / 1000) + ACCESS_SECONDS,
      refresh_token: refreshToken,
      user: publicUser(user),
    };
  }

  function startSession(user) {
    const sessionId = randomUUID();
    state.sessions[sessionId] = { userId: user.id };
    user.email_confirmed_at ??= now();
    user.last_sign_in_at = now();
    return sessionBody(user, sessionId, newRefresh(sessionId));
  }

  function endSession(sessionId) {
    delete state.sessions[sessionId];
    for (const [token, record] of Object.entries(state.refresh)) {
      if (record.sessionId === sessionId) delete state.refresh[token];
    }
  }

  function deleteUser(id) {
    delete state.users[id];
    for (const [sessionId, session] of Object.entries(state.sessions)) {
      if (session.userId === id) endSession(sessionId);
    }
    // The migration's `on delete cascade`.
    for (const [name, table] of Object.entries(TABLES)) {
      const column = table.owner ?? "user_id";
      state.tables[name] = rows(name).filter((row) => row[column] !== id);
    }
  }

  function withParams(url, params) {
    const out = new URL(url);
    for (const [name, value] of Object.entries(params)) out.searchParams.set(name, value);
    return out.toString();
  }

  /** Real Supabase sends a redirect it does not know to the Site URL instead. */
  const allowedRedirect = (url) => {
    try {
      return new URL(url).hostname === new URL(siteUrl).hostname ? url : siteUrl;
    } catch {
      return siteUrl;
    }
  };

  function authorize(response, query) {
    const provider = query.get("provider");
    if (provider !== "google" && provider !== "github") {
      return authError(response, 400, "validation_failed", "Unsupported provider");
    }
    const challenge = query.get("code_challenge") ?? "";
    if (challenge.length < 43 || query.get("code_challenge_method") !== "s256") {
      return authError(response, 400, "validation_failed", "A code challenge is required");
    }
    const id = randomUUID();
    state.flows[id] = { provider, challenge, redirectTo: allowedRedirect(query.get("redirect_to")) };
    save();
    const name = provider === "google" ? "Google" : "GitHub";
    send(
      response,
      200,
      page(
        `Stand-in for ${name}`,
        `<h1>Stand-in for ${name}</h1>
<p>This page runs on your computer. It is not ${name}, and nothing is sent anywhere.</p>
<form method="get" action="/auth/v1/consent">
<input type="hidden" name="flow" value="${id}">
<label for="email">Email address to sign in as</label>
<input id="email" name="email" type="email" required value="reader@example.com">
<button>Continue</button>
</form>
<p><a href="/auth/v1/consent?flow=${id}&amp;cancel=1">Cancel</a></p>`,
      ),
    );
  }

  function consent(response, query) {
    const flow = state.flows[query.get("flow")];
    if (!flow) return authError(response, 404, "flow_state_not_found", "Unknown flow");
    delete state.flows[query.get("flow")];
    let location;
    const email = (query.get("email") ?? "").trim().toLowerCase();
    if (query.get("cancel") || !email) {
      location = withParams(flow.redirectTo, { error: "access_denied", error_description: "The user said no" });
    } else {
      // The providers send a name, which Supabase keeps with the login.
      const user = addUser(email, flow.provider, { full_name: "Stand-in Reader" });
      const code = randomUUID();
      state.codes[code] = { userId: user.id, challenge: flow.challenge, expires: Date.now() + CODE_MS };
      location = withParams(flow.redirectTo, { code });
    }
    save();
    send(response, 302, undefined, { Location: location });
  }

  function token(response, grant, body) {
    if (grant === "password") {
      const user = findUser(String(body.email ?? "").trim().toLowerCase());
      // One answer for an unknown address, a wrong password and an account without one.
      if (!user?.password || user.password !== sha256(`${user.id}|${body.password}`)) {
        return authError(response, 400, "invalid_credentials", "Invalid login credentials");
      }
      if (!user.email_confirmed_at) return authError(response, 400, "email_not_confirmed", "Email not confirmed");
      const session = startSession(user);
      save();
      return send(response, 200, session);
    }
    if (grant === "pkce") {
      const flow = state.codes[body.auth_code];
      if (!flow) return authError(response, 404, "flow_state_not_found", "Invalid flow state");
      if (flow.expires < Date.now()) return authError(response, 400, "flow_state_expired", "Flow state has expired");
      if (sha256(body.code_verifier ?? "") !== flow.challenge) {
        return authError(response, 400, "bad_code_verifier", "Code challenge does not match");
      }
      delete state.codes[body.auth_code];
      const user = state.users[flow.userId];
      if (!user) return authError(response, 404, "user_not_found", "User not found");
      const session = startSession(user);
      save();
      return send(response, 200, session);
    }
    if (grant === "refresh_token") {
      const record = state.refresh[body.refresh_token];
      const user = record && state.users[state.sessions[record.sessionId]?.userId];
      if (!record || !user) return authError(response, 400, "refresh_token_not_found", "Invalid Refresh Token");
      if (record.usedAt === null) {
        record.usedAt = Date.now();
        record.child = newRefresh(record.sessionId);
      } else if (Date.now() - record.usedAt > REUSE_MS) {
        // A used token coming back late is treated as stolen: the session ends.
        endSession(record.sessionId);
        save();
        return authError(response, 400, "refresh_token_already_used", "Invalid Refresh Token: Already Used");
      }
      save();
      return send(response, 200, sessionBody(user, record.sessionId, record.child));
    }
    return authError(response, 400, "validation_failed", "Unsupported grant type");
  }

  /** Calls the site's Send Email hook, signed as Supabase signs it. */
  async function callHook(user, emailData) {
    const id = `msg_${randomUUID()}`;
    const timestamp = String(Math.floor(Date.now() / 1000));
    const body = JSON.stringify({ user: publicUser(user), email_data: emailData });
    const key = Buffer.from(DEV_KEYS.hookSecret.replace(/^v1,whsec_/, ""), "base64");
    const signature = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64");
    const response = await fetch(`${siteUrl}/api/hooks/send-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "webhook-id": id,
        "webhook-timestamp": timestamp,
        "webhook-signature": `v1,${signature}`,
      },
      body,
      // Longer than Supabase's five seconds: a dev server compiles on first use.
      signal: AbortSignal.timeout(90_000),
    });
    if (!response.ok) throw new Error(`the hook answered ${response.status}`);
  }

  async function otp(response, query, body) {
    const email = String(body.email ?? "").trim().toLowerCase();
    if (!email.includes("@")) return authError(response, 400, "validation_failed", "Invalid email");
    let user = findUser(email);
    if (!user && !body.create_user) return authError(response, 422, "otp_disabled", "Signups not allowed for otp");
    const last = state.otps[email]?.sentAt ?? 0;
    if (Date.now() - last < emailIntervalMs) {
      return authError(response, 429, "over_email_send_rate_limit", "For security purposes, wait before asking again");
    }
    const type = user?.email_confirmed_at ? "magiclink" : "signup";
    if (!user) {
      user = addUser(email, "email", body.data ?? {});
      // One nobody knows, as the real service stores.
      user.password = randomBytes(24).toString("base64url");
    }
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const hash = randomBytes(28).toString("hex");
    state.otps[email] = { code, hash, userId: user.id, sentAt: Date.now(), expires: Date.now() + OTP_MS };
    save();
    log(`Sign-in code for ${email}: ${code}`);
    try {
      await callHook(user, {
        token: code,
        token_hash: hash,
        redirect_to: allowedRedirect(query.get("redirect_to")),
        email_action_type: type,
        site_url: siteUrl,
        token_new: "",
        token_hash_new: "",
      });
    } catch (error) {
      log(`The site's email hook did not run (${error.message}). Use the code above.`);
      return authError(response, 500, "hook_timeout", "Failed to reach hook");
    }
    send(response, 200, {});
  }

  function verify(response, body) {
    const entry = body.token_hash
      ? Object.entries(state.otps).find(([, o]) => o.hash === body.token_hash)
      : Object.entries(state.otps).find(
          ([email, o]) => email === String(body.email ?? "").toLowerCase() && o.code === body.token,
        );
    const user = entry && state.users[entry[1].userId];
    if (!entry || !entry[1].code || !user || entry[1].expires < Date.now()) {
      return authError(response, 403, "otp_expired", "Token has expired or is invalid");
    }
    // One use for both the code and the link. `sentAt` stays for the send limit.
    state.otps[entry[0]] = { sentAt: entry[1].sentAt };
    const session = startSession(user);
    save();
    send(response, 200, session);
  }

  async function auth(request, response, url, route, key) {
    const { searchParams: query } = url;
    // The browser comes here for these two, without an API key.
    if (request.method === "GET" && route === "/authorize") return authorize(response, query);
    if (request.method === "GET" && route === "/consent") return consent(response, query);
    if (!key) return send(response, 401, { message: "No API key found in request" });

    const body = request.method === "GET" ? {} : JSON.parse((await readBody(request)) || "{}");

    const admin = /^\/admin\/users(?:\/([^/]+))?$/.exec(route);
    if (admin) {
      if (key !== "secret") return authError(response, 403, "not_admin", "User not allowed");
      const [, id] = admin;
      if (!id && request.method === "GET") {
        const size = Number(query.get("per_page") ?? 50);
        const start = (Number(query.get("page") ?? 1) - 1) * size;
        const users = Object.values(state.users).slice(start, start + size);
        return send(response, 200, { users: users.map(publicUser), aud: "authenticated" });
      }
      const user = state.users[id];
      if (!user) return authError(response, 404, "user_not_found", "User not found");
      if (request.method === "GET") return send(response, 200, publicUser(user));
      if (request.method === "DELETE") {
        deleteUser(id);
        save();
        return send(response, 200, {});
      }
    }

    if (request.method === "POST" && route === "/token") return token(response, query.get("grant_type"), body);
    if (request.method === "POST" && route === "/otp") return otp(response, query, body);
    if (request.method === "POST" && route === "/verify") return verify(response, body);

    if (route === "/user" || route === "/logout") {
      const who = bearer(request);
      if (!who) return authError(response, 403, "bad_jwt", "invalid JWT");
      if (request.method === "GET" && route === "/user") return send(response, 200, publicUser(who.user));
      if (request.method === "PUT" && route === "/user" && typeof body.password === "string") {
        const scrambled = sha256(`${who.user.id}|${body.password}`);
        if ([...body.password].length < 10 || Buffer.byteLength(body.password) > 72) {
          return authError(response, 422, "weak_password", "Password should be at least 10 characters.");
        }
        if (who.user.password === scrambled) {
          return authError(response, 422, "same_password", "New password should be different from the old password.");
        }
        who.user.password = scrambled;
        for (const [sessionId, session] of Object.entries(state.sessions)) {
          if (session.userId === who.user.id && sessionId !== who.sessionId) endSession(sessionId);
        }
        save();
        return send(response, 200, publicUser(who.user));
      }
      if (request.method === "POST" && route === "/logout") {
        const scope = query.get("scope") ?? "global";
        for (const [sessionId, session] of Object.entries(state.sessions)) {
          if (session.userId !== who.user.id) continue;
          // "local" ends this one, "others" every other one.
          if (scope === "global" || (scope === "local") === (sessionId === who.sessionId)) endSession(sessionId);
        }
        save();
        return send(response, 204);
      }
    }
    return send(response, 404, { message: "Not found" });
  }

  // ---- The database's REST interface ----

  const restError = (response, status, code, message) =>
    send(response, status, { code, message, details: null, hint: null });

  function splitList(text) {
    return text.split(",").map((v) => v.replace(/^"(.*)"$/, "$1"));
  }

  /** One PostgREST condition, `column=op.value`. */
  function condition(column, expression) {
    const negate = expression.startsWith("not.");
    const [, op, value] = /^([a-z]+)\.([\s\S]*)$/.exec(negate ? expression.slice(4) : expression) ?? [];
    const compare = (cell) => (typeof cell === "number" ? cell - Number(value) : String(cell).localeCompare(value));
    const tests = {
      eq: (cell) => cell != null && String(cell) === value,
      neq: (cell) => cell != null && String(cell) !== value,
      gt: (cell) => cell != null && compare(cell) > 0,
      gte: (cell) => cell != null && compare(cell) >= 0,
      lt: (cell) => cell != null && compare(cell) < 0,
      lte: (cell) => cell != null && compare(cell) <= 0,
      is: (cell) => (value === "null" ? cell == null : String(cell) === value),
      in: (cell) => cell != null && splitList(value.slice(1, -1)).includes(String(cell)),
    };
    if (!tests[op]) throw new Error(`the stand-in does not know the filter "${expression}"`);
    return (row) => tests[op](row[column]) !== negate;
  }

  function filters(query) {
    const tests = [];
    for (const [name, value] of query) {
      if (["select", "order", "limit", "offset", "on_conflict"].includes(name)) continue;
      if (name === "or") {
        const any = value
          .slice(1, -1)
          .split(/,(?![^(]*\))/)
          .map((part) => {
            const dot = part.indexOf(".");
            return condition(part.slice(0, dot), part.slice(dot + 1));
          });
        tests.push((row) => any.some((test) => test(row)));
      } else tests.push(condition(name, value));
    }
    return (row) => tests.every((test) => test(row));
  }

  function shape(found, query) {
    let out = [...found];
    const order = query.get("order");
    if (order) {
      const terms = order.split(",").map((term) => term.split("."));
      out.sort((a, b) => {
        for (const [column, direction] of terms) {
          const x = a[column];
          const y = b[column];
          const d = x === y ? 0 : x == null ? 1 : y == null ? -1 : x < y ? -1 : 1;
          if (d) return direction === "desc" ? -d : d;
        }
        return 0;
      });
    }
    const offset = Number(query.get("offset") ?? 0);
    const limit = query.has("limit") ? Number(query.get("limit")) : Infinity;
    out = out.slice(offset, offset + limit);
    const select = query.get("select") ?? "*";
    if (select === "*") return out;
    const columns = select.split(",").map((c) => c.trim());
    return out.map((row) => Object.fromEntries(columns.map((c) => [c, row[c] ?? null])));
  }

  /** The migration's database functions. All of them are for the secret key only. */
  const FUNCTIONS = {
    rate_limit_hit({ p_key, p_limit, p_window_seconds }) {
      const entry = state.rate[p_key];
      const fresh = !entry || entry.start <= Date.now() - p_window_seconds * 1000;
      const next = fresh ? { hits: 1, start: Date.now() } : { hits: entry.hits + 1, start: entry.start };
      state.rate[p_key] = next;
      return next.hits <= p_limit;
    },
    email_recipients() {
      return Object.values(state.users)
        .filter((user) => user.email_confirmed_at)
        .sort((a, b) => a.id.localeCompare(b.id))
        .flatMap((user) => {
          const profile = rows("profiles").find((r) => r.id === user.id);
          const on = new Set(rows("email_choices").filter((r) => r.user_id === user.id && r.enabled).map((r) => r.list));
          if (!profile || on.size === 0) return [];
          const summary = rows("summaries").find((r) => r.user_id === user.id);
          return [
            {
              user_id: user.id,
              email: user.email,
              time_zone: profile.time_zone,
              under16: profile.under16,
              progress: on.has("progress"),
              reviews: on.has("reviews"),
              lessons: on.has("lessons") && !profile.under16,
              summary: summary?.data ?? null,
              synced_at: summary?.updated_at ?? null,
            },
          ];
        });
    },
    inactive_readers() {
      const limit = monthsAgo(23);
      return Object.values(state.users)
        .filter((user) => {
          const seen = lastUsed(user);
          return (
            seen < limit &&
            !rows("email_log").some((l) => l.user_id === user.id && l.kind === "inactive" && Date.parse(l.claimed_at) > seen)
          );
        })
        .map((user) => ({ user_id: user.id, email: user.email }));
    },
    cleanup_old_data() {
      const day = 24 * 60 * 60 * 1000;
      for (const user of Object.values(state.users)) {
        const seen = lastUsed(user);
        const warned = rows("email_log").some(
          (l) =>
            l.user_id === user.id &&
            l.kind === "inactive" &&
            Date.parse(l.sent_at) > seen &&
            Date.parse(l.sent_at) < Date.now() - 30 * day,
        );
        if (seen < monthsAgo(24) && warned) deleteUser(user.id);
      }
      // A login that never got a profile: a code nobody entered, or a provider
      // sign-up that skipped the age question.
      for (const user of Object.values(state.users)) {
        const fresh = Date.parse(user.created_at) >= Date.now() - 2 * day;
        if (!fresh && !rows("profiles").some((r) => r.id === user.id)) deleteUser(user.id);
      }
      state.tables.email_log = rows("email_log").filter((l) => Date.parse(l.claimed_at) >= Date.now() - 90 * day);
      state.tables.reports = rows("reports").filter((r) => Date.parse(r.created_at) >= monthsAgo(12));
      for (const [key, entry] of Object.entries(state.rate)) {
        if (entry.start < Date.now() - 2 * day) delete state.rate[key];
      }
      return undefined;
    },
  };

  const monthsAgo = (months) => new Date().setUTCMonth(new Date().getUTCMonth() - months);

  function lastUsed(user) {
    const synced = rows("summaries").find((r) => r.user_id === user.id)?.updated_at;
    return Math.max(...[user.created_at, user.last_sign_in_at, synced].filter(Boolean).map((t) => Date.parse(t)));
  }

  async function rest(request, response, url, route, key) {
    if (!key) return send(response, 401, { message: "No API key found in request" });
    const service = key === "secret";
    const who = service ? null : bearer(request);
    if (!service && request.headers.authorization && !who) return restError(response, 401, "PGRST301", "JWT expired");
    const query = url.searchParams;
    const body = request.method === "POST" || request.method === "PATCH" ? JSON.parse(await readBody(request)) : null;

    const rpc = /^\/rpc\/(\w+)$/.exec(route);
    if (rpc) {
      if (!Object.hasOwn(FUNCTIONS, rpc[1])) {
        return restError(response, 404, "PGRST202", "Could not find the function");
      }
      if (!service) return restError(response, who ? 403 : 401, "42501", "permission denied for function");
      const answer = FUNCTIONS[rpc[1]](body);
      save();
      return answer === undefined ? send(response, 204) : send(response, 200, answer);
    }

    const name = route.slice(1);
    const table = TABLES[name];
    if (!table) return restError(response, 404, "PGRST205", "Could not find the table");
    const action = { GET: "select", POST: "insert", PATCH: "update", DELETE: "delete" }[request.method];
    if (!action) return send(response, 405, { message: "Method not allowed" });
    const denied = () => restError(response, who ? 403 : 401, "42501", `permission denied for table ${name}`);
    if (!service && (!who || !table.reader?.includes(action))) return denied();

    // Row security: a reader sees, changes and creates only their own rows.
    const mine = (row) => service || row[table.owner] === who.user.id;
    const wanted = filters(query);
    const representation = (request.headers.prefer ?? "").includes("return=representation");
    const answer = (status, found) =>
      representation ? send(response, status, shape(found, query)) : send(response, action === "insert" ? 201 : 204);

    if (action === "select") return send(response, 200, shape(rows(name).filter((r) => mine(r) && wanted(r)), query));

    if (action === "update") {
      if (!service && table.updates && Object.keys(body).some((column) => !table.updates.includes(column))) {
        return denied();
      }
      const found = rows(name).filter((r) => mine(r) && wanted(r));
      if (!found.every((r) => mine({ ...r, ...body }))) return denied();
      for (const row of found) {
        const before = { ...row };
        Object.assign(row, body);
        if (name === "email_choices") logChoice(row, before);
      }
      save();
      return answer(200, found);
    }

    if (action === "delete") {
      const found = rows(name).filter((r) => mine(r) && wanted(r));
      state.tables[name] = rows(name).filter((r) => !found.includes(r));
      save();
      return answer(200, found);
    }

    const prefer = request.headers.prefer ?? "";
    const conflict = query.get("on_conflict")?.split(",") ?? table.key;
    const written = [];
    const changes = [];
    const next = rows(name).map((r) => ({ ...r }));
    for (const incoming of Array.isArray(body) ? body : [body]) {
      const row = { ...incoming };
      if (table.owner && !service) row[table.owner] ??= who.user.id;
      for (const [column, make] of Object.entries(table.defaults)) if (!(column in row)) row[column] = make();
      if (!mine(row)) return denied();
      const owner = row[table.owner ?? "user_id"];
      if (owner != null && !state.users[owner]) return restError(response, 409, "23503", "foreign key violation");
      const clash = next.find((r) => conflict.every((c) => row[c] !== undefined && r[c] === row[c]));
      if (!clash) {
        next.push(row);
        written.push(row);
        changes.push([row, null]);
      } else if (prefer.includes("resolution=merge-duplicates")) {
        if (!mine(clash) || (!service && !table.reader.includes("update"))) return denied();
        const before = { ...clash };
        Object.assign(clash, incoming);
        written.push(clash);
        changes.push([clash, before]);
      } else if (!prefer.includes("resolution=ignore-duplicates")) {
        return restError(response, 409, "23505", "duplicate key value violates unique constraint");
      }
    }
    // All rows or none, as one statement is in Postgres.
    state.tables[name] = next;
    if (name === "email_choices") for (const [row, before] of changes) logChoice(row, before);
    save();
    return answer(201, written);
  }

  // ---- Resend ----

  async function emails(request, response) {
    if (request.headers.authorization !== `Bearer ${DEV_KEYS.resend}`) {
      return send(response, 401, { name: "missing_api_key", message: "Missing API key" });
    }
    if (!request.headers["user-agent"]) {
      return send(response, 403, { name: "validation_error", message: "A User-Agent header is required" });
    }
    const raw = await readBody(request);
    const mail = JSON.parse(raw);
    if (!mail.from || !mail.to?.length || !mail.subject || !(mail.html || mail.text)) {
      return send(response, 422, { name: "missing_required_field", message: "Missing a required field" });
    }
    const key = request.headers["idempotency-key"];
    const before = key && state.idempotency[key];
    if (before) {
      if (before.hash !== sha256(raw)) {
        return send(response, 409, { name: "invalid_idempotent_request", message: "Same key, different body" });
      }
      return send(response, 200, { id: before.id });
    }
    const id = randomUUID();
    const stamp = now().replace(/[:.]/g, "-");
    const base = `${stamp}-${id.slice(0, 8)}`;
    writeFileSync(path.join(outbox, `${base}.html`), mail.html ?? "");
    const headers = Object.entries(mail.headers ?? {}).map(([k, v]) => `${k}: ${v}`);
    writeFileSync(
      path.join(outbox, `${base}.txt`),
      [`From: ${mail.from}`, `To: ${[mail.to].flat().join(", ")}`, `Subject: ${mail.subject}`, ...headers, "", mail.text ?? ""].join(
        "\n",
      ),
    );
    state.mail.push({ base, to: [mail.to].flat(), subject: mail.subject, at: now() });
    if (key) state.idempotency[key] = { hash: sha256(raw), id };
    save();
    log(`Email saved: ${path.join(outbox, `${base}.html`)}`);
    send(response, 200, { id });
  }

  // ---- The stand-in's own page: codes and mail ----

  function inbox(response) {
    const codes = Object.entries(state.otps)
      .filter(([, o]) => o.code && o.expires > Date.now())
      .map(([email, o]) => `<tr><td>${escapeHtml(email)}</td><td><strong>${o.code}</strong></td></tr>`);
    const mail = state.mail
      .slice(-30)
      .reverse()
      .map((m) => `<tr><td><a href="/outbox/${m.base}.html">${escapeHtml(m.subject)}</a></td><td>${escapeHtml(m.to.join(", "))}</td></tr>`);
    send(
      response,
      200,
      page(
        "Stand-in inbox",
        `<h1>Stand-in for Supabase and Resend</h1>
<p>The site is at <a href="${escapeHtml(siteUrl)}/account">${escapeHtml(siteUrl)}</a>. Reload this page for new mail.</p>
<h2>Sign-in codes</h2>${codes.length ? `<table>${codes.join("")}</table>` : "<p>None waiting.</p>"}
<h2>Mail</h2>${mail.length ? `<table>${mail.join("")}</table>` : "<p>Nothing sent yet.</p>"}`,
      ),
    );
  }

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://127.0.0.1");
      // A web page elsewhere must not be able to read this through a DNS trick.
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(request.headers.host ?? "")) return send(response, 403);
      const apikey = request.headers.apikey;
      const key = apikey === DEV_KEYS.secret ? "secret" : apikey === DEV_KEYS.publishable ? "publishable" : null;
      if (url.pathname.startsWith("/auth/v1/")) {
        return await auth(request, response, url, url.pathname.slice("/auth/v1".length), key);
      }
      if (url.pathname.startsWith("/rest/v1/")) {
        return await rest(request, response, url, url.pathname.slice("/rest/v1".length), key);
      }
      if (request.method === "POST" && url.pathname === "/emails") return await emails(request, response);
      if (request.method === "GET" && url.pathname === "/") return inbox(response);
      const saved = /^\/outbox\/([\w-]+\.html)$/.exec(url.pathname);
      if (saved && existsSync(path.join(outbox, saved[1]))) {
        return send(response, 200, readFileSync(path.join(outbox, saved[1]), "utf8"), {
          "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
        });
      }
      send(response, 404, { message: "Not found" });
    } catch (error) {
      log(`Stand-in error: ${error.message}`);
      if (!response.headersSent) send(response, 500, { code: "XX000", message: error.message });
    }
  });

  return { server, state };
}

/** What the site needs in its environment to use a stand-in at `url`. */
export function devEnv(url, siteUrl) {
  return {
    SITE_URL: siteUrl,
    SUPABASE_URL: url,
    SUPABASE_PUBLISHABLE_KEY: DEV_KEYS.publishable,
    SUPABASE_SECRET_KEY: DEV_KEYS.secret,
    SEND_EMAIL_HOOK_SECRET: DEV_KEYS.hookSecret,
    ACCOUNTS_PROVIDERS: "google,github,email",
    RESEND_API_URL: url,
    RESEND_API_KEY: DEV_KEYS.resend,
    RESEND_WEBHOOK_SECRET: DEV_KEYS.webhookSecret,
    EMAIL_FROM: "StudyQuantum <reader@example.com>",
    REPORTS_TO_EMAIL: "reader@example.com",
    UNSUBSCRIBE_SECRET: DEV_KEYS.unsubscribe,
    CRON_SECRET: DEV_KEYS.cron,
  };
}

// ---- Run it ----

function main() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL) {
    console.error("The accounts stand-in never runs in production.");
    process.exit(1);
  }
  const sitePort = Number(process.env.DEV_ACCOUNTS_SITE_PORT ?? 3200);
  const port = Number(process.env.DEV_ACCOUNTS_PORT ?? 54329);
  const siteUrl = `http://localhost:${sitePort}`;
  const url = `http://127.0.0.1:${port}`;
  const dataDir = path.join(ROOT, ".dev-accounts");
  const { server } = createStandIn({ dataDir, siteUrl, log: (line) => console.log(`[stand-in] ${line}`) });

  server.on("error", (error) => {
    console.error(`[stand-in] could not start on port ${port}: ${error.message}`);
    process.exit(1);
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`[stand-in] codes and mail: ${url}`);
    console.log(`[stand-in] data: ${dataDir} (delete db.json to start again)`);
    if (process.argv.includes("--no-next")) return;

    // Its own tsconfig, so that Next does not add its folder to the shared one.
    const tsconfig = path.join(dataDir, "tsconfig.json");
    if (!existsSync(tsconfig)) writeFileSync(tsconfig, `${JSON.stringify({ extends: "../tsconfig.json" }, null, 2)}\n`);
    // Next points next-env.d.ts at whichever folder ran last; put it back after.
    const nextEnv = path.join(ROOT, "next-env.d.ts");
    const before = existsSync(nextEnv) ? readFileSync(nextEnv, "utf8") : null;

    const next = spawn(
      process.execPath,
      [path.join(ROOT, "node_modules/next/dist/bin/next"), "dev", "-p", String(sitePort), "-H", "localhost"],
      {
        cwd: ROOT,
        stdio: "inherit",
        env: {
          ...process.env,
          ...devEnv(url, siteUrl),
          NEXT_DIST_DIR: ".dev-accounts/next",
          SQ_LEAN_DEV: "1",
          NEXT_TSCONFIG_PATH: ".dev-accounts/tsconfig.json",
        },
      },
    );
    const restore = () => {
      if (before !== null) writeFileSync(nextEnv, before);
    };
    next.on("exit", (code) => {
      restore();
      server.close();
      process.exit(code ?? 0);
    });
    for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => next.kill(signal));
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
