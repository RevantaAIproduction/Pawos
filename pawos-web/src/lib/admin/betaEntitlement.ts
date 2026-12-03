import { createClient as createAuthClient } from "@supabase/supabase-js";
import { createSupabaseClient as createServiceClient } from "../supabase/server-admin";
import { isPawosAdmin } from "./isPawosAdmin";

export type BetaAdminContext = { userId: string; email: string; service: ReturnType<typeof createServiceClient> };

export async function betaAdminContext(request: Request): Promise<{ ok: true; admin: BetaAdminContext } | { ok: false; status: number; reason: string }> {
  const auth = request.headers.get("authorization") ?? "";
  const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(auth);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!match || !url || !anon) return { ok: false, status: 401, reason: "Authentication required." };
  const token = match[1]!;
  const client = createAuthClient(url, anon, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user?.email) return { ok: false, status: 401, reason: "Invalid or expired session." };
  if (!(await isPawosAdmin(token))) return { ok: false, status: 403, reason: "Administrator access required." };
  try {
    return { ok: true, admin: { userId: data.user.id, email: data.user.email, service: createServiceClient() } };
  } catch {
    return { ok: false, status: 503, reason: "Administrative service is unavailable." };
  }
}

export async function findAuthUserByEmail(service: ReturnType<typeof createServiceClient>, email: string) {
  const normalized = email.trim().toLowerCase();
  for (let page = 1; page <= 100; page++) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const found = data.users.find((user) => user.email?.toLowerCase() === normalized);
    if (found) return found;
    if (data.users.length < 1000) return null;
  }
  throw new Error("User directory exceeded the safe lookup limit.");
}
