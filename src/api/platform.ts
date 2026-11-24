/**
 * Nutrition and subscription staff APIs (/nutrition/admin/*, /subscriptions/admin/*).
 *
 * Besides the api-access-key header they need a staff token: the panel signs
 * in to nutrition/auth/login with the same e-mail/phone and password as the
 * admin login and sends the token as "Authorization: Bearer …". Errors come
 * back in the usual envelope, so ApiError messages are readable.
 */
import { ApiError, type Envelope } from "./client";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "") + "/";
const ACCESS_KEY = import.meta.env.VITE_API_ACCESS_KEY || "";
const TOKEN_KEY = "ep_admin_platform_token";

export type StaffClaims = { sub: string; name: string; role: string; permissions: string[]; exp: number };

/** Fired whenever the staff token is set or dropped, so the sign-in gate can update. */
export const STAFF_AUTH_EVENT = "ep-staff-auth-changed";

const store = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (t: string | null) => {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event(STAFF_AUTH_EVENT));
  },
};

/** The signed-in staff member's claims, or null when there is no valid token. */
export function staffClaims(): StaffClaims | null {
  const t = store.get();
  if (!t) return null;
  try {
    const c = JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) as StaffClaims;
    return c.exp * 1000 > Date.now() ? c : null;
  } catch {
    return null;
  }
}

export const hasPermission = (p: string) => (staffClaims()?.permissions ?? []).includes(p);
export const isPlatformAdmin = () => ["SUPER_ADMIN", "ADMIN"].includes(staffClaims()?.role ?? "");

async function send<T>(method: string, path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = { "api-access-key": ACCESS_KEY };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const t = store.get();
    if (!t || !staffClaims()) {
      store.set(null); // shows the sign-in card (StaffGate)
      throw new ApiError("Please confirm your password to continue.", 401);
    }
    headers.Authorization = `Bearer ${t}`;
  }
  let res: Response;
  try {
    res = await fetch(BASE_URL + path.replace(/^\/+/, ""), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError("Cannot reach the EatProtein API. Is it running?", 0);
  }
  const text = await res.text();
  let env: (Envelope<T> & { errors?: unknown }) | null = null;
  try {
    env = text ? JSON.parse(text) : null;
  } catch {
    env = null;
  }
  if (auth && res.status === 401) {
    // Token rejected (expired on the server, or the secret changed): ask for the password again.
    store.set(null);
    throw new ApiError("Please confirm your password to continue.", 401);
  }
  if (!res.ok || !env || env.status === false) {
    const detail = Array.isArray(env?.result) ? (env!.result as unknown[]).join("; ") : "";
    throw new ApiError(detail || env?.message || `Request failed (${res.status})`, env?.statusCode || res.status, env?.result);
  }
  return env.result;
}

/** Signs in to the staff APIs; returns the error message instead of throwing. */
export async function platformSignIn(username: string, password: string): Promise<string | null> {
  try {
    const r = await send<{ accessToken: string }>("POST", "nutrition/auth/login", { username, password }, false);
    store.set(r.accessToken);
    return null;
  } catch (e) {
    store.set(null);
    return e instanceof Error ? e.message : "Nutrition sign-in failed";
  }
}

export const platformSignOut = () => store.set(null);

const qs = (params: Record<string, unknown> = {}) => {
  const q = new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  return q ? `?${q}` : "";
};

export const platform = {
  get: <T = any>(path: string, params?: Record<string, unknown>) => send<T>("GET", path + qs(params)),
  post: <T = any>(path: string, body: unknown = {}) => send<T>("POST", path, body),
  put: <T = any>(path: string, body: unknown = {}) => send<T>("PUT", path, body),
  patch: <T = any>(path: string, body: unknown = {}) => send<T>("PATCH", path, body),
  delete: <T = any>(path: string) => send<T>("DELETE", path),
};
