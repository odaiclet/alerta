import { describe, it, expect } from "vitest";
import { EVENT_TYPES, SEVERITY, CITIES, DEMO_EVENTS } from "../constants.js";

describe("EVENT_TYPES", () => {
  it("has 7 event types", () => {
    expect(EVENT_TYPES).toHaveLength(7);
  });

  it("every type has required fields", () => {
    for (const et of EVENT_TYPES) {
      expect(et).toHaveProperty("key");
      expect(et).toHaveProperty("label");
      expect(et).toHaveProperty("icon");
      expect(et).toHaveProperty("color");
      expect(et).toHaveProperty("bg");
    }
  });

  it("keys are unique", () => {
    const keys = EVENT_TYPES.map((e) => e.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("SEVERITY", () => {
  it("robo, tiroteo, secuestro are severity 3", () => {
    expect(SEVERITY.robo).toBe(3);
    expect(SEVERITY.tiroteo).toBe(3);
    expect(SEVERITY.secuestro).toBe(3);
  });

  it("accidente and protesta are severity 2", () => {
    expect(SEVERITY.accidente).toBe(2);
    expect(SEVERITY.protesta).toBe(2);
  });

  it("falla_luz and falla_agua are severity 1", () => {
    expect(SEVERITY.falla_luz).toBe(1);
    expect(SEVERITY.falla_agua).toBe(1);
  });

  it("every EVENT_TYPE key exists in SEVERITY", () => {
    for (const et of EVENT_TYPES) {
      expect(SEVERITY).toHaveProperty(et.key);
    }
  });
});

describe("CITIES", () => {
  it("includes major Venezuelan cities", () => {
    expect(CITIES).toContain("Caracas");
    expect(CITIES).toContain("Maracaibo");
    expect(CITIES).toContain("Valencia");
  });
});

describe("DEMO_EVENTS", () => {
  it("all events have required fields", () => {
    for (const ev of DEMO_EVENTS) {
      expect(ev).toHaveProperty("id");
      expect(ev).toHaveProperty("event_type");
      expect(ev).toHaveProperty("lat");
      expect(ev).toHaveProperty("lng");
      expect(ev).toHaveProperty("created_at");
      expect(ev).toHaveProperty("expires_at");
    }
  });

  it("all event_types are valid keys", () => {
    const validKeys = EVENT_TYPES.map((e) => e.key);
    for (const ev of DEMO_EVENTS) {
      expect(validKeys).toContain(ev.event_type);
    }
  });

  it("expires_at is in the future", () => {
    const now = Date.now();
    for (const ev of DEMO_EVENTS) {
      expect(new Date(ev.expires_at).getTime()).toBeGreaterThan(now);
    }
  });
});
