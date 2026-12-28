"use strict";

/**
 * Exchange rates: ECB euro reference rates (public API, no key), renewed on every
 * working day around 16:00 CET. USD/KRW and USD/CNY are ratios of the euro rates.
 */

const { HOUR_MS, withCache, request, parseNumber } = require("./shared");

/** One year of working days, enough for the 250-day comparison. */
const RATES_URL =
  "https://data-api.ecb.europa.eu/service/data/EXR/D.USD+KRW+CNY.EUR.SP00.A" +
  "?lastNObservations=260&format=csvdata&detail=dataonly";

function parseRates(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const names = header.split(",");
  const [currency, date, value] = ["CURRENCY", "TIME_PERIOD", "OBS_VALUE"].map((name) =>
    names.indexOf(name)
  );

  const byDate = new Map();
  for (const line of lines) {
    const cells = line.split(",");
    const day = byDate.get(cells[date]) ?? {};
    day[cells[currency]] = parseNumber(cells[value]);
    byDate.set(cells[date], day);
  }

  const rates = { eurUsd: [], usdKrw: [], usdCny: [] };
  for (const [day, { USD, KRW, CNY }] of [...byDate].sort()) {
    if (!(USD > 0)) continue;
    rates.eurUsd.push({ date: day, value: USD });
    if (KRW > 0) rates.usdKrw.push({ date: day, value: KRW / USD });
    if (CNY > 0) rates.usdCny.push({ date: day, value: CNY / USD });
  }
  if (rates.eurUsd.length === 0) throw new Error("The ECB returned no exchange rates.");
  return rates;
}

async function load() {
  const rates = await withCache("ecb-rates", 6 * HOUR_MS, async () =>
    parseRates(await (await request(RATES_URL)).text())
  );
  return { rates };
}

module.exports = { source: { id: "ecb-rates" }, load, parseRates };
