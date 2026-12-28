"use strict";

/**
 * K-ETS: KRX ETS information platform.
 *
 * Default (official web flow): the public price page asks for a one-time code and
 * then posts it back for the price table. No login or key is involved.
 * With CQUANT_KRX_AUTH_KEY set: the KRX Open API (`ets_bydd_trd`), one request per
 * trading day.
 */

const {
  DAY_MS,
  HOUR_MS,
  MINUTE_MS,
  withCache,
  request,
  inTime,
  parseNumber,
  atUtcOffset,
  toPoint,
  percentChange
} = require("./shared");

const PAGE_PATH = "/contents/ETS/03/03010000/ETS03010000.jsp";
const PAGE_URL = `https://ets.krx.co.kr${PAGE_PATH}`;
const CODE_URL = "https://ets.krx.co.kr/contents/COM/GenerateOTP.jspx";
const DATA_URL = "https://ets.krx.co.kr/contents/ETS/99/ETS99000001.jspx";
const DAILY_GRID = "ETS/03/03010000/ets03010000_05";
const LIVE_GRID = "ETS/03/03010000/ets03010000_04";
const API_URL = "https://data-dbg.krx.co.kr/svc/apis/gen/ets_bydd_trd";
const AUTH_KEY = (process.env.CQUANT_KRX_AUTH_KEY ?? "").trim();

const KST = 9;
const SESSION_OPEN_MINUTE = 10 * 60;
const SESSION_CLOSE_MINUTE = 12 * 60;
/** Trading days that decide which allowance year is the active one. */
const ACTIVE_WINDOW_DAYS = 20;

const kstDay = (date) => atUtcOffset(date, KST).day;
const compact = (day) => day.replaceAll("-", "");

function sessionMayHaveStarted(now) {
  const { minutes, isWeekday } = atUtcOffset(now, KST);
  return isWeekday && minutes >= SESSION_OPEN_MINUTE;
}

// ------------------------------------------------------------- web flow

async function readGrid(grid, parameters = {}) {
  const headers = { referer: PAGE_URL };
  const codeUrl = `${CODE_URL}?${new URLSearchParams({ bld: grid, name: "grid" })}`;
  const code = (await (await request(codeUrl, { headers })).text()).trim();
  if (code.length < 32 || code.includes("<")) {
    throw new Error("The KRX price page did not issue a data code.");
  }
  const response = await request(DATA_URL, {
    method: "POST",
    headers: { ...headers, "content-type": "application/x-www-form-urlencoded; charset=UTF-8" },
    body: new URLSearchParams({ code, pagePath: PAGE_PATH, ...parameters }).toString()
  });
  return response.json();
}

function normalizeWebRow(row, contract, date) {
  return {
    date,
    contract: String(contract ?? "").trim(),
    close: parseNumber(row.tdd_clsprc),
    open: parseNumber(row.tdd_opnprc),
    high: parseNumber(row.tdd_hgprc),
    low: parseNumber(row.tdd_lwprc),
    volume: parseNumber(row.acc_trdvol) ?? 0
  };
}

async function loadDailyRows(now) {
  const from = compact(kstDay(new Date(now.getTime() - 120 * DAY_MS)));
  const to = compact(kstDay(now));
  return withCache(`krx-daily:${to}`, 30 * MINUTE_MS, async () => {
    const payload = await readGrid(DAILY_GRID, { fromdate: from, todate: to });
    const rows = payload?.DS1 ?? [];
    if (rows.length === 0) throw new Error("KRX returned no prices.");
    return rows.map((row) =>
      normalizeWebRow(row, row.isu_eng_abbrv, String(row.trd_dd ?? "").trim())
    );
  });
}

/** Today's session of every contract, as shown on the price page, and when it was asked for. */
function loadLiveRows(now) {
  return withCache("krx-live", MINUTE_MS, async () => {
    const payload = await readGrid(LIVE_GRID);
    // Several column names of this grid do not match their content; the contract name
    // is in `isu_cd`, and the price and volume columns are the ones used here.
    const rows = payload?.result ?? [];
    return { at: now, rows: rows.map((row) => normalizeWebRow(row, row.isu_cd, kstDay(now))) };
  });
}

/**
 * The live grid keeps showing the last session after it has ended, also on holidays.
 * Its row counts only if today's session has started and the row is not simply a
 * repeat of the last daily row.
 */
function isTodaysSession(live, lastDaily, now) {
  if (!sessionMayHaveStarted(now) || !(live.close > 0) || live.volume <= 0) return false;
  const { day, minutes } = atUtcOffset(now, KST);
  if (lastDaily.date === day) return minutes < SESSION_CLOSE_MINUTE;
  return live.close !== lastDaily.close || live.volume !== lastDaily.volume;
}

// ------------------------------------------------------------- Open API

async function loadApiRows(now) {
  const days = Array.from({ length: 100 }, (_, index) => new Date(now.getTime() - index * DAY_MS))
    .filter((date) => atUtcOffset(date, KST).isWeekday)
    .map(kstDay);
  const perDay = await Promise.all(
    days.map((day, index) =>
      withCache(`krx-api:${day}`, index < 3 ? HOUR_MS : DAY_MS, async () => {
        const response = await request(`${API_URL}?basDd=${compact(day)}`, {
          headers: { AUTH_KEY }
        });
        const rows = (await response.json())?.OutBlock_1 ?? [];
        return rows.map((row) => ({
          date: day,
          contract: String(row.ISU_NM ?? "").trim(),
          close: parseNumber(row.TDD_CLSPRC),
          open: parseNumber(row.TDD_OPNPRC),
          high: parseNumber(row.TDD_HGPRC),
          low: parseNumber(row.TDD_LWPRC),
          volume: parseNumber(row.ACC_TRDVOL) ?? 0
        }));
      })
    )
  );
  return perDay.flat();
}

// ----------------------------------------------------------------- card

/**
 * The allowance year (KAU26, ...) that traded most lately, among those in the newest table.
 *
 * A year ends in the summer of the next one, at the latest with the surrender deadline of 31
 * August, and stays in the table for up to three more days without trades. Up to the deadline
 * it counts as ended if only other years traded on the last day; afterwards, unless it has
 * traded since.
 */
function pickActiveContract(rows, now) {
  const years = rows.filter((row) => /^KAU\d\d$/.test(row.contract));
  const days = [...new Set(years.map((row) => row.date))].sort();
  const lastDay = days[days.length - 1];
  const newest = new Map(
    years.filter((row) => row.date === lastDay).map(({ contract, volume }) => [contract, volume])
  );
  const hasEnded = (contract) => {
    const nextYear = 2001 + Number(contract.slice(3));
    const deadline = `${nextYear}-08-31`;
    if (lastDay < `${nextYear}-06-30`) return false;
    const hasTraded = newest.get(contract) > 0;
    if (kstDay(now) > deadline) return !hasTraded || lastDay <= deadline;
    return !hasTraded && [...newest.values()].some(Boolean);
  };
  const recentDays = new Set(days.slice(-ACTIVE_WINDOW_DAYS));
  const recentVolume = (contract) =>
    years
      .filter((row) => row.contract === contract && recentDays.has(row.date))
      .reduce((sum, { volume }) => sum + volume, 0);
  const [active] = [...newest.keys()].sort(
    (a, b) => hasEnded(a) - hasEnded(b) || recentVolume(b) - recentVolume(a)
  );
  if (!active) throw new Error("KRX returned no KAU prices.");
  return active;
}

function toCard(rows, live, now) {
  const contract = pickActiveContract(rows, now);
  const daily = rows
    .filter((row) => row.contract === contract && row.close > 0)
    .sort((left, right) => left.date.localeCompare(right.date));
  const useLive = Boolean(live) && isTodaysSession(live, daily[daily.length - 1], now);
  const series = (useLive ? [...daily.filter((row) => row.date !== live.date), live] : daily).map(
    toPoint
  );
  const latest = series[series.length - 1];

  return {
    instrument: contract,
    asOf: latest.date,
    price: latest.value,
    changePct: percentChange(latest.value, series[series.length - 2]?.value),
    inSession: useLive && atUtcOffset(now, KST).minutes < SESSION_CLOSE_MINUTE,
    series
  };
}

/** The last answer of `loadLiveRows`. It counts for two refreshes, see `load`. */
let today = { at: 0, rows: [] };

async function load(now) {
  if (AUTH_KEY) return toCard(await loadApiRows(now), null, now);
  // The daily table is enough, so today's rows are waited for five seconds at most. Those
  // that come later count at the next refresh, or at the one after it if the next one fails.
  const loadToday = async () => {
    if (sessionMayHaveStarted(now)) today = await loadLiveRows(now);
  };
  const [rows] = await Promise.all([loadDailyRows(now), inTime(loadToday(), 5).catch(() => {})]);
  const { at, rows: liveRows } = now - today.at < 12 * MINUTE_MS ? today : { at: now, rows: [] };
  const contract = pickActiveContract(rows, at);
  return toCard(
    rows,
    liveRows.find((row) => row.contract === contract),
    at
  );
}

module.exports = {
  source: {
    id: "k-ets-official",
    marketId: "k-ets",
    method: AUTH_KEY ? "official-api" : "official-web-flow",
    currency: "KRW"
  },
  load,
  isTodaysSession,
  pickActiveContract,
  toCard
};
