import { describe, it, expect } from "vitest";
import { catalystEventLog } from "../src/data/catalystEventLog";
import { catalystScenarios } from "../src/data/catalystScenarios";

const yearsOf = (prefix: string) =>
  catalystEventLog
    .filter((event) => event.id.startsWith(prefix))
    .map((event) => event.observedAt.slice(0, 4));

describe("catalystEventLog", () => {
  it("uses every id once", () => {
    const ids = catalystEventLog.map((event) => event.id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("files events under an existing scenario of the same market", () => {
    const marketOf = new Map(catalystScenarios.map((scenario) => [scenario.id, scenario.marketId]));
    for (const event of catalystEventLog) {
      if (event.scenarioId) expect(marketOf.get(event.scenarioId), event.id).toBe(event.marketId);
    }
  });

  it("has valid dates that are not in the future", () => {
    const today = new Date().toISOString().slice(0, 10);
    for (const { id, observedAt } of catalystEventLog) {
      expect(new Date(observedAt).toISOString().slice(0, 10), id).toBe(observedAt);
      expect(observedAt <= today, id).toBe(true);
    }
  });

  it("links every event to a source", () => {
    for (const { id, references } of catalystEventLog) {
      expect(references.length, id).toBeGreaterThan(0);
      for (const { url } of references) expect(url, id).toMatch(/^https:\/\//);
    }
  });

  // Recurring events are logged for every year, so that none can be picked by its outcome.
  it("contains the yearly notices and deadlines without a gap", () => {
    const years = (from: number, to: number) =>
      Array.from({ length: to - from + 1 }, (_, i) => String(from + i));
    expect(yearsOf("eu-msr-notice-")).toEqual(years(2018, 2026));
    expect(yearsOf("eu-surrender-")).toEqual(years(2019, 2026));
    expect(yearsOf("kr-surrender-")).toEqual(years(2020, 2026));
    // The first cycle of China's market covered 2019 and 2020, the second 2021 and 2022.
    expect(yearsOf("cn-surrender-")).toEqual(["2021", "2023", "2024", "2025", "2026"]);
  });
});
