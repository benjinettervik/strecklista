export interface DrinkType {
  id: number;
  name: string;
  price: number;
}

export interface ReportDrinkLine {
  name: string;
  count: number;
  unit_price: number;
  subtotal: number;
}

export interface ReportPersonRow {
  person: string;
  total_cost: number;
  drinks: ReportDrinkLine[];
}

export interface TallyLine {
  name: string;
  count: number;
}

export interface TallyResponse {
  person: string;
  from: string;
  to: string;
  lines: TallyLine[];
}

const TOKEN_KEY = "strecklista_admin_token";
const VIEW_TOKEN_KEY = "strecklista_view_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string) {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getViewToken(): string | null {
  return localStorage.getItem(VIEW_TOKEN_KEY);
}
export function setViewToken(t: string) {
  localStorage.setItem(VIEW_TOKEN_KEY, t);
}
export function clearViewToken() {
  localStorage.removeItem(VIEW_TOKEN_KEY);
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) msg = data.error;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

function authHeaders(): HeadersInit {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

function viewerHeaders(): HeadersInit {
  // Admin token also satisfies viewer auth; prefer it if present.
  const t = getToken() ?? getViewToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

// ---- Public (viewer-auth required) ----

export async function fetchDrinkTypes(): Promise<DrinkType[]> {
  const res = await fetch("/api/drink-types", { headers: viewerHeaders() });
  return handle<DrinkType[]>(res);
}

export async function registerDrink(person: string, drink_type_id: number): Promise<{ drink_name: string }> {
  const res = await fetch("/api/drinks", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...viewerHeaders() },
    body: JSON.stringify({ person, drink_type_id }),
  });
  return handle(res);
}

export async function fetchTally(
  person: string,
  from?: string,
  to?: string,
): Promise<TallyResponse> {
  const params = new URLSearchParams({ person });
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const res = await fetch(`/api/tally?${params.toString()}`, { headers: viewerHeaders() });
  return handle<TallyResponse>(res);
}

// ---- Viewer ----

export async function viewerLogin(password: string): Promise<{ token: string }> {
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return handle(res);
}

export async function viewerVerify(): Promise<boolean> {
  const t = getViewToken();
  if (!t) return false;
  const res = await fetch("/api/drink-types", {
    headers: { Authorization: `Bearer ${t}` },
  });
  return res.ok;
}

// ---- Admin ----

export async function adminLogin(password: string): Promise<{ token: string }> {
  const res = await fetch("/api/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return handle(res);
}

export async function adminVerify(): Promise<boolean> {
  const res = await fetch("/api/admin/verify", { headers: authHeaders() });
  return res.ok;
}

export async function adminListTypes(): Promise<DrinkType[]> {
  const res = await fetch("/api/admin/drink-types", { headers: authHeaders() });
  return handle(res);
}

export async function adminCreateType(
  data: { name: string; price: number }
): Promise<DrinkType> {
  const res = await fetch("/api/admin/drink-types", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  return handle(res);
}

export async function adminUpdateType(
  id: number,
  data: { name: string; price: number }
): Promise<void> {
  const res = await fetch(`/api/admin/drink-types/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data),
  });
  await handle(res);
}

export async function adminDeleteType(id: number): Promise<void> {
  const res = await fetch(`/api/admin/drink-types/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  await handle(res);
}

export async function adminReport(from: string, to: string): Promise<ReportPersonRow[]> {
  const res = await fetch(`/api/admin/report?from=${from}&to=${to}`, {
    headers: authHeaders(),
  });
  return handle(res);
}
