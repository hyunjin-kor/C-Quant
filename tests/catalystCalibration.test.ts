import { describe, it, expect } from "vitest";
import {
  EVENT_RESULTS,
  EVENT_STUDY_CONFIG,
  SCENARIO_RESULTS,
  getInteractionMultiplier
} from "../src/data/catalystCalibration";
import { catalystEventLog } from "../src/data/catalystEventLog";
import {
  catalystScenarios,
  HEURISTIC_INTERACTION_MULTIPLIERS
} from "../src/data/catalystScenarios";
import { getPriceAnchorsByMarket } from "../src/data/historicalPriceAnchors";

describe("month-end closes", () => {
  it("cover every calendar month without a gap", () => {
    for (const [market, closes] of Object.entries(getPriceAnchorsByMarket())) {
      const months = closes.map(({ month }) => {
        const [year, index] = month.split("-").map(Number);
        return year * 12 + index;
      });
      months.slice(1).forEach((month, i) => {
        expect(month - months[i], `${market} after ${closes[i].month}`).toBe(1);
      });
    }
  });

  it("are positive and dated inside their month", () => {
    for (const closes of Object.values(getPriceAnchorsByMarket())) {
      for (const { month, date, close } of closes) {
        expect(date.slice(0, 7)).toBe(month);
        expect(close).toBeGreaterThan(0);
      }
    }
  });
});

describe("event study results", () => {
  it("only refer to logged events and existing scenarios", () => {
    const events = new Map(catalystEventLog.map((event) => [event.id, event.scenarioId]));
    const scenarios = new Set(catalystScenarios.map((scenario) => scenario.id));
    for (const result of EVENT_RESULTS.values()) {
      expect(events.get(result.eventId)).toBe(result.scenarioId);
      if (result.scenarioId) expect(scenarios.has(result.scenarioId)).toBe(true);
    }
  });

  it("never accept a scenario with too few windows", () => {
    for (const result of SCENARIO_RESULTS.values()) {
      if (result.passes) {
        expect(result.observations).toBeGreaterThanOrEqual(EVENT_STUDY_CONFIG.minObservations);
      }
    }
  });
});

describe("getInteractionMultiplier", () => {
  const sample = catalystScenarios[0];

  it("reports backtest status only for scenarios that passed every test", () => {
    for (const scenario of catalystScenarios) {
      const { multiplier, status, evidence } = getInteractionMultiplier(scenario);
      if (evidence?.passes) {
        expect([status, multiplier]).toEqual(["backtest", evidence.multiplier]);
      } else {
        expect([status, multiplier]).toEqual([
          "heuristic",
          HEURISTIC_INTERACTION_MULTIPLIERS[scenario.interactionEffect]
        ]);
      }
    }
  });

  it("prefers a reviewed value written in the scenario", () => {
    const result = getInteractionMultiplier({ ...sample, reviewedMultiplier: 1.42 });
    expect([result.status, result.multiplier]).toEqual(["calibrated", 1.42]);
  });

  it("has no evidence for a scenario without scored events", () => {
    expect(getInteractionMultiplier({ ...sample, id: "no-events" }).evidence).toBeNull();
  });
});
