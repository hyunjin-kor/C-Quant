import { describe, it, expect } from "vitest";
import { catalystScenarios } from "../src/data/catalystScenarios";
import { marketProfiles } from "../src/data/markets";
import type { MarketScope } from "../src/types";

const driversOf = (marketId: MarketScope) =>
  marketProfiles[marketId === "shared" ? "eu-ets" : marketId].drivers.map((driver) => driver.id);

describe("catalystScenarios", () => {
  it("uses every id once", () => {
    const ids = catalystScenarios.map((scenario) => scenario.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("combines at least two conditions, each tied to a driver of the market", () => {
    for (const scenario of catalystScenarios) {
      expect(scenario.components.length, scenario.id).toBeGreaterThanOrEqual(2);
      for (const component of scenario.components) {
        expect(driversOf(scenario.marketId), scenario.id).toContain(component.driverId);
      }
    }
  });

  it("only expects a direction that at least one of its conditions points to", () => {
    for (const { id, expectedDirection, components } of catalystScenarios) {
      if (expectedDirection === "ambiguous") continue;
      const directions = components.map((component) => component.direction);
      expect(directions, id).toContain(expectedDirection);
      const opposite = expectedDirection === "higher" ? "lower" : "higher";
      expect(directions, id).not.toContain(opposite);
    }
  });

  it("links every scenario to its sources", () => {
    for (const { id, references } of catalystScenarios) {
      expect(references.length, id).toBeGreaterThan(0);
      for (const { url } of references) expect(url, id).toMatch(/^https:\/\//);
    }
  });
});
