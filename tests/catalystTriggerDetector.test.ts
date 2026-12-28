import { describe, it, expect } from "vitest";
import { catalystScenarios } from "../src/data/catalystScenarios";
import { nextSurrender } from "../src/data/surrenderDeadlines";
import { detectScenario, detectScenarios } from "../src/lib/catalystTriggerDetector";
import type { CatalystScenario, ComponentCheck, LivePayload, MarketId } from "../src/types";

const NOW = new Date("2026-08-10T03:00:00Z");
const EMPTY: LivePayload = {
  fetchedAt: NOW.toISOString(),
  cards: [],
  liveQuotes: [],
  fx: { id: "ecb-rates", status: "error", rates: null },
  chinaNotice: { id: "mee-notices", status: "error", latest: null }
};
/** One year of the won with a rate for each day. */
const withWon = (usdKrw: Array<{ date: string; value: number }>): LivePayload => ({
  ...EMPTY,
  fx: { id: "ecb-rates", status: "connected", rates: { eurUsd: [], usdCny: [], usdKrw } }
});

const day = (offset: number) =>
  new Date(Date.UTC(2026, 7, 10) + offset * 86_400_000).toISOString().slice(0, 10);

/** `count` daily points that end on 2026-08-10. */
const daily = (count: number, value: (index: number) => number) =>
  Array.from({ length: count }, (_, i) => ({ date: day(i - count + 1), value: value(i) }));

const text = { ko: "시험", en: "Test" };

function scenario(marketId: MarketId, ...checks: Array<ComponentCheck | null>) {
  return {
    ...catalystScenarios[0],
    marketId,
    components: checks.map((check) => ({
      driverId: "test",
      name: text,
      condition: text,
      direction: "context" as const,
      ...(check ? { check } : {})
    }))
  } satisfies CatalystScenario;
}

function withCard(
  marketId: MarketId,
  series: Array<{ date: string; value: number; coverRatio?: number }>
): LivePayload {
  return {
    ...EMPTY,
    cards: [
      {
        id: marketId,
        marketId,
        method: "official-file",
        currency: "EUR",
        status: "connected",
        instrument: "TEST",
        asOf: day(0),
        price: 1,
        changePct: 0,
        series
      }
    ]
  };
}

function withBrent(series: Array<{ date: string; value: number }>): LivePayload {
  return {
    ...EMPTY,
    liveQuotes: [
      {
        id: "brent-future",
        status: "connected",
        asOf: day(0),
        price: 1,
        changePct: 0,
        currency: "USD",
        series
      }
    ]
  };
}

const stateOf = (check: ComponentCheck, payload: LivePayload, now = NOW) =>
  detectScenario(scenario("k-ets", check), payload, now).components[0].state;

describe("nextSurrender", () => {
  it("counts to the next deadline and rolls over after it", () => {
    // Without an offset, the time is the one on the user's clock.
    const next = (marketId: MarketId, now: string) => nextSurrender(marketId, new Date(now));
    expect(next("k-ets", "2026-08-01T12:00")).toEqual({ date: "2026-08-31", days: 30 });
    expect(next("k-ets", "2026-08-31T00:30")).toEqual({ date: "2026-08-31", days: 0 });
    expect(next("k-ets", "2026-08-31T23:30")).toEqual({ date: "2026-08-31", days: 0 });
    expect(next("k-ets", "2026-09-01T00:30")).toEqual({ date: "2027-08-31", days: 364 });
    expect(next("cn-ets", "2027-01-01T00:30")).toEqual({ date: "2027-12-31", days: 364 });
  });
});

describe("detectScenario", () => {
  it("tests the surrender window without any live data", () => {
    const check = { kind: "surrender-window", weeks: 8 } as const;
    expect(stateOf(check, EMPTY)).toBe("met");
    expect(stateOf(check, EMPTY, new Date("2026-05-01T00:00:00Z"))).toBe("not-met");
  });

  it("compares the average cover ratio of the last auctions", () => {
    const check = { kind: "auction-cover", above: 2.5, auctions: 2 } as const;
    const run = (ratios: Array<number | undefined>) =>
      detectScenario(
        scenario("eu-ets", check),
        withCard(
          "eu-ets",
          ratios.map((coverRatio, i) => ({ date: day(i), value: 80, coverRatio }))
        ),
        NOW
      ).components[0].state;
    expect(run([1.2, 2.4, 2.7])).toBe("met");
    expect(run([2.9, 2.6, 2.4])).toBe("not-met");
    expect(run([2.9, undefined, 2.6])).toBe("no-data");
  });

  it("compares an exchange rate with its own past year", () => {
    const payload = (last: number) =>
      withWon(daily(250, (i) => (i === 249 ? last : 1300 + (i % 100))));
    const percentile = {
      kind: "fx-percentile",
      pair: "usdKrw",
      percentile: 90,
      days: 250
    } as const;
    expect(stateOf(percentile, payload(1398))).toBe("met");
    expect(stateOf(percentile, payload(1340))).toBe("not-met");
    expect(stateOf(percentile, EMPTY)).toBe("no-data");
  });

  it("measures a move over calendar days, not over the number of points", () => {
    const check = { kind: "quote-move", quoteId: "brent-future", risePct: 15, days: 42 } as const;
    expect(stateOf(check, withBrent(daily(60, (i) => (i < 20 ? 70 : 85))))).toBe("met");
    expect(stateOf(check, withBrent(daily(60, () => 80)))).toBe("not-met");
    expect(stateOf(check, withBrent(daily(20, (i) => 70 + i)))).toBe("no-data");
  });

  it("compares the latest price with its average", () => {
    const check = { kind: "price-vs-average", multiple: 2.5, days: 60 } as const;
    expect(
      stateOf(
        check,
        withCard(
          "k-ets",
          daily(60, (i) => (i === 59 ? 300 : 100))
        )
      )
    ).toBe("met");
    expect(
      stateOf(
        check,
        withCard(
          "k-ets",
          daily(60, () => 100)
        )
      )
    ).toBe("not-met");
    expect(
      stateOf(
        check,
        withCard(
          "k-ets",
          daily(30, () => 100)
        )
      )
    ).toBe("no-data");
  });

  it("does not count a condition as met with old data", () => {
    const later = (days: number) => new Date(NOW.getTime() + days * 86_400_000);
    const cases: Array<[ComponentCheck, LivePayload]> = [
      [
        { kind: "price-vs-average", multiple: 2.5, days: 60 },
        withCard(
          "k-ets",
          daily(60, (i) => (i === 59 ? 300 : 100))
        )
      ],
      [
        { kind: "quote-move", quoteId: "brent-future", risePct: 15, days: 42 },
        withBrent(daily(60, (i) => (i < 20 ? 70 : 85)))
      ],
      [
        { kind: "fx-percentile", pair: "usdKrw", percentile: 90, days: 250 },
        withWon(daily(250, (i) => 1300 + i))
      ]
    ];
    for (const [check, payload] of cases) {
      expect(stateOf(check, payload, later(5)), check.kind).toBe("met");
      expect(stateOf(check, payload, later(6)), check.kind).toBe("no-data");
    }
  });

  it("keeps the last auctions during the auction break", () => {
    const check = { kind: "auction-cover", above: 1.5, auctions: 2 } as const;
    const payload = withCard("eu-ets", [
      { date: day(-3), value: 80, coverRatio: 2 },
      { date: day(0), value: 80, coverRatio: 2 }
    ]);
    const inThreeWeeks = new Date(NOW.getTime() + 21 * 86_400_000);
    const run = (inBreak: boolean) => {
      const cards = payload.cards.map((card) => ({ ...card, inBreak }));
      return detectScenario(scenario("eu-ets", check), { ...payload, cards }, inThreeWeeks)
        .components[0].state;
    };
    expect(run(true)).toBe("met");
    expect(run(false)).toBe("no-data");
  });

  it("is active only when two conditions are met", () => {
    const window = { kind: "surrender-window", weeks: 8 } as const;
    const oil = { kind: "quote-move", quoteId: "brent-future", risePct: 15, days: 42 } as const;
    const oilRally = withBrent(daily(60, (i) => (i < 20 ? 70 : 85)));
    expect(detectScenario(scenario("k-ets", window, oil), EMPTY, NOW).active).toBe(false);
    expect(detectScenario(scenario("k-ets", window, null), oilRally, NOW).active).toBe(false);
    expect(detectScenario(scenario("k-ets", window, oil, null), oilRally, NOW)).toMatchObject({
      active: true,
      metCount: 2
    });
  });
});

describe("shipped scenarios", () => {
  it("reports no scenario as active when no data is connected", () => {
    const detections = detectScenarios(catalystScenarios, EMPTY, NOW);
    expect(detections).toHaveLength(catalystScenarios.length);
    expect(detections.filter((detection) => detection.active)).toEqual([]);
  });

  it("lists the scenarios with the most met conditions first", () => {
    const counts = detectScenarios(catalystScenarios, EMPTY, NOW).map((d) => d.metCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });
});
