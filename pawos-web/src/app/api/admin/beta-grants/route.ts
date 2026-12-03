import { NextResponse } from "next/server";
import { betaAdminContext, findAuthUserByEmail } from "../../../../lib/admin/betaEntitlement";

export async function POST(request: Request) {
  const auth = await betaAdminContext(request);
  if (!auth.ok) return NextResponse.json({ ok: false, reason: auth.reason }, { status: auth.status });
  const body = await request.json().catch(() => null) as { targetEmail?: unknown; tier?: unknown; reason?: unknown; durationDays?: unknown } | null;
  const email = typeof body?.targetEmail === "string" ? body.targetEmail.trim().toLowerCase() : "";
  const tier = body?.tier;
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  const days = body?.durationDays;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !["pro", "proMax"].includes(String(tier)) || !reason || reason.length > 500 || !Number.isInteger(days) || Number(days) < 1 || Number(days) > 30) {
    return NextResponse.json({ ok: false, reason: "Provide a valid target email, Pro tier, reason, and duration from 1 to 30 days." }, { status: 400 });
  }
  try {
    const target = await findAuthUserByEmail(auth.admin.service, email);
    if (!target) return NextResponse.json({ ok: false, reason: "Target account was not found." }, { status: 404 });
    const expiresAt = new Date(Date.now() + Number(days) * 86_400_000).toISOString();
    const { data, error } = await auth.admin.service.from("user_beta_entitlement_grants").insert({ user_id: target.id, tier, reason, granted_by: auth.admin.userId, expires_at: expiresAt }).select("id,user_id,tier,reason,granted_by,created_at,expires_at").single();
    if (error) throw error;
    return NextResponse.json({ ok: true, grant: data }, { status: 201 });
  } catch (error) {
    console.error("[admin/beta-grants] grant failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ ok: false, reason: "Could not create beta grant." }, { status: 500 });
  }
}
