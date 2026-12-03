/** IANA timezone helpers shared by PawOS Web UI and server requests. */
export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 100) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; }
}

export function resolveTimeZone(explicit?: unknown, saved?: unknown, browser?: unknown): string {
  return [explicit, saved, browser, "UTC"].find(isValidTimeZone) as string;
}

export function browserTimeZone(): string {
  return resolveTimeZone(undefined, undefined, Intl.DateTimeFormat().resolvedOptions().timeZone);
}

export function formatInTimeZone(instant: string | number | Date, timeZone: string, options: Intl.DateTimeFormatOptions = {}): string {
  const date = instant instanceof Date ? instant : new Date(instant);
  if (!Number.isFinite(date.getTime())) return "Time unavailable";
  const hasParts = Object.keys(options).some((key) => ["year", "month", "day", "hour", "minute", "second", "weekday"].includes(key));
  return new Intl.DateTimeFormat(undefined, { ...(hasParts ? {} : { dateStyle: "medium", timeStyle: "short" }), ...options, timeZone: resolveTimeZone(timeZone) }).format(date);
}

export function timeContext(now = new Date(), timeZone = "UTC") {
  const zone = resolveTimeZone(timeZone);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZoneName: "longOffset" }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const offset = value("timeZoneName").replace("GMT", "") || "+00:00";
  return { current_utc: now.toISOString(), timezone: zone, local_datetime: `${value("year")}-${value("month")}-${value("day")}T${value("hour")}:${value("minute")}:${value("second")}${offset}`, local_date: `${value("year")}-${value("month")}-${value("day")}`, local_time: `${value("hour")}:${value("minute")}:${value("second")}`, utc_offset: offset };
}

/** Account metadata only accepts a validated IANA name; UTC remains the safe legacy fallback. */
export function accountTimeZone(metadata: unknown): string {
  const data = metadata && typeof metadata === "object" ? metadata as Record<string, unknown> : {};
  return resolveTimeZone(data.timezone);
}
