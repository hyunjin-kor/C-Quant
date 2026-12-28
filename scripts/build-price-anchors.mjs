#!/usr/bin/env node
/**
 * Rebuild src/data/officialMonthlyCloses.ts from the official price files.
 *
 *   EU ETS  EEX primary-auction workbooks (official file)
 *   K-ETS   KRX ETS price page (official web flow, no key)
 *   China   price history of the Shanghai exchange (official web flow)
 *
 * Month-end close rules, applied to every month without exception:
 *   EU ETS  last successful general-allowance auction (contract T3PA) of the month
 *   K-ETS   close on the last trading day of the KAU vintage that traded most in
 *           that month, plus the same vintage's close one month earlier, so that a
 *           change of vintage is never counted as a price move
 *   China   the exchange's composite close on the last trading day of the month. The
 *           exchange repeats the previous close on days without trades, and since
 *           5 January 2026 the composite covers CEA25 only
 *
 * The prices are stored as an index (first month = 100), because the exchanges do not let
 * others publish them (docs/COMPLIANCE.md); the event study only needs their changes.
 *
 * The EEX workbooks before 2020 use the old .xls format. Those months are kept by hand
 * in historicalPriceAnchors.ts.
 *
 * Usage: node scripts/build-price-anchors.mjs
 */
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import ExcelJS from "exceljs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = resolve(ROOT, "src/data/officialMonthlyCloses.ts");
const FIRST_YEAR = 2020;

const today = new Date().toISOString().slice(0, 10);
const currentMonth = today.slice(0, 7);
// Only complete months are stored, and a new year has no workbook before its first auction.
const lastYear = Number(today.slice(0, 4)) - (currentMonth.endsWith("-01") ? 1 : 0);
const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);

const HEADERS = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" };

async function get(url, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { ...HEADERS, ...init.headers },
    signal: AbortSignal.timeout(60_000)
  });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response;
}

// ---------------------------------------------------------------- EU ETS

const EEX_BASE = "https://public.eex-group.com/eex/eua-auction-report";

async function readAuctionYear(year) {
  const url = `${EEX_BASE}/emission-spot-primary-market-auction-report-${year}-data.xlsx`;
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await (await get(url)).arrayBuffer());

  const rows = [];
  let columns = null;
  workbook.worksheets[0].eachRow({ includeEmpty: false }, (row) => {
    const cells = row.values.map((cell) => (typeof cell === "string" ? cell.trim() : cell));
    if (!columns) {
      if (!cells.includes("Date") || !cells.includes("Contract")) return;
      columns = {
        date: cells.indexOf("Date"),
        contract: cells.indexOf("Contract"),
        status: cells.indexOf("Status"),
        price: cells.findIndex((cell) => /^Auction Price/.test(String(cell ?? "")))
      };
      return;
    }
    rows.push({
      date:
        cells[columns.date] instanceof Date ? cells[columns.date].toISOString().slice(0, 10) : "",
      contract: cells[columns.contract],
      status: cells[columns.status],
      price: Number(cells[columns.price])
    });
  });
  if (!rows.length) throw new Error(`No auction rows in ${url}`);
  return rows;
}

function auctionCloses(rows) {
  const byMonth = new Map();
  const auctions = rows
    .filter((row) => row.contract === "T3PA" && row.status === "successful" && row.price > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  for (const { date, price } of auctions) {
    byMonth.set(date.slice(0, 7), { month: date.slice(0, 7), date, close: price });
  }
  return [...byMonth.values()];
}

// ----------------------------------------------------------------- K-ETS

const KRX_PAGE = "https://ets.krx.co.kr/contents/ETS/03/03010000/ETS03010000.jsp";
const KRX_HEADERS = { referer: KRX_PAGE };

async function readKrxRange(from, to) {
  const otpUrl =
    "https://ets.krx.co.kr/contents/COM/GenerateOTP.jspx" +
    `?bld=${encodeURIComponent("ETS/03/03010000/ets03010000_05")}&name=grid`;
  const code = (await (await get(otpUrl, { headers: KRX_HEADERS })).text()).trim();
  const response = await get("https://ets.krx.co.kr/contents/ETS/99/ETS99000001.jspx", {
    method: "POST",
    headers: {
      ...KRX_HEADERS,
      "content-type": "application/x-www-form-urlencoded; charset=UTF-8"
    },
    body: new URLSearchParams({
      code,
      fromdate: from,
      todate: to,
      pagePath: "/contents/ETS/03/03010000/ETS03010000.jsp"
    }).toString()
  });
  const rows = (await response.json()).DS1 ?? [];
  if (!rows.length) throw new Error(`KRX returned no rows for ${from}-${to}`);
  const number = (value) => Number(String(value ?? "").replace(/,/g, "")) || 0;
  return rows
    .filter((row) => /^KAU\d\d$/.test(row.isu_eng_abbrv))
    .map((row) => ({
      date: row.trd_dd,
      contract: row.isu_eng_abbrv,
      close: number(row.tdd_clsprc),
      volume: number(row.acc_trdvol)
    }));
}

function allowanceCloses(rows) {
  const lastDay = new Map(); // month -> last trading day
  const closes = new Map(); // "date contract" -> close
  const volumes = new Map(); // month -> Map(contract -> volume)
  for (const row of rows) {
    const month = row.date.slice(0, 7);
    if (row.date > (lastDay.get(month) ?? "")) lastDay.set(month, row.date);
    closes.set(`${row.date} ${row.contract}`, row.close);
    const perContract = volumes.get(month) ?? new Map();
    perContract.set(row.contract, (perContract.get(row.contract) ?? 0) + row.volume);
    volumes.set(month, perContract);
  }

  const months = [...lastDay.keys()].sort();
  return months.flatMap((month, index) => {
    const date = lastDay.get(month);
    const [lead] = [...volumes.get(month)]
      .filter(([contract, volume]) => volume > 0 && closes.has(`${date} ${contract}`))
      .sort((a, b) => b[1] - a[1]);
    if (!lead) return [];
    const [contract] = lead;
    const previousClose = closes.get(`${lastDay.get(months[index - 1])} ${contract}`);
    return [{ month, date, close: closes.get(`${date} ${contract}`), contract, previousClose }];
  });
}

// ----------------------------------------------------------------- China

const CHINA_HISTORY = "https://shyx.cneeex.com/assets/json/hiskline.json";

/** Rows of the file: date, open, close, low, high, volume. */
async function readChinaCloses() {
  const rows = await (await get(CHINA_HISTORY)).json();
  const byMonth = new Map();
  for (const [date, , close] of [...rows].sort((a, b) => a[0].localeCompare(b[0]))) {
    byMonth.set(date.slice(0, 7), { month: date.slice(0, 7), date, close: Number(close) });
  }
  if (!byMonth.size) throw new Error(`No rows in ${CHINA_HISTORY}`);
  return [...byMonth.values()];
}

// ---------------------------------------------------------------- output

const complete = (entry) => entry.month < currentMonth;

/** Prices as an index, first month = 100. */
function toIndex(entries) {
  const scale = (price) => price && Number(((100 * price) / entries[0].close).toFixed(4));
  return entries.map((entry) => ({
    ...entry,
    close: scale(entry.close),
    previousClose: scale(entry.previousClose)
  }));
}

const toSource = (name, entries) =>
  `export const ${name}: MonthlyClose[] = [\n${entries
    .map((entry) => {
      const fields = Object.entries(entry)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
      return `  { ${fields.join(", ")} }`;
    })
    .join(",\n")}\n];\n`;

const [auctionYears, krxYears, chinaCloses] = await Promise.all([
  Promise.all(years.map(readAuctionYear)),
  // One year earlier than needed, so January 2020 has a previous close.
  Promise.all([FIRST_YEAR - 1, ...years].map((year) => readKrxRange(`${year}0101`, `${year}1231`))),
  readChinaCloses()
]);

const eu = toIndex(auctionCloses(auctionYears.flat()).filter(complete));
const kr = toIndex(
  allowanceCloses(krxYears.flat())
    .filter(complete)
    .filter((entry) => entry.month >= `${FIRST_YEAR}-01`)
);
const cn = toIndex(chinaCloses.filter(complete));

await writeFile(
  OUTPUT,
  `// Generated by scripts/build-price-anchors.mjs on ${today}. Do not edit by hand.
// Month-end prices as an index, first month = 100: the exchanges do not let others publish
// their prices. See docs/COMPLIANCE.md.
// EU ETS: EEX primary-auction workbooks (official file).
// K-ETS: KRX ETS price page (official web flow).
// China: price history of the Shanghai Environment and Energy Exchange (official web flow).
import type { MonthlyClose } from "../lib/eventStudy";

${toSource("EU_ETS_OFFICIAL_CLOSES", eu)}
${toSource("K_ETS_OFFICIAL_CLOSES", kr)}
${toSource("CN_ETS_OFFICIAL_CLOSES", cn)}`
);

for (const [name, entries] of [
  ["EU ETS", eu],
  ["K-ETS", kr],
  ["China", cn]
]) {
  const latest = entries[entries.length - 1];
  console.log(`${name}: ${entries.length} months, latest ${latest.date} at ${latest.close}`);
}
