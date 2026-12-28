import type {
  CatalystComponent,
  CatalystScenario,
  ComponentCheck,
  LivePayload,
  MarketScope
} from "../types";
import { nextSurrender } from "../data/surrenderDeadlines";
import { ageInDays, changeOverDays, FRESH_DAYS, officialFreshness } from "./marketRead";

/**
 * Compares the conditions of a catalyst scenario with live data.
 *
 * Only conditions that carry an explicit `check` are evaluated, each against the
 * series that the condition is about. Everything else is reported as "manual":
 * the app does not guess whether a policy notice or a cold spell has happened.
 *
 * A scenario describes several drivers acting together, so it counts as active
 * only when at least two of its conditions are met. Missing or old data never
 * counts as a met condition.
 */

export type ComponentState = "met" | "not-met" | "no-data" | "manual";

export type ComponentDetection = {
  component: CatalystComponent;
  state: ComponentState;
  /** The value that was compared with the threshold; its unit depends on the check. */
  observed: number | null;
};

export type ScenarioDetection = {
  scenarioId: string;
  components: ComponentDetection[];
  metCount: number;
  active: boolean;
};

type Point = { date: string; value: number };

const CONDITIONS_FOR_ACTIVE = 2;

const sorted = <P extends Point>(series: P[] | undefined): P[] =>
  [...(series ?? [])]
    .filter((point) => Number.isFinite(point.value))
    .sort((a, b) => a.date.localeCompare(b.date));

/** The series, or nothing when its last value is too old to describe the present. */
function current<P extends Point>(series: P[] | undefined, now: Date): P[] {
  const points = sorted(series);
  const age = ageInDays(points[points.length - 1]?.date, now);
  return age !== null && age <= FRESH_DAYS ? points : [];
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const verdict = (observed: number | null, met: (value: number) => boolean) => ({
  observed,
  state: (observed === null ? "no-data" : met(observed) ? "met" : "not-met") as ComponentState
});

function runCheck(
  check: ComponentCheck,
  marketId: MarketScope,
  payload: LivePayload,
  now: Date
): { observed: number | null; state: ComponentState } {
  const card = payload.cards.find((item) => item.marketId === marketId) ?? null;
  // During the EU auction break, the last auctions stay the latest ones.
  const official = ["current", "break"].includes(officialFreshness(card, now)) ? card?.series : [];

  switch (check.kind) {
    case "surrender-window": {
      const days = marketId === "shared" ? null : nextSurrender(marketId, now).days;
      return verdict(days, (value) => value <= check.weeks * 7);
    }
    case "auction-cover": {
      const covers = sorted(official)
        .slice(-check.auctions)
        .flatMap((point) => point.coverRatio ?? []);
      const average = covers.length === check.auctions ? mean(covers) : null;
      return verdict(average, (value) => value > check.above);
    }
    case "fx-percentile": {
      const values = current(payload.fx.rates?.[check.pair], now)
        .slice(-check.days)
        .map((point) => point.value);
      const latest = values[values.length - 1];
      const rank =
        values.length === check.days
          ? (values.filter((value) => value < latest).length / values.length) * 100
          : null;
      return verdict(rank, (value) => value > check.percentile);
    }
    case "quote-move": {
      const quote = payload.liveQuotes.find((item) => item.id === check.quoteId);
      const change = changeOverDays(current(quote?.series, now), check.days);
      return verdict(change, (value) => value >= check.risePct);
    }
    case "price-vs-average": {
      const values = sorted(official)
        .slice(-check.days)
        .map((point) => point.value);
      const multiple =
        values.length === check.days ? values[values.length - 1] / mean(values) : null;
      return verdict(multiple, (value) => value > check.multiple);
    }
  }
}

export function detectScenario(
  scenario: CatalystScenario,
  payload: LivePayload,
  now: Date
): ScenarioDetection {
  const components = scenario.components.map((component): ComponentDetection => {
    if (!component.check) return { component, state: "manual", observed: null };
    return { component, ...runCheck(component.check, scenario.marketId, payload, now) };
  });
  const metCount = components.filter((item) => item.state === "met").length;
  return {
    scenarioId: scenario.id,
    components,
    metCount,
    active: metCount >= CONDITIONS_FOR_ACTIVE
  };
}

/** All scenarios, those with the most met conditions first. */
export function detectScenarios(
  scenarios: CatalystScenario[],
  payload: LivePayload,
  now: Date
): ScenarioDetection[] {
  return scenarios
    .map((scenario) => detectScenario(scenario, payload, now))
    .sort((a, b) => b.metCount - a.metCount);
}
