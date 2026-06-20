import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { timeAgo, distanceM, getEventConfig } from "../utils.js";
import { EVENT_TYPES } from "../constants.js";

describe("timeAgo", () => {
  it("returns 'ahora mismo' for < 1 minute", () => {
    const iso = new Date(Date.now() - 30000).toISOString();
    expect(timeAgo(iso)).toBe("ahora mismo");
  });

  it("returns minutes for < 1 hour", () => {
    const iso = new Date(Date.now() - 5 * 60000).toISOString();
    expect(timeAgo(iso)).toBe("hace 5 min");
  });

  it("returns hours for >= 1 hour", () => {
    const iso = new Date(Date.now() - 2 * 3600000).toISOString();
    expect(timeAgo(iso)).toBe("hace 2h");
  });
});

describe("distanceM", () => {
  it("returns ~0 for identical points", () => {
    expect(distanceM(10.49, -66.88, 10.49, -66.88)).toBeCloseTo(0);
  });

  it("returns roughly correct distance between two Caracas points", () => {
    // ~1.1 km apart approx
    const d = distanceM(10.488, -66.879, 10.498, -66.879);
    expect(d).toBeGreaterThan(1000);
    expect(d).toBeLessThan(1200);
  });

  it("returns non-zero for different points", () => {
    expect(distanceM(10.0, -66.0, 10.1, -66.1)).toBeGreaterThan(0);
  });
});

describe("getEventConfig", () => {
  it("returns matching event type by key", () => {
    const cfg = getEventConfig("robo", EVENT_TYPES);
    expect(cfg.key).toBe("robo");
    expect(cfg.label).toBe("Robo");
  });

  it("falls back to first event type for unknown key", () => {
    const cfg = getEventConfig("unknown_key", EVENT_TYPES);
    expect(cfg).toEqual(EVENT_TYPES[0]);
  });

  it("returns correct color for tiroteo", () => {
    const cfg = getEventConfig("tiroteo", EVENT_TYPES);
    expect(cfg.color).toBe("#C0392B");
  });
});
