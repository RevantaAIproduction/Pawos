import { NextResponse } from "next/server";
import { rejectCrossOrigin, requireAccount } from "../../../../lib/account/api";
import { isValidTimeZone } from "../../../../lib/time/timezone";

/** Stores a user's explicit IANA preference in their authenticated account metadata. */
export async function GET() {
  const guard = await requireAccount();
  if (!guard.ok) return guard.response;
  const metadata = guard.account.user.user_metadata as Record<string, unknown> | undefined;
  return NextResponse.json({ ok: true, timezone: isValidTimeZone(metadata?.timezone) ? metadata.timezone : null });
}

export async function PUT(request: Request) {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;
  const guard = await requireAccount();
  if (!guard.ok) return guard.response;
  const body = await request.json().catch(() => null) as { timezone?: unknown } | null;
  // null means "automatic": remove the saved override so the browser timezone is used again.
  if (body?.timezone !== null && !isValidTimeZone(body?.timezone)) return NextResponse.json({ ok: false, code: "invalid_timezone", message: "Choose a valid IANA timezone." }, { status: 400 });
  const existing = { ...(guard.account.user.user_metadata ?? {}) } as Record<string, unknown>;
  const withoutTimeZone = Object.fromEntries(Object.entries(existing).filter(([key]) => key !== "timezone"));
  const metadata = body?.timezone === null ? withoutTimeZone : { ...existing, timezone: body?.timezone };
  const { error } = await guard.account.supabase.auth.updateUser({ data: metadata });
  if (error) return NextResponse.json({ ok: false, code: "failed", message: "Could not save your timezone." }, { status: 500 });
  return NextResponse.json({ ok: true, timezone: body?.timezone ?? null });
}
