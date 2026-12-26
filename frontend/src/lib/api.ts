import products from "../data/products.json";
import categories from "../data/categories.json";
import site from "../data/site.json";
import leaders from "../data/leaders.json";

// Typed fetch layer over the FastAPI backend. Base is the relative "/api" prefix so the
// same code works in dev (Vite proxies /api → :8001) and behind a single origin in prod.
const BASE = "/api";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    super(`request failed with ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/** Human-readable message from a FastAPI error body ({detail: string | [{msg, loc}]}). */
export function errorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError) {
    const detail = (err.body as { detail?: unknown } | null)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length) {
      const d = detail[0] as { msg?: string; loc?: (string | number)[] };
      const field = d.loc?.[d.loc.length - 1];
      return `${field ? String(field).replace(/_/g, " ") + ": " : ""}${(d.msg ?? "").replace(/^Value error, /, "")}`;
    }
  }
  return fallback;
}

// Admin screens register Clerk's getToken here so admin calls carry `Authorization: Bearer`.
type TokenGetter = () => Promise<string | null>;
let tokenGetter: TokenGetter | null = null;
export function setAuthTokenGetter(fn: TokenGetter | null) {
  tokenGetter = fn;
}

async function authHeaders(): Promise<Record<string, string>> {
  const token = tokenGetter ? await tokenGetter() : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

type JsonBody = unknown;

async function raw(method: string, path: string, body?: BodyInit, headers: Record<string, string> = {}) {
  const res = await fetch(`${BASE}${path}`, { method, headers: { ...(await authHeaders()), ...headers }, body });
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new ApiError(res.status, errBody);
  }
  return res;
}

async function request<T>(method: string, path: string, body?: JsonBody): Promise<T> {
  const res = await raw(
    method,
    path,
    body === undefined ? undefined : JSON.stringify(body),
    body === undefined ? {} : { "Content-Type": "application/json" },
  );
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// export const apiGet = <T>(path: string) => request<T>("GET", path);
export const apiGet = async <T>(path: string): Promise<T> => {
  const [route, query = ""] = path.split("?");
  const params = new URLSearchParams(query);

  if (route === "/categories") {
    return categories as T;
  }

  if (route === "/site") {
    return site as T;
  }

  if (route === "/leaders") {
    return leaders as T;
  }

  if (route === "/products") {
    let result = [...products];

    if (params.get("featured") === "true") {
      result = result.filter(p => p.featured);
    }

    const category =
      params.get("category") || params.get("category_slug");

    if (category) {
      result = result.filter(p => p.category_slug === category);
    }

    const search = params.get("search") || params.get("q");

    if (search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    return result as T;
  }

  if (route.startsWith("/products/")) {
    const slug = decodeURIComponent(route.split("/")[2]);
    const product = products.find(p => p.slug === slug);

    if (!product) {
      throw new ApiError(404, { detail: "Product not found" });
    }

    return product as T;
  }

  return request<T>("GET", path);
};
export const apiPost = <T>(path: string, body?: JsonBody) => request<T>("POST", path, body ?? null);
export const apiPut = <T>(path: string, body?: JsonBody) => request<T>("PUT", path, body ?? null);
export const apiPatch = <T>(path: string, body?: JsonBody) =>
  request<T>("PATCH", path, body ?? null);
export const apiDelete = <T>(path: string) => request<T>("DELETE", path);

export async function apiUpload<T>(path: string, file: File): Promise<T> {
  const form = new FormData();
  form.append("file", file);
  const res = await raw("POST", path, form);
  return (await res.json()) as T;
}

export async function apiDownload(path: string, filename: string): Promise<void> {
  const res = await raw("GET", path);
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
