import type { User } from "./types";
import { getLang } from "./lib/i18n";
import { pageFor, showStatus } from "./lib/status";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3003";

// Cookie-based auth — no localStorage token needed, but export for compatibility
export const token = {
  get: () => "",
  set: (_t: string) => {},
  clear: () => {},
};

async function req<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).catch(() => null);
  if (method === "GET") {
    const code = pageFor(res?.status);
    const signedOut = path === "/user/me" && (code === 401 || code === 403);
    if (code && !signedOut) showStatus(code);
  }
  if (!res) throw new Error("Can't reach the server");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message ?? "Request failed");
  return data as T;
}

export const api = {
  auth: {
    signup: (email: string, password: string) =>
      req("POST", "/auth/signup", { email, password }),
    signin: (email: string, password: string) =>
      req<{ user: User }>("POST", "/auth/signin", { email, password }),
    logout: () => req("POST", "/auth/logout"),
  },
  user: {
    me: () => req<{ user: User }>("GET", "/user/me"),
    update: (data: Partial<User>) => req<{ user: User }>("PUT", "/user/me", data),
    delete: () => req("DELETE", "/user/me"),
  },
  test: {
    questions: () =>
      req<{ ocean: unknown; asrs: unknown; mctq: unknown }>(
        "GET", `/test/questions?lang=${getLang()}`
      ),
    saveOcean: (result: unknown) => req<{ user: User }>("POST", "/test/ocean", { result }),
    saveAsrs: (result: unknown) => req<{ user: User }>("POST", "/test/asrs", { result }),
    saveMctq: (result: unknown) => req<{ user: User }>("POST", "/test/mctq", { result }),
  },
};
