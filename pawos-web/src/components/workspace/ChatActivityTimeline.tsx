"use client";

import { useEffect, useState } from "react";

type Event = { id: number; stage: "accepted" | "generating" | "saving" | "completed" | "failed"; detail: string | null; created_at: string };
const LABEL: Record<Event["stage"], string> = {
  accepted: "Request accepted",
  generating: "Generating response",
  saving: "Saving conversation",
  completed: "Completed",
  failed: "Stopped",
};

/** Polls persisted server events so an interrupted stream or reopened tab can recover the same truthful timeline. */
export function ChatActivityTimeline({ requestId, active }: { requestId: string | null; active: boolean }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    if (!requestId) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const read = async () => {
      try {
        const response = await fetch(`/api/web-chat/requests/${encodeURIComponent(requestId)}/events`, { cache: "no-store" });
        const data = await response.json().catch(() => null) as { available?: boolean; events?: Event[] } | null;
        if (alive && data) {
          setAvailable(data.available !== false);
          if (data.events) setEvents(data.events);
        }
      } catch {
        // Keep the last known events; polling will resume after a short interruption.
      }
      if (alive && active) timer = setTimeout(read, 1000);
    };
    void read();
    return () => { alive = false; if (timer) clearTimeout(timer); };
  }, [requestId, active]);

  if (!requestId) return null;
  if (!available) return <p className="mt-2 text-xs text-neutral-500">Activity details are unavailable for this request.</p>;
  if (events.length === 0) return <p className="mt-2 text-xs text-neutral-500">Preparing request activity…</p>;
  return (
    <ol className="mt-2 space-y-1.5 border-l border-neutral-700 pl-3" aria-label="Request activity">
      {events.map((event) => (
        <li key={event.id} className={`text-xs ${event.stage === "failed" ? "text-red-300" : event.stage === "completed" ? "text-emerald-300" : "text-neutral-400"}`}>
          {LABEL[event.stage]}{event.detail ? ` — ${event.detail}` : ""}
        </li>
      ))}
    </ol>
  );
}
