import { NextResponse } from "next/server";
import { requireAccount } from "../../../../../../lib/account/api";

const REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

/** Durable activity timeline for one of the signed-in user's own Web requests. */
export async function GET(_request: Request, { params }: { params: Promise<{ requestId: string }> }) {
  const guard = await requireAccount();
  if (!guard.ok) return guard.response;
  const { requestId } = await params;
  if (!REQUEST_ID.test(requestId)) return NextResponse.json({ ok: false, code: "not_found" }, { status: 404 });
  const { data, error } = await guard.account.supabase
    .from("web_chat_request_events")
    .select("id, stage, detail, created_at")
    .eq("user_id", guard.account.user.id)
    .eq("request_id", requestId)
    .order("id", { ascending: true });
  // A deployment whose migration has not run yet must be visibly unavailable, not a fabricated timeline.
  if (error) return NextResponse.json({ ok: true, available: false, events: [] });
  return NextResponse.json({ ok: true, available: true, events: data ?? [] });
}
