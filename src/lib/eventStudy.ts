import type { CatalystEvent } from "../types";

/**
 * Event study on month-end official closes.
 *
 * What is measured
 * - Abnormal move of an event: the return over the event month and the month
 *   after it, minus what the average of the three months before would predict.
 * - Size: that move divided by the median move of all months of the same market.
 *   1.0 means "as large as in an ordinary month".
 *
 * What decides whether a scenario's measured size may replace its assumed
 * multiplier (all three are required)
 * - at least `minObservations` windows. Events of one scenario whose windows overlap
 *   share the same price move, so only the first of them is counted;
 * - placebo test: the events must look unusual next to the same number of
 *   randomly chosen months, after Holm correction over all tested scenarios;
 * - walk-forward test: the average of the earlier events must predict the size
 *   of the next event better than simply assuming an ordinary month.
 *
 * Limits: few events per scenario, monthly prices, and other news in the same
 * months. A scenario that fails the tests is not shown to have no effect; the data
 * cannot tell it apart from ordinary months.
 */

export type MonthlyClose = {
  /** Calendar month, YYYY-MM. */
  month: string;
  /** Day of the price that is used as the month-end close. */
  date: string;
  /** Price or index; only its changes count. */
  close: number;
  /** K-ETS allowance vintage, for example KAU26. */
  contract?: string;
  /** Close of the same contract one month earlier, when the contract changed. */
  previousClose?: number;
};

export type EventStudyConfig = {
  /** Months before the event that set the expected monthly return. */
  preMonths: number;
  /** Months that are scored, starting with the event month. */
  postMonths: number;
  /** Windows needed before a scenario is tested at all. */
  minObservations: number;
  /** Largest absolute move that is counted for one event. */
  maxAbsMove: number;
  /** Family-wise error rate of the placebo test. */
  alpha: number;
  /** Bounds of the multiplier that a scenario can earn. */
  multiplierRange: [number, number];
};

export type EventResult = {
  eventId: string;
  /** Undefined for events that are on the timeline only. */
  scenarioId?: string;
  /** First month whose close already contains the event. */
  month: string;
  abnormalMove: number;
  /** |abnormalMove| divided by the median of all months in the same market. */
  size: number;
  /** Share of all months in the same market with a move at least this large. */
  monthsAtLeastAsLarge: number;
};

export type ScenarioResult = {
  scenarioId: string;
  /** Events with a complete price window. */
  events: number;
  /** Of these, windows that do not overlap; everything below is based on them. */
  observations: number;
  /** Mean size of the counted windows. */
  size: number;
  /** Chance that randomly chosen months rank at least as high by the size of their moves. */
  placeboP: number;
  /** The measured multiplier; only valid when `passes` is true. */
  multiplier: number;
  passes: boolean;
};

type Returns = Map<string, { date: string; value: number }>;

function shiftMonth(month: string, by: number): string {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
}

function monthlyReturns(closes: MonthlyClose[]): Returns {
  const byMonth = new Map(closes.map((entry) => [entry.month, entry]));
  const returns: Returns = new Map();
  for (const entry of closes) {
    const base = entry.previousClose ?? byMonth.get(shiftMonth(entry.month, -1))?.close;
    if (base) returns.set(entry.month, { date: entry.date, value: entry.close / base - 1 });
  }
  return returns;
}

/** Abnormal move for an event in `month`, or null when any month of the window is missing. */
function abnormalMove(returns: Returns, month: string, config: EventStudyConfig): number | null {
  const read = (offset: number) => returns.get(shiftMonth(month, offset))?.value;
  const before = Array.from({ length: config.preMonths }, (_, i) => read(i - config.preMonths));
  const after = Array.from({ length: config.postMonths }, (_, i) => read(i));
  if ([...before, ...after].some((value) => value === undefined)) return null;

  const expected = (before as number[]).reduce((sum, value) => sum + value, 0) / before.length;
  const actual = (after as number[]).reduce((total, value) => total * (1 + value), 1) - 1;
  const move = actual - expected * after.length;
  return Math.max(-config.maxAbsMove, Math.min(config.maxAbsMove, move));
}

/** Sorted |abnormal move| of every month in the series that has a complete window. */
function ordinaryMoves(returns: Returns, config: EventStudyConfig): number[] {
  return [...returns.keys()]
    .map((month) => abnormalMove(returns, month, config))
    .filter((move) => move !== null)
    .map(Math.abs)
    .sort((a, b) => a - b);
}

function median(sorted: number[]): number {
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

/** P(U1 + ... + Un <= sum) for independent uniform variables (Irwin-Hall distribution). */
export function uniformSumCdf(sum: number, n: number): number {
  let total = 0;
  let term = 1; // (-1)^k * C(n, k)
  let factorial = 1;
  for (let k = 1; k <= n; k += 1) factorial *= k;
  for (let k = 0; k <= Math.min(Math.floor(sum), n); k += 1) {
    total += (term * (sum - k) ** n) / factorial;
    term *= -(n - k) / (k + 1);
  }
  return Math.max(0, Math.min(1, total));
}

export function evaluateEvent(
  event: CatalystEvent,
  closes: MonthlyClose[],
  config: EventStudyConfig
): EventResult | null {
  const returns = monthlyReturns(closes);
  const month = [...returns].find(([, entry]) => entry.date >= event.observedAt)?.[0];
  const move = month ? abnormalMove(returns, month, config) : null;
  if (!month || move === null) return null;

  const ordinary = ordinaryMoves(returns, config);
  return {
    eventId: event.id,
    scenarioId: event.scenarioId,
    month,
    abnormalMove: move,
    size: Math.abs(move) / median(ordinary),
    monthsAtLeastAsLarge:
      ordinary.filter((value) => value >= Math.abs(move)).length / ordinary.length
  };
}

function clamp(value: number, [low, high]: [number, number]): number {
  return Math.min(high, Math.max(low, value));
}

/** Keeps an event only when its window starts after the last kept window has ended. */
function withoutOverlap(sorted: EventResult[], postMonths: number): EventResult[] {
  const kept: EventResult[] = [];
  for (const event of sorted) {
    const last = kept[kept.length - 1];
    if (!last || event.month >= shiftMonth(last.month, postMonths)) kept.push(event);
  }
  return kept;
}

/** Does the average size of the earlier events predict the next one better than 1.0 does? */
function holdsWalkForward(sizes: number[], range: [number, number]): boolean {
  let measured = 0;
  let ordinary = 0;
  for (let next = 1; next < sizes.length; next += 1) {
    measured += Math.abs(sizes[next] - clamp(mean(sizes.slice(0, next)), range));
    ordinary += Math.abs(sizes[next] - 1);
  }
  return measured < ordinary;
}

export function evaluateScenarios(
  results: EventResult[],
  config: EventStudyConfig
): ScenarioResult[] {
  const byScenario = new Map<string, EventResult[]>();
  for (const result of [...results].sort((a, b) => a.month.localeCompare(b.month))) {
    if (!result.scenarioId) continue;
    byScenario.set(result.scenarioId, [...(byScenario.get(result.scenarioId) ?? []), result]);
  }

  const scenarios = [...byScenario].map(([scenarioId, scored]) => {
    const events = withoutOverlap(scored, config.postMonths);
    const sizes = events.map((event) => event.size);
    return {
      scenarioId,
      events: scored.length,
      observations: events.length,
      size: mean(sizes),
      placeboP: uniformSumCdf(
        events.reduce((sum, event) => sum + event.monthsAtLeastAsLarge, 0),
        events.length
      ),
      multiplier: clamp(mean(sizes), config.multiplierRange),
      holdsWalkForward: holdsWalkForward(sizes, config.multiplierRange)
    };
  });

  // Holm: compare the smallest p-value with alpha/m, the next with alpha/(m-1), and so on.
  const tested = scenarios
    .filter((scenario) => scenario.observations >= config.minObservations)
    .sort((a, b) => a.placeboP - b.placeboP);
  const firstFailure = tested.findIndex(
    (scenario, index) => scenario.placeboP > config.alpha / (tested.length - index)
  );
  const significant = new Set(
    tested.slice(0, firstFailure === -1 ? tested.length : firstFailure).map((s) => s.scenarioId)
  );

  return scenarios.map(({ holdsWalkForward: holds, ...scenario }) => ({
    ...scenario,
    passes: holds && significant.has(scenario.scenarioId)
  }));
}
