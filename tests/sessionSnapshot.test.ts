import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  compareSnapshots,
  loadSnapshot,
  saveSnapshot,
  takeSnapshot,
  type SessionSnapshot
} from "../src/lib/sessionSnapshot";
import type { LivePayload } from "../src/types";

const STORAGE_KEY = "cquant:session-snapshot";

const snapshot = (more: Partial<SessionSnapshot> = {}): SessionSnapshot => ({
  version: 2,
  savedAt: "2026-12-23T08:00:00.000Z",
  prices: { "k-ets": { instrument: "KAU26", asOf: "2026-12-22", price: 32000 } },
  activeScenarioIds: ["a"],
  ...more
});

const later = (price: number, asOf: string, instrument = "KAU26") => ({
  "k-ets": { instrument, asOf, price }
});

describe("stored snapshot", () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value)
    });
  });
  afterEach(() => {
    store.clear();
    vi.unstubAllGlobals();
  });

  it("survives a round trip", () => {
    saveSnapshot(snapshot());
    expect(loadSnapshot()).toEqual(snapshot());
  });

  it("stays as it was, with its time, after a run without any price", () => {
    saveSnapshot(snapshot());
    saveSnapshot(snapshot({ savedAt: "2026-12-24T08:00:00.000Z", prices: {} }));
    expect(loadSnapshot()).toEqual(snapshot());
  });

  it("is ignored when missing, broken or from an older version", () => {
    expect(loadSnapshot()).toBeNull();
    store.set(STORAGE_KEY, "not json");
    expect(loadSnapshot()).toBeNull();
    store.set(STORAGE_KEY, JSON.stringify({ version: 1, markets: [] }));
    expect(loadSnapshot()).toBeNull();
  });
});

describe("takeSnapshot", () => {
  it("leaves out markets without a price", () => {
    const payload = {
      fetchedAt: "2026-12-25T01:00:00.000Z",
      cards: [
        { marketId: "eu-ets", instrument: "", asOf: "", price: null },
        { marketId: "k-ets", instrument: "KAU26", asOf: "2026-12-24", price: 33000 }
      ]
    } as unknown as LivePayload;
    expect(takeSnapshot(payload, ["a"])).toEqual({
      version: 2,
      savedAt: "2026-12-25T01:00:00.000Z",
      prices: { "k-ets": { instrument: "KAU26", asOf: "2026-12-24", price: 33000 } },
      activeScenarioIds: ["a"]
    });
  });
});

describe("compareSnapshots", () => {
  it("reports newer prices and scenarios that started or ended", () => {
    const changes = compareSnapshots(
      snapshot(),
      snapshot({ prices: later(33600, "2026-12-24"), activeScenarioIds: ["b"] })
    );
    expect(changes?.since).toBe("2026-12-23T08:00:00.000Z");
    expect(changes?.prices).toHaveLength(1);
    expect(changes?.prices[0].changePct).toBeCloseTo(5);
    expect(changes?.startedScenarioIds).toEqual(["b"]);
    expect(changes?.endedScenarioIds).toEqual(["a"]);
  });

  it("does not compare two allowance years with each other", () => {
    const current = snapshot({ prices: later(12000, "2026-12-24", "KAU27") });
    expect(compareSnapshots(snapshot(), current)).toBeNull();
  });

  it("stays silent without an earlier session or a newer price", () => {
    expect(compareSnapshots(null, snapshot())).toBeNull();
    expect(
      compareSnapshots(snapshot(), snapshot({ prices: later(33000, "2026-12-22") }))
    ).toBeNull();
  });
});
