import { describe, it, expect } from "vitest";
import {
  evaluateEvent,
  evaluateScenarios,
  uniformSumCdf,
  type EventResult,
  type EventStudyConfig,
  type MonthlyClose
} from "../src/lib/eventStudy";
import type { CatalystEvent } from "../src/types";

const config: EventStudyConfig = {
  preMonths: 3,
  postMonths: 2,
  minObservations: 2,
  maxAbsMove: 0.6,
  alpha: 0.05,
  multiplierRange: [0.5, 2]
};

/** 24 month-end closes from 2024-01 that alternate by ±1%, except for the given overrides. */
function buildCloses(overrides: Record<string, number> = {}): MonthlyClose[] {
  return Array.from({ length: 24 }, (_, i) => {
    const month = new Date(Date.UTC(2024, i, 1)).toISOString().slice(0, 7);
    return { month, date: `${month}-28`, close: overrides[month] ?? (i % 2 ? 101 : 100) };
  });
}

const event = (observedAt: string, scenarioId = "s") =>
  ({ id: `${scenarioId}-${observedAt}`, scenarioId, observedAt }) as CatalystEvent;

const result = (scenarioId: string, month: string, size: number, share: number): EventResult => ({
  eventId: `${scenarioId}-${month}`,
  scenarioId,
  month,
  abnormalMove: size / 10,
  size,
  monthsAtLeastAsLarge: share
});

describe("evaluateEvent", () => {
  it("scores the event month and the next one against the months before", () => {
    const closes = buildCloses({ "2025-03": 110, "2025-04": 121 });
    const scored = evaluateEvent(event("2025-03-10"), closes, config);
    expect(scored?.month).toBe("2025-03");
    // 101 -> 121 over two months; the three months before averaged about +0.33% each.
    expect(scored?.abnormalMove).toBeCloseTo(121 / 101 - 1 - (2 * 0.01) / 3, 2);
    // Only this window and the one before it, which also contains the first jump, are this large.
    expect(scored?.monthsAtLeastAsLarge).toBeCloseTo(2 / 19);
  });

  it("counts an event after the month-end close in the next month", () => {
    const scored = evaluateEvent(event("2025-02-28"), buildCloses(), config);
    expect(scored?.month).toBe("2025-02");
    const late = evaluateEvent(
      event("2025-03-01"),
      buildCloses().map((entry) =>
        entry.month === "2025-02" ? { ...entry, date: "2025-02-27" } : entry
      ),
      config
    );
    expect(late?.month).toBe("2025-03");
  });

  it("returns null when any month of the window is missing", () => {
    const closes = buildCloses();
    expect(evaluateEvent(event("2024-03-10"), closes, config)).toBeNull();
    expect(evaluateEvent(event("2025-12-10"), closes, config)).toBeNull();
    const gap = closes.filter((entry) => entry.month !== "2025-01");
    expect(evaluateEvent(event("2025-03-10"), gap, config)).toBeNull();
    expect(evaluateEvent(event("2030-01-01"), closes, config)).toBeNull();
  });

  it("uses the same contract's earlier close when the contract changes", () => {
    const rolled = buildCloses().map((entry) => {
      if (entry.month < "2025-03") return entry;
      const doubled = { ...entry, close: entry.close * 2 };
      return entry.month === "2025-03" ? { ...doubled, previousClose: 202 } : doubled;
    });
    const scored = evaluateEvent(event("2025-03-10"), rolled, config);
    expect(Math.abs(scored?.abnormalMove ?? 1)).toBeLessThan(0.03);
  });

  it("limits a single extreme move", () => {
    const closes = buildCloses({ "2025-03": 1000 });
    const scored = evaluateEvent(event("2025-02-10"), closes, config);
    expect(scored?.abnormalMove).toBe(config.maxAbsMove);
  });
});

describe("uniformSumCdf", () => {
  it("matches known values", () => {
    expect(uniformSumCdf(0.3, 1)).toBeCloseTo(0.3);
    expect(uniformSumCdf(0.5, 2)).toBeCloseTo(0.125);
    expect(uniformSumCdf(1.5, 3)).toBeCloseTo(0.5);
    expect(uniformSumCdf(4, 4)).toBeCloseTo(1);
  });
});

describe("evaluateScenarios", () => {
  const months = ["2024-05", "2024-09", "2025-02"];
  const unusual = (id: string) => months.map((month) => result(id, month, 3, 0.02));
  const ordinary = (id: string) => months.map((month) => result(id, month, 1, 0.5));

  it("accepts a scenario whose events are consistently unusual", () => {
    const [scored] = evaluateScenarios(unusual("s"), config);
    expect(scored).toMatchObject({ observations: 3, passes: true, multiplier: 2 });
    expect(scored.placeboP).toBeLessThan(0.001);
  });

  it("counts overlapping windows of one scenario once", () => {
    const [scored] = evaluateScenarios(
      ["2024-05", "2024-06", "2024-07", "2024-08"].map((month) => result("s", month, 1, 0.5)),
      config
    );
    // May and June share June, July and August share August.
    expect(scored).toMatchObject({ events: 4, observations: 2 });
  });

  it("leaves out events that belong to no scenario", () => {
    const timelineOnly = { ...result("s", "2024-05", 1, 0.5), scenarioId: undefined };
    expect(evaluateScenarios([timelineOnly], config)).toEqual([]);
  });

  it("rejects ordinary months and single events", () => {
    const scored = evaluateScenarios([...ordinary("a"), result("b", "2024-05", 9, 0.001)], config);
    expect(scored.map((scenario) => scenario.passes)).toEqual([false, false]);
  });

  it("rejects events whose size does not repeat", () => {
    const [scored] = evaluateScenarios(
      [result("s", "2024-05", 6, 0.001), result("s", "2024-09", 1, 0.1)],
      config
    );
    expect(scored.placeboP).toBeLessThan(0.05);
    expect(scored.passes).toBe(false);
  });

  it("gets stricter as more scenarios are tested", () => {
    // Two events with a share of 0.13 each: p = 0.26² / 2 = 0.034.
    const borderline = ["2024-05", "2024-09"].map((month) => result("s", month, 2, 0.13));
    expect(evaluateScenarios(borderline, config)[0].passes).toBe(true);
    const crowded = evaluateScenarios([...borderline, ...ordinary("a"), ...ordinary("b")], config);
    expect(crowded.find((scenario) => scenario.scenarioId === "s")?.passes).toBe(false);
  });
});
