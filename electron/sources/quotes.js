"use strict";

/**
 * Listed instruments for comparison, from the Yahoo Finance web chart feed.
 * These are reference prices, not official carbon prices.
 */

const { MINUTE_MS, withCache, request, toPoint, percentChange } = require("./shared");

const CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart";
const CACHE_MS = MINUTE_MS;

const QUOTES = [
  // Backed by EU allowances and priced in euro.
  { id: "co2-l-proxy", symbol: "CO2.L", tracksMarket: "eu-ets" },
  {
    id: "krbn-proxy",
    symbol: "KRBN",
    // From the fund's distribution history (kraneshares.com/etf/krbn, read 2026-12-25).
    // The feed does not list this payout, which looks like a 12% fall without it.
    unlistedPayout: { exDate: "2026-12-22", amount: 3.998343 }
  },
  {
    id: "kcca-proxy",
    symbol: "KCCA",
    // From kraneshares.com/etf/kcca, read 2026-12-25; the feed does not list it either.
    unlistedPayout: { exDate: "2026-12-22", amount: 0.428077 }
  },
  { id: "ttf-gas-future", symbol: "TTF=F" },
  { id: "brent-future", symbol: "BZ=F" }
];

const DEFAULT_RANGE = "3m";
const RANGES = {
  "1d": { range: "1d", interval: "5m" },
  "5d": { range: "5d", interval: "60m" },
  "1m": { range: "1mo", interval: "1d" },
  "3m": { range: "3mo", interval: "1d" },
  "6m": { range: "6mo", interval: "1d" },
  "1y": { range: "1y", interval: "1d" }
};

async function loadChart(symbol, rangeId) {
  const { range, interval } = RANGES[rangeId] ?? RANGES[DEFAULT_RANGE];
  return withCache(`yahoo:${symbol}:${range}`, CACHE_MS, async () => {
    const response = await request(
      `${CHART_URL}/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}`
    );
    const result = (await response.json())?.chart?.result?.[0];
    if (!result) throw new Error(`No chart data for ${symbol}.`);
    return result;
  });
}

/**
 * Factor for bars before a payout that the feed does not list; 1 once the feed has
 * caught up, which shows in its adjusted close of the last bar before the payout.
 */
function payoutFactor(payout, days, closes, adjusted) {
  const last = days.findLastIndex((day, index) => day < payout?.exDate && closes[index] > 0);
  if (last === -1 || days[days.length - 1] < payout.exDate) return 1;
  const isListed = adjusted[last] > 0 && Math.abs(adjusted[last] / closes[last] - 1) > 0.001;
  return isListed ? 1 : 1 - payout.amount / closes[last];
}

/** Calendar date at the exchange. The offset in `meta` is the one of today, not of the bar. */
const exchangeDay = (seconds, meta) =>
  new Date(seconds * 1000).toLocaleDateString("sv-SE", { timeZone: meta.exchangeTimezoneName });

/**
 * Close to its expiry, the latest price of a future is already that of the next contract
 * month, while the daily bars still show the old one. The two must not be mixed.
 */
const isFuture = (meta) => meta.instrumentType === "FUTURE";

/**
 * Chart points. Daily bars carry the exchange's own calendar date and are adjusted
 * for fund distributions, so that a payout is not shown as a price fall.
 */
function toSeries({ meta, timestamp = [], indicators }, { intraday = false, payout } = {}) {
  const bars = indicators?.quote?.[0] ?? {};
  const closes = bars.close ?? [];
  const adjusted = indicators?.adjclose?.[0]?.adjclose ?? [];
  const days = timestamp.map((seconds) => exchangeDay(seconds, meta));
  const beforePayout = payoutFactor(payout, days, closes, adjusted);
  const byDate = new Map();
  timestamp.forEach((seconds, index) => {
    const close = closes[index];
    // Buckets without trades come back as null or 0.
    if (!(close > 0)) return;
    // Hours before an unlisted payout cannot be adjusted: the feed's last bar already is.
    if (intraday && days[index] < payout?.exDate) return;
    const factor =
      (adjusted[index] > 0 ? adjusted[index] / close : 1) *
      (days[index] < payout?.exDate ? beforePayout : 1);
    const date = intraday ? new Date(seconds * 1000).toISOString() : days[index];
    byDate.set(
      date,
      toPoint({
        date,
        close: close * factor,
        open: bars.open?.[index] * factor,
        high: bars.high?.[index] * factor,
        low: bars.low?.[index] * factor,
        volume: bars.volume?.[index]
      })
    );
  });
  const series = [...byDate.values()];
  if (!intraday && !isFuture(meta) && meta.regularMarketPrice > 0) {
    // The bar of the latest day can still be empty although the price is known.
    const date = exchangeDay(meta.regularMarketTime, meta);
    if (!(series.at(-1)?.date >= date)) {
      series.push(toPoint({ date, close: meta.regularMarketPrice }));
    }
  }
  return series;
}

function toQuote({ symbol, unlistedPayout }, result) {
  const meta = result.meta ?? {};
  const series = toSeries(result, { payout: unlistedPayout });
  const price = meta.regularMarketPrice;
  if (!(price > 0) || !meta.regularMarketTime) {
    throw new Error(`No price for ${symbol}.`);
  }
  const asOf = exchangeDay(meta.regularMarketTime, meta);
  // The feed's own "previous close" is the close before the requested range, about
  // three months back. The last daily bar before the price date is the right one.
  const previousClose = series.filter((point) => point.date < asOf).pop()?.value ?? null;

  return {
    asOf,
    price,
    // Only the feed knows the previous close of the contract month that its price belongs to.
    changePct: isFuture(meta)
      ? (meta.regularMarketChangePercent ?? null)
      : percentChange(price, previousClose),
    currency: String(meta.currency ?? ""),
    series
  };
}

const quoteAdapters = QUOTES.map((config) => {
  const { id, symbol, tracksMarket } = config;
  return {
    source: { id, ...(tracksMarket ? { tracksMarket } : {}) },
    load: async () => toQuote(config, await loadChart(symbol, DEFAULT_RANGE))
  };
});

async function loadHistory(quoteId, rangeId) {
  const config = QUOTES.find((quote) => quote.id === quoteId);
  if (!config) throw new Error(`Unknown quote: ${quoteId}`);
  return toSeries(await loadChart(config.symbol, rangeId), {
    intraday: rangeId === "1d" || rangeId === "5d",
    payout: config.unlistedPayout
  });
}

module.exports = { quoteAdapters, loadHistory, toQuote, toSeries };
