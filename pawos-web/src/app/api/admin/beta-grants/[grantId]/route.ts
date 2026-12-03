import { NextResponse } from "next/server";
import { betaAdminContext } from "../../../../../lib/admin/betaEntitlement";

export async function DELETE(request: Request, context: { params: Promise<{ grantId: string }> }) {
  const auth = await betaAdminContext(request);
  if (!auth.ok) return NextResponse.json({ ok: false, reason: auth.reason }, { status: auth.status });
  const { grantId } = await context.params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(grantId)) return NextResponse.json({ ok: false, reason: "Invalid grant ID." }, { status: 400 });
  const { data, error } = await auth.admin.service.from("user_beta_entitlement_grants").update({ revoked_at: new Date().toISOString(), revoked_by: auth.admin.userId }).eq("id", grantId).is("revoked_at", null).select("id,user_id,tier,revoked_at,revoked_by").maybeSingle();
  if (error) return NextResponse.json({ ok: false, reason: "Could not revoke beta grant." }, { status: 500 });
  if (!data) return NextResponse.json({ ok: false, reason: "Active grant not found." }, { status: 404 });
  return NextResponse.json({ ok: true, grant: data });
}
