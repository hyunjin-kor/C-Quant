"use strict";

const { withCache } = require("../cache");

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const DEFAULT_HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
  "accept-language": "en-US,en;q=0.9,ko;q=0.8,zh-CN;q=0.7"
};

/** Some sources take half a minute to answer. The screen does not wait that long, see inTime. */
async function request(url, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { ...DEFAULT_HEADERS, ...init.headers },
    signal: AbortSignal.timeout(MINUTE_MS)
  });
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
    throw Object.assign(error, { status: response.status });
  }
  return response;
}

/** Stops waiting after `seconds`. A later answer counts at the next refresh. */
function inTime(loading, seconds) {
  const tooSlow = new Promise((_resolve, reject) =>
    setTimeout(() => reject(new Error(`No answer within ${seconds} seconds.`)), seconds * 1000)
  );
  return Promise.race([loading, tooSlow]);
}

/** Reads "1,234.5" as well as 1234.5; anything that is not a number becomes null. */
function parseNumber(value) {
  const text = String(value ?? "")
    .replace(/,/g, "")
    .trim();
  const number = Number(text);
  return text && Number.isFinite(number) ? number : null;
}

/** Calendar date (YYYY-MM-DD) and minutes since midnight at a fixed UTC offset. */
function atUtcOffset(date, offsetHours) {
  const shifted = new Date(date.getTime() + offsetHours * HOUR_MS);
  return {
    day: shifted.toISOString().slice(0, 10),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
    isWeekday: shifted.getUTCDay() % 6 !== 0
  };
}

/**
 * Turns a price row into a chart point. Open, high and low are kept only when they
 * form a real candle: on days without trades the exchanges print zeros there.
 */
function toPoint({ date, close, open, high, low, volume }) {
  const isCandle =
    open > 0 && low > 0 && low <= Math.min(open, close) && high >= Math.max(open, close);
  return {
    date,
    value: close,
    ...(typeof volume === "number" ? { volume } : {}),
    ...(isCandle ? { open, high, low, close } : {})
  };
}

function percentChange(latest, previous) {
  return latest > 0 && previous > 0 ? (latest / previous - 1) * 100 : null;
}

module.exports = {
  MINUTE_MS,
  HOUR_MS,
  DAY_MS,
  withCache,
  request,
  inTime,
  parseNumber,
  atUtcOffset,
  toPoint,
  percentChange
};
