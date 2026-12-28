import { describe, it, expect } from "vitest";
import {
  changeOverDays,
  endsWithin,
  officialFreshness,
  readMarket,
  windowEnds
} from "../src/lib/marketRead";
import type { ComparisonQuote, OfficialPriceCard } from "../src/types";

const NOW = new Date("2026-12-24T09:00:00Z");

const daily = (days: number, value: (daysAgo: number) => number) =>
  Array.from({ length: days }, (_, i) => {
    const daysAgo = days - 1 - i;
    return {
      date: new Date(Date.UTC(2026, 11, 24) - daysAgo * 86_400_000).toISOString().slice(0, 10),
      value: value(daysAgo)
    };
  });

const card = (series: OfficialPriceCard["series"], asOf = "2026-12-24") =>
  ({ marketId: "eu-ets", asOf, price: 100, series }) as OfficialPriceCard;

const quote = (series: ComparisonQuote["series"]) =>
  ({ tracksMarket: "eu-ets", asOf: "2026-12-24", price: 80, series }) as ComparisonQuote;

const flat = daily(40, () => 100);
const rising = daily(40, (daysAgo) => (daysAgo >= 28 ? 100 : 110));
const falling = daily(40, (daysAgo) => (daysAgo >= 28 ? 100 : 90));

describe("changeOverDays", () => {
  it("uses the last price on or before the start of the window", () => {
    const series = [
      { date: "2026-11-20", value: 100 },
      { date: "2026-11-27", value: 200 },
      { date: "2026-12-24", value: 150 }
    ];
    expect(changeOverDays(series, 28)).toBeCloseTo(50);
    expect(changeOverDays(series, 27)).toBeCloseTo(-25);
  });

  it("returns null when the series does not reach back far enough", () => {
    expect(
      changeOverDays(
        daily(20, () => 100),
        28
      )
    ).toBeNull();
    expect(changeOverDays([], 28)).toBeNull();
    expect(changeOverDays(undefined, 28)).toBeNull();
  });
});

describe("endsWithin", () => {
  const window = windowEnds(
    [
      { date: "2026-11-16", value: 87 },
      { date: "2026-12-14", value: 81 }
    ],
    28
  );

  it("takes the prices of the same days, or the last ones before them", () => {
    const series = [
      { date: "2026-11-13", value: 90 },
      { date: "2026-12-14", value: 82 },
      { date: "2026-12-24", value: 99 }
    ];
    expect(endsWithin(series, window)).toEqual({ base: series[0], latest: series[1] });
  });

  it("gives nothing when the other series does not cover the window", () => {
    expect(endsWithin([{ date: "2026-12-01", value: 90 }], window)).toBeNull();
    // The feed stopped before the window began.
    expect(endsWithin([{ date: "2026-11-02", value: 90 }], window)).toBeNull();
    expect(endsWithin(undefined, window)).toBeNull();
    expect(endsWithin([{ date: "2026-11-02", value: 90 }], null)).toBeNull();
  });
});

describe("officialFreshness", () => {
  const priced = (asOf: string, more: Partial<OfficialPriceCard> = {}) =>
    ({ ...card(flat, asOf), price: 80, ...more }) as OfficialPriceCard;

  it("counts a price as current over a long weekend", () => {
    expect(officialFreshness(priced("2026-12-19"), NOW)).toBe("current");
    expect(officialFreshness(priced("2026-12-18"), NOW)).toBe("late");
  });

  it("tells the yearly auction break from a source that is behind", () => {
    expect(officialFreshness(priced("2026-12-14", { inBreak: true }), NOW)).toBe("break");
    expect(officialFreshness(priced("2026-12-22", { inBreak: true }), NOW)).toBe("current");
  });

  it("reports a missing price", () => {
    expect(officialFreshness(null, NOW)).toBe("none");
    expect(officialFreshness(priced("", { price: null }), NOW)).toBe("none");
  });
});

describe("readMarket", () => {
  it("follows the official price", () => {
    expect(readMarket(card(rising), null, NOW).direction).toBe("up");
    expect(readMarket(card(falling), quote(flat), NOW).direction).toBe("down");
    expect(readMarket(card(flat), quote(rising), NOW).direction).toBe("flat");
  });

  it("is mixed when both prices moved clearly in opposite directions", () => {
    expect(readMarket(card(rising), quote(falling), NOW).direction).toBe("mixed");
  });

  it("compares both prices over the same days when the official one is older", () => {
    // The auctions ended ten days ago. Until then both fell; the comparison rose afterwards.
    const auctions = daily(50, (daysAgo) => (daysAgo >= 38 ? 100 : 90)).slice(0, -10);
    const later = daily(50, (daysAgo) => (daysAgo >= 38 ? 100 : daysAgo >= 10 ? 90 : 120));
    const read = readMarket(card(auctions, "2026-12-14"), quote(later), NOW);
    expect(read).toMatchObject({ direction: "down" });
    expect(read.benchmarkMovePct).toBeCloseTo(-10);
  });

  it("gives no direction without an official price history", () => {
    expect(readMarket(null, quote(rising), NOW).direction).toBe("unknown");
    expect(readMarket(card([]), quote(rising), NOW).direction).toBe("unknown");
  });

  it("does not let data quality change the direction", () => {
    const stale = readMarket(card(rising, "2026-11-01"), null, NOW);
    expect(stale.direction).toBe("up");
    expect(stale.checks.filter((check) => check.passed).map((check) => check.id)).toEqual([
      "official-history"
    ]);
  });

  it("passes every check for fresh data on the same market", () => {
    const read = readMarket(card(rising), quote(rising), NOW);
    expect(read.checks.every((check) => check.passed)).toBe(true);
  });

  it("ignores the direction of an instrument that tracks something else", () => {
    const read = readMarket(card(rising), { ...quote(falling), tracksMarket: undefined }, NOW);
    expect(read.direction).toBe("up");
    expect(read.benchmarkMovePct).toBeCloseTo(-10);
    expect(read.checks.find((check) => check.id === "benchmark-same")?.passed).toBe(false);
  });
});
