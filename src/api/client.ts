/**
 * EatProtein API client.
 *
 * Every API reply is an envelope:
 *   { status, statusCode, responseCode, result, message, itemCount? }
 * statusCode 204 means "no records" (status true, result null).
 *
 * Settings (see .env.example):
 *   VITE_API_BASE_URL    base of the API. In dev, "/api" goes through the Vite proxy.
 *   VITE_API_ACCESS_KEY  value of the api-access-key header every app sends.
 *   VITE_IMAGE_BASE_URL  where relative image paths (api/writable/uploads/...) are served.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "") + "/";
const ACCESS_KEY = import.meta.env.VITE_API_ACCESS_KEY || "";
const IMAGE_BASE_URL = (import.meta.env.VITE_IMAGE_BASE_URL || "").replace(/\/+$/, "") + "/";

export interface Envelope<T = unknown> {
  status: boolean;
  statusCode: number;
  responseCode?: number;
  result: T;
  message: string;
  itemCount?: { totalFilterCount?: number; pageCount?: number };
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly statusCode: number,
    readonly result: unknown = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | null | undefined>;

function url(path: string, query?: Query): string {
  const u = BASE_URL + path.replace(/^\/+/, "");
  if (!query) return u;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.append(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${u}${u.includes("?") ? "&" : "?"}${qs}` : u;
}

/** Turns validation results ({field: message}) or a string result into one readable message. */
function errorMessage(env: Partial<Envelope>): string {
  const r = env.result;
  if (r && typeof r === "object" && !Array.isArray(r)) {
    const parts = Object.values(r as Record<string, unknown>).filter((v) => typeof v === "string");
    if (parts.length) return parts.join(" ");
  }
  if (typeof r === "string" && r) return r;
  return env.message || "Something went wrong";
}

async function send<T>(method: string, path: string, opts: { query?: Query; json?: unknown; form?: FormData } = {}): Promise<Envelope<T>> {
  const headers: Record<string, string> = { "api-access-key": ACCESS_KEY };
  let body: BodyInit | undefined;
  if (opts.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.json);
  } else if (opts.form) {
    body = opts.form;
  }

  let res: Response;
  try {
    res = await fetch(url(path, opts.query), { method, headers, body });
  } catch {
    throw new ApiError("Cannot reach the EatProtein API. Is it running?", 0);
  }

  const text = await res.text();
  let env: Envelope<T> | null = null;
  try {
    env = text ? (JSON.parse(text) as Envelope<T>) : null;
  } catch {
    env = null;
  }

  if (!env || typeof env !== "object" || !("status" in env)) {
    if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status);
    // A few legacy endpoints answer plain text.
    return { status: true, statusCode: res.status, result: text as unknown as T, message: "" };
  }
  if (!res.ok || env.status === false) {
    throw new ApiError(errorMessage(env), env.statusCode || res.status, env.result);
  }
  return env;
}

export const api = {
  get: <T = any>(path: string, query?: Query) => send<T>("GET", path, { query }),
  post: <T = any>(path: string, json?: unknown, query?: Query) => send<T>("POST", path, { json: json ?? {}, query }),
  put: <T = any>(path: string, json?: unknown) => send<T>("PUT", path, { json: json ?? {} }),
  delete: <T = any>(path: string, query?: Query) => send<T>("DELETE", path, { query }),
  upload: <T = any>(path: string, form: FormData) => send<T>("POST", path, { form }),
};

/** The result as a list ([] for "no records"). */
export async function list<T = any>(p: Promise<Envelope<T[] | null>>): Promise<T[]> {
  const env = await p;
  return Array.isArray(env.result) ? env.result : [];
}

/** Uploads one file as multipart "file", plus extra fields (usually id). */
export function uploadFile<T = any>(path: string, file: File, fields: Record<string, string | number> = {}) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, String(v));
  form.append("file", file);
  return api.upload<T>(path, form);
}

/** Promise.all with at most `limit` calls in flight (for per-row lookups). */
export async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/** The panel's ImageUpload widget hands back a data: URL; uploads need a File. */
export function dataUrlToFile(dataUrl: string, name = "image"): File | null {
  const m = /^data:([^;]+);base64,(.*)$/.exec(dataUrl);
  if (!m) return null;
  const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
  const ext = m[1].includes("png") ? "png" : "jpg";
  return new File([bytes], `${name}.${ext}`, { type: m[1] });
}

/** Full URL for an image path stored by the API ("" when there is none). */
export function imageUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return IMAGE_BASE_URL + path.replace(/^\/+/, "");
}

/** The API stores dates as "YYYY-MM-DD HH:MM:SS"; this keeps the date part. */
export function dateOnly(value: string | null | undefined): string {
  return value && !value.startsWith("0000") ? value.slice(0, 10) : "";
}

/** Legacy flags are "YES"/"NO" (sometimes "ACTIVE"/"INACTIVE"). */
export function isOn(value: unknown): boolean {
  return ["YES", "ACTIVE", "1", 1, true].includes(value as never);
}
