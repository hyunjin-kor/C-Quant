"use strict";

const eex = require("./sources/eex");
const krx = require("./sources/krx");
const china = require("./sources/china");
const { quoteAdapters, loadHistory } = require("./sources/quotes");
const ecb = require("./sources/ecb");
const ministry = require("./sources/ministry");
const { inTime } = require("./sources/shared");

/**
 * How many seconds a refresh waits for a price, and for what is only context: the ECB
 * sometimes needs 15. One source without an answer must not hold up the others.
 */
const PRICE_WAIT = 10;
const CONTEXT_WAIT = 5;

const NO_CARD = { instrument: "", asOf: "", price: null, changePct: null, series: [] };
const NO_QUOTE = {
  asOf: "",
  price: null,
  changePct: null,
  currency: "",
  series: []
};
const NO_RATES = { rates: null };
const NO_NOTICE = { latest: null };

/** The reason for the log and the Sources screen. Without a connection only the cause says what happened. */
const reasonOf = ({ message, cause }) => (cause?.code ? `${message} (${cause.code})` : message);

/** What each source delivered last, by source id. */
const lastGood = new Map();

/**
 * Loads one source. When it fails or is too slow, its last values are shown again as
 * "stale", with the date they belong to; without any, the source keeps its place with
 * status "error" and neither a price nor a date.
 */
async function loadSource({ source, load }, now, nothing, seconds) {
  // An answer that comes too late for this refresh is still the last one for the next.
  const loading = load(now).then((data) =>
    lastGood.set(source.id, { ...source, status: "connected", ...data })
  );
  try {
    await inTime(loading, seconds);
    return lastGood.get(source.id);
  } catch (error) {
    return lastGood.has(source.id)
      ? { ...lastGood.get(source.id), status: "stale", error: reasonOf(error) }
      : { ...source, status: "error", error: reasonOf(error), ...nothing };
  }
}

async function getConnectedSources(now = new Date()) {
  const [[euCard, ...cards], liveQuotes, fx, chinaNotice] = await Promise.all([
    Promise.all([eex, krx, china].map((adapter) => loadSource(adapter, now, NO_CARD, PRICE_WAIT))),
    Promise.all(quoteAdapters.map((adapter) => loadSource(adapter, now, NO_QUOTE, PRICE_WAIT))),
    loadSource(ecb, now, NO_RATES, CONTEXT_WAIT),
    loadSource(ministry, now, NO_NOTICE, CONTEXT_WAIT)
  ]);
  return {
    fetchedAt: now.toISOString(),
    // The break ends on its date, also while EEX cannot be reached.
    cards: [{ ...euCard, inBreak: eex.isWinterBreak(euCard.asOf, now) }, ...cards],
    liveQuotes,
    fx,
    chinaNotice
  };
}

module.exports = { getConnectedSources, getLiveQuoteHistory: loadHistory };
