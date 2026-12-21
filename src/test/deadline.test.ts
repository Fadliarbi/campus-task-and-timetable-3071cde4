import { describe, expect, it } from "vitest";

import { countdownLabel, getUrgency } from "@/lib/deadline";

const now = new Date(2026, 11, 21, 10, 0, 0);
const at = (d: number, h: number) => new Date(2026, 11, d, h, 0, 0).toISOString();

describe("deadline urgency", () => {
  it("marks finished tasks as selesai even when the deadline has passed", () => {
    expect(getUrgency(at(19, 8), true, now)).toBe("selesai");
  });
  it("marks a passed deadline as terlambat", () => {
    expect(getUrgency(at(21, 9), false, now)).toBe("terlambat");
  });
  it("marks a deadline later the same day as hari-ini", () => {
    expect(getUrgency(at(21, 23), false, now)).toBe("hari-ini");
  });
  it("marks a deadline within 3 days as segera", () => {
    expect(getUrgency(at(24, 9), false, now)).toBe("segera");
  });
  it("marks a deadline more than 3 days away as aman", () => {
    expect(getUrgency(at(24, 11), false, now)).toBe("aman");
  });
});

describe("countdown label", () => {
  it("counts hours and days until the deadline", () => {
    expect(countdownLabel(at(21, 15), now)).toBe("5 jam lagi");
    expect(countdownLabel(at(23, 12), now)).toBe("2 hari lagi");
  });
  it("says how late an overdue task is", () => {
    expect(countdownLabel(at(20, 9), now)).toBe("Terlambat 1 hari");
  });
});
