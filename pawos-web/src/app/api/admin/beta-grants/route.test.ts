import { beforeEach, describe, expect, it, vi } from "vitest";

type TargetUser = { id: string; email: string };
type GrantInsert = { user_id: string; tier: string; reason: string; granted_by: string; expires_at: string };

const state = vi.hoisted(() => ({ target: { id: "target-user-id", email: "srikharsharan097@gmail.com" } as TargetUser, inserted: null as GrantInsert | null }));
vi.mock("../../../../lib/admin/betaEntitlement", () => ({
  betaAdminContext: async () => ({ ok: true, admin: { userId: "admin-user-id", email: "admin@example.com", service: { auth: { admin: { listUsers: async () => ({ data: { users: [state.target] }, error: null }) } }, from: () => ({ insert: (row: GrantInsert) => { state.inserted = row; return { select: () => ({ single: async () => ({ data: { id: "grant-id", ...row }, error: null }) }) }; } }) } } }),
  findAuthUserByEmail: async (_service: unknown, email: string) => email === state.target.email ? state.target : null,
}));

import { POST } from "./route";

describe("POST /api/admin/beta-grants", () => {
  beforeEach(() => { state.inserted = null; });
  it("creates a user-scoped, reasoned, expiring grant without a subscription/payment record", async () => {
    const response = await POST(new Request("https://pawos.test/api/admin/beta-grants", { method: "POST", body: JSON.stringify({ targetEmail: state.target.email, tier: "pro", reason: "External CLI beta testing", durationDays: 7 }) }));
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.grant.user_id).toBe(state.target.id);
    expect(state.inserted).toMatchObject({ user_id: state.target.id, tier: "pro", reason: "External CLI beta testing", granted_by: "admin-user-id" });
    expect(Date.parse(state.inserted.expires_at) - Date.now()).toBeGreaterThan(6.9 * 86_400_000);
    expect(JSON.stringify(state.inserted)).not.toMatch(/razorpay|payment|invoice/i);
  });
  it("rejects invalid tier and duration", async () => {
    const response = await POST(new Request("https://pawos.test/api/admin/beta-grants", { method: "POST", body: JSON.stringify({ targetEmail: state.target.email, tier: "team", reason: "test", durationDays: 365 }) }));
    expect(response.status).toBe(400);
    expect(state.inserted).toBeNull();
  });
});
