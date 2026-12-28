import type { ComparisonQuote, OfficialPriceCard, SeriesPoint } from "../types";

/**
 * Reads the recent direction of one market from two price series.
 *
 * This describes what prices did over the last four weeks. It is not a forecast
 * and not a recommendation. Data quality never moves the direction; it is
 * reported separately as a list of checks that pass or fail.
 */

export const READ_WINDOW_DAYS = 28;
/** Moves smaller than this over the window count as "no clear move". */
export const CLEAR_MOVE_PCT = 3;
/** Oldest price that still counts as current; covers weekends with a holiday next to them. */
export const FRESH_DAYS = 5;
const MIN_COMMON_DAYS = 10;

export type MarketDirection = "up" | "down" | "flat" | "mixed" | "unknown";

export type EvidenceCheck = {
  id: "official-fresh" | "official-history" | "benchmark-live" | "benchmark-same" | "overlap";
  passed: boolean;
};

export type MarketRead = {
  /** "mixed": an instrument on the same allowances moved clearly the other way. */
  direction: MarketDirection;
  /** Change of the official price over the window, in percent. */
  officialMovePct: number | null;
  /** Change of the comparison price over the same days, in percent. */
  benchmarkMovePct: number | null;
  checks: EvidenceCheck[];
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function ageInDays(date: string | null | undefined, now: Date): number | null {
  const time = Date.parse(date ?? "");
  return Number.isNaN(time) ? null : Math.max(0, Math.floor((now.getTime() - time) / DAY_MS));
}

/**
 * How recent the official price is.
 *   current  at most FRESH_DAYS old
 *   break    older, because the EU holds no auctions around the turn of the year
 *   late     older for another reason: a long holiday, or a source that is behind
 *   none     there is no official price
 */
export type Freshness = "current" | "break" | "late" | "none";

export function officialFreshness(card: OfficialPriceCard | null, now: Date): Freshness {
  const age = card?.price ? ageInDays(card.asOf, now) : null;
  if (age === null) return "none";
  if (age <= FRESH_DAYS) return "current";
  return card?.inBreak ? "break" : "late";
}

type WindowEnds = { base: SeriesPoint; latest: SeriesPoint } | null;

const sorted = (series: SeriesPoint[] | undefined) =>
  (series ?? []).filter((point) => point.value > 0).sort((a, b) => a.date.localeCompare(b.date));

/** The latest price and the last one at least `days` before it. */
export function windowEnds(series: SeriesPoint[] | undefined, days: number): WindowEnds {
  const points = sorted(series);
  const latest = points[points.length - 1];
  if (!latest) return null;
  const cutoff = Date.parse(latest.date) - days * DAY_MS;
  const base = points.filter((point) => Date.parse(point.date) <= cutoff).pop();
  return base ? { base, latest } : null;
}

/** The prices of another series at both ends of a window, so that both moves cover the same days. */
export function endsWithin(series: SeriesPoint[] | undefined, window: WindowEnds): WindowEnds {
  if (!window) return null;
  const at = ({ date }: SeriesPoint) =>
    sorted(series)
      .filter((point) => point.date <= date)
      .pop();
  const base = at(window.base);
  const latest = at(window.latest);
  return base && latest && latest.date > base.date ? { base, latest } : null;
}

const movePct = (ends: WindowEnds) => ends && (ends.latest.value / ends.base.value - 1) * 100;

/** Percent change from the last price at least `days` before the latest one. */
export const changeOverDays = (series: SeriesPoint[] | undefined, days: number) =>
  movePct(windowEnds(series, days));

const clearSign = (move: number | null) =>
  move === null || Math.abs(move) < CLEAR_MOVE_PCT ? 0 : Math.sign(move);

export function readMarket(
  card: OfficialPriceCard | null,
  benchmark: ComparisonQuote | null,
  now: Date
): MarketRead {
  const window = windowEnds(card?.series, READ_WINDOW_DAYS);
  const officialMovePct = movePct(window);
  const benchmarkMovePct = movePct(endsWithin(benchmark?.series, window));
  const sameMarket = Boolean(card && benchmark?.tracksMarket === card.marketId);
  const official = clearSign(officialMovePct);
  const compared = sameMarket ? clearSign(benchmarkMovePct) : 0;

  let direction: MarketDirection = "flat";
  if (officialMovePct === null) direction = "unknown";
  else if (official * compared < 0) direction = "mixed";
  else if (official !== 0) direction = official > 0 ? "up" : "down";

  const officialDays = new Set((card?.series ?? []).map((point) => point.date.slice(0, 10)));
  const commonDays = new Set(
    (benchmark?.series ?? [])
      .map((point) => point.date.slice(0, 10))
      .filter((day) => officialDays.has(day))
  ).size;
  const benchmarkAge = benchmark?.price ? ageInDays(benchmark.asOf, now) : null;

  return {
    direction,
    officialMovePct,
    benchmarkMovePct,
    checks: [
      { id: "official-fresh", passed: officialFreshness(card, now) === "current" },
      { id: "official-history", passed: officialMovePct !== null },
      { id: "benchmark-live", passed: benchmarkAge !== null && benchmarkAge <= FRESH_DAYS },
      { id: "benchmark-same", passed: sameMarket },
      { id: "overlap", passed: commonDays >= MIN_COMMON_DAYS }
    ]
  };
}
