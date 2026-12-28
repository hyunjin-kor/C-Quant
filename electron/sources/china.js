"use strict";

/**
 * China ETS: the history file behind the chart on the public home page of the exchange's
 * information platform (Shanghai Environment and Energy Exchange). It holds one row
 * per trading day since the launch in July 2021 and is renewed after every close.
 */

const { MINUTE_MS, withCache, request, parseNumber, toPoint, percentChange } = require("./shared");

const HISTORY_URL = "https://shyx.cneeex.com/assets/json/hiskline.json";
/** About four months of trading days. */
const SERIES_LENGTH = 80;

/** Rows are [date, open, close, low, high, volume in tonnes], all text. */
function parseHistory(rows) {
  return rows
    .map(([date, open, close, low, high, volume]) => ({
      date: String(date).trim(),
      open: parseNumber(open),
      close: parseNumber(close),
      low: parseNumber(low),
      high: parseNumber(high),
      volume: parseNumber(volume)
    }))
    .filter((row) => /^\d{4}-\d\d-\d\d$/.test(row.date) && row.close > 0)
    .sort((left, right) => left.date.localeCompare(right.date))
    .map(toPoint);
}

function toCard(history) {
  const series = history.slice(-SERIES_LENGTH);
  const latest = series[series.length - 1];

  return {
    instrument: "CEA",
    asOf: latest.date,
    price: latest.value,
    changePct: percentChange(latest.value, series[series.length - 2]?.value),
    series
  };
}

async function load() {
  const history = await withCache("cneeex-history", 30 * MINUTE_MS, async () => {
    const rows = parseHistory(await (await request(HISTORY_URL)).json());
    if (rows.length === 0) throw new Error("The exchange returned no China ETS prices.");
    return rows;
  });
  return toCard(history);
}

module.exports = {
  source: {
    id: "cn-ets-official",
    marketId: "cn-ets",
    method: "official-web-flow",
    currency: "CNY"
  },
  load,
  parseHistory,
  toCard
};
