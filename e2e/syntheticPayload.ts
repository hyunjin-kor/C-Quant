/**
 * Made-up data in the format of electron/liveSources.js, for the tests and for the pictures
 * in the documentation. No number in here is a real price.
 */

import type { ComparisonQuote, LivePayload, SeriesPoint } from "../src/types";

const DAY_MS = 24 * 60 * 60 * 1000;
const DAYS = 70;
/** The central bank sends a year of exchange rates, because one condition looks back that far. */
const RATE_DAYS = 260;

const day = (daysAgo: number) => new Date(Date.now() - daysAgo * DAY_MS).toISOString().slice(0, 10);

/** One point a day up to today. The values rise in waves and end at `last`. */
const rising = (
  last: number,
  more?: (value: number, daysAgo: number) => Partial<SeriesPoint>,
  days = DAYS
): SeriesPoint[] =>
  Array.from({ length: days }, (_, index) => {
    const daysAgo = days - 1 - index;
    const wave = Math.sin(daysAgo / 6 + last) - Math.sin(last);
    const value = Math.round(last * (1 - daysAgo / 500 + wave / 50) * 100) / 100;
    return { date: day(daysAgo), value, ...more?.(value, daysAgo) };
  });

const volume = (daysAgo: number) => 1000 + 100 * ((daysAgo * 7) % 11);
const auction = (_value: number, daysAgo: number) => ({
  volume: volume(daysAgo),
  coverRatio: 1.5
});
const session = (value: number, daysAgo: number) => ({
  volume: volume(daysAgo),
  open: value,
  high: value + 1,
  low: value - 1,
  close: value
});

/** What a source says about its latest price. */
const connected = (series: SeriesPoint[]) => {
  const [previous, latest] = series.slice(-2);
  return {
    status: "connected" as const,
    asOf: latest.date,
    price: latest.value,
    changePct: (latest.value / previous.value - 1) * 100,
    series
  };
};

const quote = (id: string, price: number, currency: string): ComparisonQuote => ({
  ...connected(rising(price)),
  id,
  currency
});

const rate = (last: number) => rising(last, undefined, RATE_DAYS);

export const syntheticPayload = (): LivePayload => ({
  fetchedAt: new Date().toISOString(),
  cards: [
    {
      ...connected(rising(111.11, auction)),
      id: "eu-ets-official",
      marketId: "eu-ets",
      method: "official-file",
      currency: "EUR",
      instrument: "EUA"
    },
    {
      ...connected(rising(22222, session)),
      id: "k-ets-official",
      marketId: "k-ets",
      method: "official-web-flow",
      currency: "KRW",
      instrument: "KAU26"
    },
    {
      ...connected(rising(33.33, session)),
      id: "cn-ets-official",
      marketId: "cn-ets",
      method: "official-web-flow",
      currency: "CNY",
      instrument: "CEA"
    }
  ],
  liveQuotes: [
    { ...quote("co2-l-proxy", 44.44, "EUR"), tracksMarket: "eu-ets" },
    quote("krbn-proxy", 55.55, "USD"),
    quote("kcca-proxy", 66.66, "USD"),
    quote("ttf-gas-future", 77.77, "EUR"),
    quote("brent-future", 88.88, "USD")
  ],
  fx: {
    id: "ecb-rates",
    status: "connected",
    rates: { eurUsd: rate(1.11), usdKrw: rate(1111), usdCny: rate(7.77) }
  },
  chinaNotice: {
    id: "mee-notices",
    status: "connected",
    // The ministry writes in Chinese: "sample notice".
    latest: { date: day(7), title: "示例通知", url: "https://example.com/" }
  }
});
