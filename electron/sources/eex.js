"use strict";

/**
 * EU ETS: EEX primary-auction workbooks (official file, one workbook per year).
 */

const ExcelJS = require("exceljs");
const { DAY_MS, MINUTE_MS, withCache, request, parseNumber, percentChange } = require("./shared");

const FILE_BASE_URL = "https://public.eex-group.com/eex/eua-auction-report";
/** General allowances. The workbooks also list aviation allowances (EAA3). */
const GENERAL_ALLOWANCE = "T3PA";
/** About three months of auctions. */
const SERIES_LENGTH = 60;

const workbookUrl = (year) =>
  `${FILE_BASE_URL}/emission-spot-primary-market-auction-report-${year}-data.xlsx`;

/** Successful general-allowance auctions of one worksheet, oldest first. */
function parseAuctions(worksheet) {
  const auctions = [];
  let columns = null;

  worksheet.eachRow({ includeEmpty: false }, (row) => {
    // row.values starts at column 1 and leaves holes for empty cells.
    const cells = Array.from(row.values, (cell) => (typeof cell === "string" ? cell.trim() : cell));

    if (!columns) {
      if (!cells.includes("Date") || !cells.includes("Contract")) return;
      const startingWith = (label) =>
        cells.findIndex((cell) => typeof cell === "string" && cell.startsWith(label));
      columns = {
        date: cells.indexOf("Date"),
        contract: cells.indexOf("Contract"),
        status: cells.indexOf("Status"),
        price: startingWith("Auction Price"),
        volume: startingWith("Auction Volume"),
        coverRatio: startingWith("Cover Ratio")
      };
      // Without these two there is no price. The volume and the cover ratio only go with it.
      if (columns.status < 0 || columns.price < 0) columns = null;
      return;
    }

    const date = cells[columns.date];
    const price = parseNumber(cells[columns.price]);
    if (
      !(date instanceof Date) ||
      cells[columns.contract] !== GENERAL_ALLOWANCE ||
      cells[columns.status] !== "successful" ||
      !(price > 0)
    ) {
      return;
    }
    auctions.push({
      date: date.toISOString().slice(0, 10),
      price,
      volume: parseNumber(cells[columns.volume]),
      coverRatio: parseNumber(cells[columns.coverRatio])
    });
  });

  if (!columns) throw new Error("The EEX workbook has an unknown layout.");
  return auctions.sort((left, right) => left.date.localeCompare(right.date));
}

function loadAuctionYear(year, ttlMs) {
  return withCache(`eex:${year}`, ttlMs, async () => {
    const response = await request(workbookUrl(year));
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(Buffer.from(await response.arrayBuffer()));
    // ETS2 allowances are auctioned from January 2027 and may get a sheet of their own.
    return parseAuctions(workbook.worksheets.find((sheet) => !/ETS ?2/i.test(sheet.name)));
  });
}

async function loadRecentAuctions(now) {
  const year = now.getUTCFullYear();
  const current = await loadAuctionYear(year, 10 * MINUTE_MS).catch((error) => {
    // The workbook of a new year is not published before its first auction. Any other
    // error is reported: last year's price must not pass for the current one.
    if (error.status === 404) return [];
    throw error;
  });
  if (current.length >= SERIES_LENGTH) return current;
  const previous = await loadAuctionYear(year - 1, DAY_MS);
  return [...previous, ...current];
}

/**
 * EEX holds no auctions from mid-December to early January. In 2020-2026 the first one of
 * a year was between 7 and 15 January, except in 2021 (29 January).
 */
function isWinterBreak(lastAuction, now) {
  const nextYear = Number(lastAuction.slice(0, 4)) + 1;
  return lastAuction.slice(5) >= "12-10" && now.toISOString().slice(0, 10) <= `${nextYear}-01-16`;
}

function toCard(auctions) {
  const recent = auctions.slice(-SERIES_LENGTH);
  const latest = recent[recent.length - 1];
  if (!latest) {
    throw new Error("The EEX workbook has no successful general-allowance auctions.");
  }

  return {
    instrument: "EUA",
    asOf: latest.date,
    price: latest.price,
    changePct: percentChange(latest.price, recent[recent.length - 2]?.price),
    series: recent.map(({ date, price, volume, coverRatio }) => ({
      date,
      value: price,
      ...(volume === null ? {} : { volume }),
      ...(coverRatio === null ? {} : { coverRatio })
    }))
  };
}

module.exports = {
  source: {
    id: "eu-ets-official",
    marketId: "eu-ets",
    method: "official-file",
    currency: "EUR"
  },
  load: async (now) => toCard(await loadRecentAuctions(now)),
  isWinterBreak,
  loadRecentAuctions,
  parseAuctions,
  toCard
};
