import { catalystEventLog } from "./catalystEventLog";
import { HEURISTIC_INTERACTION_MULTIPLIERS } from "./catalystScenarios";
import { getPriceAnchorsByMarket } from "./historicalPriceAnchors";
import {
  evaluateEvent,
  evaluateScenarios,
  type EventResult,
  type EventStudyConfig,
  type ScenarioResult
} from "../lib/eventStudy";
import type { CatalystCalibrationStatus, CatalystScenario } from "../types";

/** Date of the last review of the event log, the price anchors and this configuration. */
export const REVIEWED_AT = "2026-12-25";

export const EVENT_STUDY_CONFIG: EventStudyConfig = {
  preMonths: 3,
  postMonths: 2,
  minObservations: 2,
  maxAbsMove: 0.6,
  alpha: 0.05,
  multiplierRange: [0.5, 2]
};

const closesByMarket = getPriceAnchorsByMarket();

/** One entry per logged event that has a complete price window, keyed by event id. */
export const EVENT_RESULTS: ReadonlyMap<string, EventResult> = new Map(
  catalystEventLog.flatMap((event) => {
    const result = evaluateEvent(event, closesByMarket[event.marketId], EVENT_STUDY_CONFIG);
    return result ? [[event.id, result] as const] : [];
  })
);

/** Test result of every scenario with at least one scored event, keyed by scenario id. */
export const SCENARIO_RESULTS: ReadonlyMap<string, ScenarioResult> = new Map(
  evaluateScenarios([...EVENT_RESULTS.values()], EVENT_STUDY_CONFIG).map((result) => [
    result.scenarioId,
    result
  ])
);

export type InteractionMultiplier = {
  multiplier: number;
  status: CatalystCalibrationStatus;
  /** Null when no event of the scenario could be scored. */
  evidence: ScenarioResult | null;
};

/**
 * How large a two-month price move to expect, as a multiple of an ordinary one in the
 * same market, with the provenance of that number:
 *   1. a reviewed value written in the scenario itself (`calibrated`);
 *   2. the size measured in the event study, if it passed every test (`backtest`);
 *   3. otherwise the assumed constant for the interaction type (`heuristic`).
 */
export function getInteractionMultiplier(scenario: CatalystScenario): InteractionMultiplier {
  const evidence = SCENARIO_RESULTS.get(scenario.id) ?? null;
  if (scenario.reviewedMultiplier !== undefined) {
    return { multiplier: scenario.reviewedMultiplier, status: "calibrated", evidence };
  }
  if (evidence?.passes) {
    return { multiplier: evidence.multiplier, status: "backtest", evidence };
  }
  return {
    multiplier: HEURISTIC_INTERACTION_MULTIPLIERS[scenario.interactionEffect],
    status: "heuristic",
    evidence
  };
}
