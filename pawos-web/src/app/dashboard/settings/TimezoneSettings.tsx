"use client";

import { useEffect, useMemo, useState } from "react";
import { browserTimeZone, formatInTimeZone, isValidTimeZone, resolveTimeZone } from "../../../lib/time/timezone";
import { inputClasses, primaryButton } from "../../../components/dashboard/ui";

const COMMON = ["Asia/Kolkata", "America/New_York", "Europe/London", "Europe/Helsinki", "Asia/Singapore", "America/Toronto", "UTC"];

export function TimezoneSettings({ saved }: { saved: string | null }) {
  const detected = useMemo(browserTimeZone, []);
  const [value, setValue] = useState(saved ?? detected);
  const [automatic, setAutomatic] = useState(saved === null);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const zone = resolveTimeZone(value, saved, detected);
  useEffect(() => { if (!saved) setValue(detected); }, [saved, detected]);
  const save = async (timezone: string | null = value) => {
    if (timezone !== null && !isValidTimeZone(timezone)) return setStatus("failed");
    setStatus("saving");
    const response = await fetch("/api/account/timezone", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ timezone }) }).catch(() => null);
    if (response?.ok) {
      setAutomatic(timezone === null);
      window.dispatchEvent(new CustomEvent("pawos:timezone", { detail: timezone ?? detected }));
      setStatus("saved");
    } else setStatus("failed");
  };
  return <div className="space-y-2 text-sm text-neutral-300">
    <div className="flex flex-col gap-2 sm:flex-row"><input list="pawos-timezones" value={value} onChange={(event) => setValue(event.target.value)} className={inputClasses} aria-label="Timezone" /><datalist id="pawos-timezones">{COMMON.map((name) => <option key={name} value={name} />)}</datalist><button type="button" disabled={status === "saving"} onClick={() => void save()} className={primaryButton}>{status === "saving" ? "Saving…" : "Save"}</button></div>
    <button type="button" className="text-sky-300 underline" disabled={status === "saving"} onClick={() => { setValue(detected); void save(null); }}>Use browser timezone ({detected})</button>
    <p>{isValidTimeZone(value) ? `Current local time: ${formatInTimeZone(new Date(), zone)}` : "Enter a valid IANA timezone, for example Asia/Kolkata."}</p>
    {automatic && <p className="text-neutral-500">Automatic — follows this browser when you travel.</p>}
    {status === "saved" && <p className="text-emerald-300">Timezone saved.</p>}{status === "failed" && <p className="text-red-300">Could not save that timezone.</p>}
  </div>;
}
