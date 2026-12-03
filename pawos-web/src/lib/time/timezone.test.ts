import { describe, expect, it } from "vitest";
import { accountTimeZone, formatInTimeZone, isValidTimeZone, resolveTimeZone, timeContext } from "./timezone";

describe("PawOS Web timezone", () => {
  it("uses explicit, saved, browser then UTC priority", () => {
    expect(resolveTimeZone("Europe/London", "Asia/Kolkata", "Asia/Singapore")).toBe("Europe/London");
    expect(resolveTimeZone("bad/zone", "Asia/Kolkata", "Asia/Singapore")).toBe("Asia/Kolkata");
    expect(resolveTimeZone(undefined, undefined, "bad/zone")).toBe("UTC");
  });
  it("validates IANA names", () => {
    expect(isValidTimeZone("Asia/Kolkata")).toBe(true);
    expect(isValidTimeZone("America/New_York")).toBe(true);
    expect(isValidTimeZone("UTC+05:30")).toBe(false);
  });
  it("generates DST-aware local context", () => {
    expect(timeContext(new Date("2026-03-08T07:30:00Z"), "America/New_York").utc_offset).toBe("-04:00");
    expect(timeContext(new Date("2026-12-02T12:00:00Z"), "Asia/Kolkata").local_datetime).toContain("17:30:00+05:30");
    expect(timeContext(new Date("2026-12-02T12:00:00Z"), "Asia/Singapore").utc_offset).toBe("+08:00");
  });
  it("formats historical UTC messages in the selected timezone", () => {
    expect(formatInTimeZone("2026-12-02T23:30:00Z", "Europe/Helsinki", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })).toContain("03");
    expect(accountTimeZone({ timezone: "Europe/London" })).toBe("Europe/London");
    expect(accountTimeZone({ timezone: "invalid" })).toBe("UTC");
  });
});
