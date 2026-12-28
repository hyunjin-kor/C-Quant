import { createRequire } from "node:module";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExcelJS from "exceljs";
import {
  isWinterBreak,
  loadRecentAuctions,
  parseAuctions,
  toCard as toAuctionCard
} from "../electron/sources/eex.js";
import {
  isTodaysSession,
  pickActiveContract,
  toCard as toKrxCard
} from "../electron/sources/krx.js";
import { parseHistory, toCard as toChinaCard } from "../electron/sources/china.js";
import { toQuote, toSeries } from "../electron/sources/quotes.js";
import { parseRates } from "../electron/sources/ecb.js";
import { parseLatestNotice } from "../electron/sources/ministry.js";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("EEX auction workbook", () => {
  const header = [
    "Date",
    "Time",
    "Auction Name",
    "Contract",
    "Status",
    "Auction Price €/tCO2",
    "Auction Volume tCO2",
    "Cover Ratio",
    "Total Revenue €"
  ];
  const auction = (day, contract, status, price) => [
    new Date(`${day}T00:00:00Z`),
    new Date(`${day}T11:00:00Z`),
    "Auction",
    contract,
    status,
    price,
    2800000,
    1.25,
    price * 2800000
  ];

  function sheet(rows) {
    const worksheet = new ExcelJS.Workbook().addWorksheet("EU ETS1");
    worksheet.addRow([]);
    worksheet.addRow([null, "More information"]);
    for (const row of [header, ...rows]) worksheet.addRow([null, ...row]);
    return worksheet;
  }

  /** Serves one workbook or HTTP status per year. */
  async function stubWorkbooks(byYear) {
    const files = new Map();
    for (const [year, content] of Object.entries(byYear)) {
      const isStatus = typeof content === "number";
      files.set(year, {
        ok: !isStatus,
        status: isStatus ? content : 200,
        body: isStatus ? null : await sheet(content).workbook.xlsx.writeBuffer()
      });
    }
    vi.stubGlobal("fetch", async (url) => {
      const { ok, status, body } = files.get(/report-(\d{4})-data/.exec(url)[1]);
      return { ok, status, arrayBuffer: async () => body };
    });
  }

  it("keeps successful general-allowance auctions only, oldest first", () => {
    const auctions = parseAuctions(
      sheet([
        auction("2026-12-14", "T3PA", "successful", 81),
        auction("2026-12-11", "T3PA", "successful", 82),
        auction("2026-12-10", "T3PA", "cancelled", 0),
        auction("2026-12-09", "EAA3", "successful", 70.1)
      ])
    );
    expect(auctions.map(({ date, price }) => [date, price])).toEqual([
      ["2026-12-11", 82],
      ["2026-12-14", 81]
    ]);
    expect(auctions[1]).toMatchObject({ volume: 2800000, coverRatio: 1.25 });
  });

  it("reports the latest auction and its change from the auction before", () => {
    const card = toAuctionCard(
      parseAuctions(
        sheet([
          auction("2026-12-14", "T3PA", "successful", 82),
          auction("2026-12-11", "T3PA", "successful", 80)
        ])
      )
    );
    expect(card).toMatchObject({ asOf: "2026-12-14", price: 82, instrument: "EUA" });
    expect(card.changePct).toBeCloseTo(2.5);
    expect(card.series[1]).toEqual({
      date: "2026-12-14",
      value: 82,
      volume: 2800000,
      coverRatio: 1.25
    });
  });

  it("marks the weeks around the turn of the year in which there are no auctions", () => {
    const inBreak = (lastAuction, today) =>
      isWinterBreak(lastAuction, new Date(`${today}T09:00:00Z`));
    expect(inBreak("2026-12-14", "2026-12-25")).toBe(true);
    expect(inBreak("2026-12-14", "2027-01-16")).toBe(true);
    expect(inBreak("2026-12-14", "2027-01-17")).toBe(false);
    expect(inBreak("2026-11-30", "2026-12-25")).toBe(false);
    expect(inBreak("2027-01-07", "2027-01-08")).toBe(false);
    expect(inBreak("", "2027-01-08")).toBe(false);
  });

  it("ends the break on its date, also while EEX cannot be reached", async () => {
    vi.resetModules();
    const { getConnectedSources } = await import("../electron/liveSources.js");
    await stubWorkbooks({
      2047: 503,
      2046: [auction("2046-12-15", "T3PA", "successful", 82)],
      2045: [auction("2045-12-14", "T3PA", "successful", 80)]
    });
    const euCard = async (day) =>
      (await getConnectedSources(new Date(`${day}T09:00:00Z`))).cards[0];
    expect(await euCard("2046-12-28")).toMatchObject({ status: "connected", inBreak: true });
    expect(await euCard("2047-01-08")).toMatchObject({ status: "stale", inBreak: true });
    expect(await euCard("2047-01-20")).toMatchObject({ status: "stale", inBreak: false });
  });

  it("fails instead of returning a card without a price", () => {
    expect(() => toAuctionCard([])).toThrow(/no successful/);
    const unknown = new ExcelJS.Workbook().addWorksheet("EU ETS1");
    unknown.addRow(["Datum", "Kontrakt"]);
    expect(() => parseAuctions(unknown)).toThrow(/unknown layout/);
  });

  function sheetWithout(name) {
    const worksheet = new ExcelJS.Workbook().addWorksheet("EU ETS1");
    worksheet.addRow(header.map((label) => (label.startsWith(name) ? "Renamed" : label)));
    worksheet.addRow(auction("2027-01-07", "T3PA", "successful", 86));
    return worksheet;
  }

  it.each(["Auction Price", "Status"])(
    "fails when the column %s is renamed, so that last year's price cannot pass for the current one",
    (name) => {
      expect(() => parseAuctions(sheetWithout(name))).toThrow(/unknown layout/);
    }
  );

  it("still has a price when only the volume or the cover ratio is missing", () => {
    const lastPoint = (name) => toAuctionCard(parseAuctions(sheetWithout(name))).series.at(-1);
    const price = { date: "2027-01-07", value: 86 };
    expect(lastPoint("Auction Volume")).toEqual({ ...price, coverRatio: 1.25 });
    expect(lastPoint("Cover Ratio")).toEqual({ ...price, volume: 2800000 });
  });

  it("joins the last auctions of the old year to the first ones of January", async () => {
    await stubWorkbooks({
      2031: [auction("2031-01-07", "T3PA", "successful", 86)],
      2030: [auction("2030-12-15", "T3PA", "successful", 84)]
    });
    const auctions = await loadRecentAuctions(new Date("2031-01-08T00:00:00Z"));
    expect(auctions.map(({ date }) => date)).toEqual(["2030-12-15", "2031-01-07"]);
  });

  it("uses last year's workbook only while the new one does not exist", async () => {
    const lastYear = [auction("2032-12-14", "T3PA", "successful", 84)];
    await stubWorkbooks({ 2033: 404, 2032: lastYear });
    const auctions = await loadRecentAuctions(new Date("2033-01-02T00:00:00Z"));
    expect(auctions).toHaveLength(1);

    await stubWorkbooks({ 2035: 503, 2034: lastYear });
    await expect(loadRecentAuctions(new Date("2035-06-02T00:00:00Z"))).rejects.toThrow("503");
  });
});

describe("KRX price page", () => {
  const row = (date, contract, close, volume) => ({ date, contract, close, volume });
  // 2026-12-25 is a Friday and a public holiday; the last session was on the 24th.
  const lastDaily = row("2026-12-24", "KAU26", 33000, 240000);
  const at = (kst) => new Date(`${kst}+09:00`);

  it("picks the allowance year that trades most now, not over the whole window", () => {
    const days = Array.from({ length: 40 }, (_, i) =>
      new Date(Date.UTC(2026, 6, 1 + i)).toISOString().slice(0, 10)
    );
    const rows = days.flatMap((date, i) => [
      row(date, "KAU25", 20000, i < 20 ? 900000 : 10),
      row(date, "KAU26", 21000, i < 20 ? 10 : 5000),
      row(date, "KOC26", 19000, 9000000)
    ]);
    expect(pickActiveContract(rows, at("2026-08-10T15:00"))).toBe("KAU26");
  });

  it("leaves an allowance year after its deadline, although the table still lists it", () => {
    const rows = [
      row("2026-08-31", "KAU25", 29500, 900000),
      row("2026-08-31", "KAU26", 29600, 500),
      row("2026-09-01", "KAU25", 29500, 0),
      row("2026-09-01", "KAU26", 29300, 160000)
    ];
    expect(pickActiveContract(rows.slice(0, 2), at("2026-08-31T15:00"))).toBe("KAU25");
    // The next morning, before the first session of the new year.
    expect(pickActiveContract(rows.slice(0, 2), at("2026-09-01T09:00"))).toBe("KAU26");
    const noTradesYet = [...rows.slice(0, 3), { ...rows[3], volume: 0 }];
    expect(pickActiveContract(noTradesYet, at("2026-09-01T10:05"))).toBe("KAU26");
    expect(pickActiveContract(rows, at("2026-09-01T15:00"))).toBe("KAU26");
  });

  it("leaves an allowance year that has ended before the usual deadline", () => {
    const rows = [
      row("2022-08-09", "KAU21", 20000, 90000),
      row("2022-08-10", "KAU21", 20000, 0),
      row("2022-08-10", "KAU22", 28000, 4000)
    ];
    expect(pickActiveContract(rows, at("2022-08-10T15:00"))).toBe("KAU22");
  });

  it("does not take a day on which nothing has traded for the end of an allowance year", () => {
    const rows = [
      row("2027-07-06", "KAU26", 33000, 90000),
      row("2027-07-07", "KAU26", 33000, 0),
      row("2027-07-07", "KAU27", 31000, 0)
    ];
    expect(pickActiveContract(rows, at("2027-07-07T10:05"))).toBe("KAU26");
  });

  it("leaves an allowance year that is no longer in the table, even if the next has no trades", () => {
    const rows = [row("2018-08-10", "KAU17", 20000, 90000), row("2018-08-13", "KAU18", 21000, 0)];
    expect(pickActiveContract(rows, at("2018-08-13T15:00"))).toBe("KAU18");
  });

  it("keeps the allowance year on a day without trades outside the season in which years end", () => {
    const rows = [
      row("2026-12-23", "KAU26", 32500, 220000),
      row("2026-12-24", "KAU26", 32500, 0),
      row("2026-12-24", "KAU27", 31000, 10)
    ];
    expect(pickActiveContract(rows, at("2026-12-24T15:00"))).toBe("KAU26");
  });

  it("keeps an allowance year that still trades because its deadline was put back", () => {
    const rows = [
      row("2026-08-31", "KAU25", 29500, 900000),
      row("2026-09-01", "KAU25", 29500, 800000),
      row("2026-09-01", "KAU26", 29300, 500)
    ];
    expect(pickActiveContract(rows, at("2026-09-01T15:00"))).toBe("KAU25");
  });

  it("does not mistake the last session for a live one on a holiday", () => {
    const repeated = row("2026-12-25", "KAU26", 33000, 240000);
    expect(isTodaysSession(repeated, lastDaily, at("2026-12-25T11:00"))).toBe(false);
  });

  it("accepts a new session once it has started", () => {
    const live = row("2026-12-28", "KAU26", 33300, 1200);
    expect(isTodaysSession(live, lastDaily, at("2026-12-28T09:59"))).toBe(false);
    expect(isTodaysSession(live, lastDaily, at("2026-12-28T10:05"))).toBe(true);
    // After the close, until the daily table has caught up.
    expect(isTodaysSession(live, lastDaily, at("2026-12-28T13:00"))).toBe(true);
    const caughtUp = row("2026-12-28", "KAU26", 33300, 1200);
    expect(isTodaysSession(live, caughtUp, at("2026-12-28T13:00"))).toBe(false);
  });

  it("ignores weekends and sessions without trades", () => {
    const live = row("2026-12-26", "KAU26", 33300, 1200);
    expect(isTodaysSession(live, lastDaily, at("2026-12-26T11:00"))).toBe(false);
    const quiet = row("2026-12-28", "KAU26", 33000, 0);
    expect(isTodaysSession(quiet, lastDaily, at("2026-12-28T11:00"))).toBe(false);
  });

  it("appends the running session to the daily series", () => {
    const daily = [row("2026-12-23", "KAU26", 32500, 220000), lastDaily];
    const live = row("2026-12-28", "KAU26", 33660, 1200);
    const card = toKrxCard(daily, live, at("2026-12-28T11:00"));
    expect(card).toMatchObject({
      instrument: "KAU26",
      asOf: "2026-12-28",
      price: 33660,
      inSession: true
    });
    expect(card.changePct).toBeCloseTo(2);
    expect(toKrxCard(daily, null, at("2026-12-28T11:00"))).toMatchObject({
      asOf: "2026-12-24",
      inSession: false
    });
  });
});

describe("China ETS", () => {
  it("reads open, close, low and high in the order of the exchange file", () => {
    const history = parseHistory([
      ["2026-12-24", "88.00", "90.00", "87.00", "91.00", "1,000,500"],
      ["2021-07-30", "52.50", "54.00", "51.50", "58.00", "40000 "],
      ["2025-01-27", "0.00", "93.00", "0.00", "0.00", "0"]
    ]);
    expect(history).toEqual([
      {
        date: "2021-07-30",
        value: 54,
        volume: 40000,
        open: 52.5,
        high: 58,
        low: 51.5,
        close: 54
      },
      // A day without trades keeps its close but has no candle.
      { date: "2025-01-27", value: 93, volume: 0 },
      {
        date: "2026-12-24",
        value: 90,
        volume: 1000500,
        open: 88,
        high: 91,
        low: 87,
        close: 90
      }
    ]);
    expect(toChinaCard(history)).toMatchObject({ asOf: "2026-12-24", price: 90 });
  });

  it("finds the newest notice of the ministry on the carbon market", () => {
    const html = `
      <li><span class="date">2026-10-02</span><a href="./202610/t1.shtml">温室气体清单培训</a></li>
      <li><span class="date">2026-09-23</span><a href="./202609/t2.shtml"><b>全国碳市场</b>摸底工作</a></li>
      <li><span class="date">2026-09-20</span><a href="./202609/t3.shtml">全国碳市场发展报告</a></li>`;
    expect(parseLatestNotice(html)).toEqual({
      date: "2026-09-23",
      title: "全国碳市场摸底工作",
      url: "https://www.mee.gov.cn/ywgz/ydqhbh/wsqtkz/202609/t2.shtml"
    });
    expect(() => parseLatestNotice("<ul></ul>")).toThrow(/no notice/);
  });
});

describe("listed comparison quotes", () => {
  const seconds = (iso) => Date.parse(iso) / 1000;
  const chart = ({ days, closes, adjusted, price, priceTime, previous }) => ({
    meta: {
      exchangeTimezoneName: "America/New_York",
      currency: "USD",
      fullExchangeName: "NYSEArca",
      regularMarketPrice: price,
      regularMarketTime: seconds(priceTime),
      chartPreviousClose: previous
    },
    timestamp: days.map((day) => seconds(`${day}T14:30:00Z`)),
    indicators: {
      quote: [{ close: closes, open: closes, high: closes, low: closes, volume: closes }],
      ...(adjusted ? { adjclose: [{ adjclose: adjusted }] } : {})
    }
  });
  const config = { id: "krbn-proxy", symbol: "KRBN" };

  it("compares with the last close, not with the close before the chart range", () => {
    const quote = toQuote(
      config,
      chart({
        days: ["2026-12-22", "2026-12-23", "2026-12-24"],
        closes: [28, 30, 30.3],
        price: 30.3,
        // 16:00 in New York is already the next day in Seoul.
        priceTime: "2026-12-24T21:00:00Z",
        previous: 34
      })
    );
    expect(quote.asOf).toBe("2026-12-24");
    expect(quote.changePct).toBeCloseTo(1);
  });

  it("does not show a fund distribution as a price fall", () => {
    const series = toSeries(
      chart({
        days: ["2025-12-19", "2025-12-22"],
        closes: [36, 35],
        adjusted: [34.5, 35],
        price: 35,
        priceTime: "2025-12-22T21:00:00Z"
      })
    );
    expect(series.map((point) => point.value)).toEqual([34.5, 35]);
  });

  it("corrects a payout that the feed does not list, but never twice", () => {
    const payout = { exDate: "2026-12-22", amount: 4 };
    const days = ["2026-12-21", "2026-12-22"];
    const read = (adjusted) =>
      toSeries(
        chart({ days, closes: [32, 28], adjusted, price: 28, priceTime: "2026-12-22T21:00:00Z" }),
        { payout }
      ).map((point) => point.value);
    expect(read([32, 28])).toEqual([28, 28]);
    expect(read([28.1, 28])).toEqual([28.1, 28]);
  });

  it("leaves out the hours before such a payout, which the feed has adjusted only in part", () => {
    const hours = chart({
      days: ["2026-12-18", "2026-12-21", "2026-12-22", "2026-12-23"],
      closes: [32.8, 28.9, 28.8, 29.1],
      price: 29.1,
      priceTime: "2026-12-23T21:00:00Z"
    });
    const payout = { exDate: "2026-12-22", amount: 4 };
    const values = toSeries(hours, { intraday: true, payout }).map((point) => point.value);
    expect(values).toEqual([28.8, 29.1]);
  });

  it("drops empty buckets and adds the latest price when its bar is missing", () => {
    const quote = toQuote(
      config,
      chart({
        days: ["2026-12-22", "2026-12-23", "2026-12-24"],
        closes: [81, 82, null],
        price: 82.5,
        priceTime: "2026-12-24T17:30:00Z"
      })
    );
    expect(quote.series.map((point) => point.value)).toEqual([81, 82, 82.5]);
    expect(quote.changePct).toBeCloseTo((82.5 / 82 - 1) * 100);
  });

  it("does not mix two contract months of a future close to its expiry", () => {
    // The daily bars are those of the old month, the price is already that of the next one.
    const { meta, ...bars } = chart({
      days: ["2026-12-22", "2026-12-23"],
      closes: [90, 91],
      price: 88,
      priceTime: "2026-12-24T18:30:00Z"
    });
    const result = {
      meta: { ...meta, instrumentType: "FUTURE", regularMarketChangePercent: -0.25 },
      ...bars
    };
    const quote = toQuote({ id: "brent-future", symbol: "BZ=F" }, result);
    expect(quote).toMatchObject({ price: 88, changePct: -0.25 });
    expect(quote.series.map((point) => point.value)).toEqual([90, 91]);
  });

  it("dates every bar in the time that applied on its day", () => {
    const { timestamp, ...result } = chart({
      days: ["2026-10-30", "2026-11-02"],
      closes: [90, 91],
      price: 92,
      priceTime: "2026-12-24T18:30:00Z"
    });
    // Futures bars start at midnight in New York: UTC-4 in October, UTC-5 in November.
    const bars = [seconds("2026-10-30T04:00:00Z"), seconds("2026-11-02T05:00:00Z")];
    expect(timestamp).toHaveLength(bars.length);
    expect(toSeries({ ...result, timestamp: bars }).map((point) => point.date)).toEqual([
      "2026-10-30",
      "2026-11-02",
      "2026-12-24"
    ]);
  });

  it("shows no change when only one price is known", () => {
    const quote = toQuote(
      config,
      chart({ days: [], closes: [], price: 90, priceTime: "2026-12-04T21:00:00Z" })
    );
    expect(quote).toMatchObject({ changePct: null, price: 90 });
  });
});

describe("ECB exchange rates", () => {
  it("derives the dollar rates from the euro rates of the same day", () => {
    const rates = parseRates(
      [
        "KEY,FREQ,CURRENCY,CURRENCY_DENOM,EXR_TYPE,EXR_SUFFIX,TIME_PERIOD,OBS_VALUE",
        "a,D,CNY,EUR,SP00,A,2026-12-24,7.5",
        "b,D,KRW,EUR,SP00,A,2026-12-24,1500",
        "c,D,USD,EUR,SP00,A,2026-12-24,1.25",
        "d,D,USD,EUR,SP00,A,2026-12-23,1.2"
      ].join("\r\n")
    );
    expect(rates).toEqual({
      eurUsd: [
        { date: "2026-12-23", value: 1.2 },
        { date: "2026-12-24", value: 1.25 }
      ],
      usdKrw: [{ date: "2026-12-24", value: 1200 }],
      usdCny: [{ date: "2026-12-24", value: 6 }]
    });
  });
});

describe("getConnectedSources", () => {
  const offline = async () => {
    throw new Error("fetch failed");
  };

  const krxDay = (day, price) => ({
    isu_eng_abbrv: "KAU26",
    trd_dd: day,
    tdd_clsprc: price,
    acc_trdvol: "240,000"
  });
  const chinaDay = ["2026-12-24", "89", "90", "89", "91", "100"];

  /** A KRX price page with one earlier close. The price of today and the delays can change. */
  function stubKrx(priceToday, secondsFor) {
    vi.stubGlobal("fetch", async (url, { body } = {}) => {
      if (!String(url).includes("ets.krx.co.kr")) return offline();
      if (String(url).includes("GenerateOTP"))
        return { ok: true, text: async () => "x".repeat(40) };
      const isDaily = body.includes("fromdate");
      const running = { ...krxDay("", priceToday()), isu_cd: "KAU26" };
      const grid = isDaily ? { DS1: [krxDay("2026-12-23", "33,000")] } : { result: [running] };
      await new Promise((resolve) => setTimeout(resolve, secondsFor(isDaily) * 1000));
      return { ok: true, json: async () => grid };
    });
  }

  const require = createRequire(import.meta.url);

  /** The modules keep what they have loaded, so every test starts with new ones. */
  function freshModule() {
    for (const file of Object.keys(require.cache)) {
      if (/[\\/]electron[\\/]/.test(file)) delete require.cache[file];
    }
    return require("../electron/liveSources.js").getConnectedSources;
  }

  it("reports every source as failed, without a price or a date", async () => {
    vi.stubGlobal("fetch", offline);
    const load = freshModule();
    const payload = await load(new Date("2026-12-25T00:00:00Z"));
    expect(payload.cards.map((card) => card.marketId)).toEqual(["eu-ets", "k-ets", "cn-ets"]);
    for (const item of [...payload.cards, ...payload.liveQuotes]) {
      expect(item).toMatchObject({ status: "error", asOf: "", price: null, series: [] });
      expect(item.error).toContain("fetch failed");
    }
    const { fx, chinaNotice } = payload;
    expect(fx).toMatchObject({ status: "error", rates: null, error: "fetch failed" });
    expect(chinaNotice).toMatchObject({ status: "error", latest: null, error: "fetch failed" });
  });

  it("keeps the last values, marked as stale, when a source stops answering", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T10:00:00Z") });
    vi.stubGlobal("fetch", async (url) => {
      if (String(url).includes("mee.gov.cn")) {
        const item = '<li><span class="date">2026-09-23</span><a href="./t2.shtml">碳市场</a></li>';
        return { ok: true, text: async () => item };
      }
      if (!String(url).includes("hiskline")) return offline();
      return {
        ok: true,
        json: async () => [
          ["2026-12-23", "88", "89", "88", "89", "100"],
          ["2026-12-24", "89", "90", "89", "91", "100"]
        ]
      };
    });
    const load = freshModule();
    const price = { asOf: "2026-12-24", price: 90 };
    const latest = { date: "2026-09-23", title: "碳市场" };
    const before = await load(new Date());
    expect(before.cards[2]).toMatchObject({ status: "connected", ...price });
    expect(before.chinaNotice).toMatchObject({ status: "connected", latest });

    vi.stubGlobal("fetch", offline);
    vi.setSystemTime(new Date("2026-12-26T10:00:00Z"));
    const after = await load(new Date());
    expect(after.cards[2]).toMatchObject({ status: "stale", ...price, error: "fetch failed" });
    expect(after.chinaNotice).toMatchObject({ status: "stale", latest, error: "fetch failed" });
    vi.useRealTimers();
  });

  it("asks again after an empty answer instead of keeping it", async () => {
    let answers = { grid: {}, history: [] };
    vi.stubGlobal("fetch", async (url) => {
      if (String(url).includes("hiskline")) return { ok: true, json: async () => answers.history };
      if (!String(url).includes("ets.krx.co.kr")) return offline();
      return { ok: true, text: async () => "x".repeat(40), json: async () => answers.grid };
    });
    const load = freshModule();
    // A Saturday, so that no running session is looked up.
    const cards = async () => (await load(new Date("2026-12-26T03:00:00Z"))).cards.slice(1);
    for (const card of await cards()) {
      expect(card).toMatchObject({ status: "error", price: null });
      expect(card.error).toMatch(/returned no/);
    }
    answers = { grid: { DS1: [krxDay("2026-12-24", "33,000")] }, history: [chinaDay] };
    expect(await cards()).toEqual([
      expect.objectContaining({ status: "connected", instrument: "KAU26", price: 33000 }),
      expect.objectContaining({ status: "connected", instrument: "CEA", price: 90 })
    ]);
  });

  it("does not wait long for a late price, but has it at the next refresh", async () => {
    vi.useFakeTimers();
    let answer;
    vi.stubGlobal("fetch", async (url) => {
      const address = String(url);
      if (address.includes("hiskline")) return { ok: true, json: async () => [chinaDay] };
      if (address.includes("GenerateOTP")) return new Promise((resolve) => (answer = resolve));
      if (!address.includes("ets.krx.co.kr")) return offline();
      return { ok: true, json: async () => ({ DS1: [krxDay("2026-12-24", "33,000")] }) };
    });
    const load = freshModule();
    const saturday = new Date("2026-12-26T03:00:00Z");
    const first = load(saturday);
    await vi.advanceTimersByTimeAsync(10_000);
    const [, korea, china] = (await first).cards;
    expect(korea).toMatchObject({ status: "error", error: "No answer within 10 seconds." });
    expect(china).toMatchObject({ status: "connected", price: 90 });

    await vi.advanceTimersByTimeAsync(20_000);
    answer({ ok: true, text: async () => "x".repeat(40) });
    await vi.advanceTimersByTimeAsync(0);
    expect((await load(saturday)).cards[1]).toMatchObject({ status: "connected", price: 33000 });
    vi.useRealTimers();
  });

  it("adds today's K-ETS price to the last closes, but does not wait long for it", async () => {
    vi.useFakeTimers();
    let price;
    let seconds;
    stubKrx(
      () => price,
      (isDaily) => (isDaily ? 0 : seconds)
    );
    const load = freshModule();
    const korea = async (time) => {
      const payload = load(new Date(`2026-12-24T${time}:00+09:00`));
      await vi.advanceTimersByTimeAsync(5000);
      const { status, asOf, price, inSession } = (await payload).cards[1];
      await vi.advanceTimersByTimeAsync(295_000);
      return [status, asOf, price, inSession];
    };
    [price, seconds] = ["34,000", 1];
    expect(await korea("11:50")).toEqual(["connected", "2026-12-24", 34000, true]);
    // From now on each answer comes too late for its own refresh, but counts at the next one.
    [price, seconds] = ["34,500", 6];
    expect(await korea("11:55")).toEqual(["connected", "2026-12-24", 34000, true]);
    price = "35,000";
    expect(await korea("12:00")).toEqual(["connected", "2026-12-24", 34500, true]);
    seconds = 3600;
    expect(await korea("12:05")).toEqual(["connected", "2026-12-24", 35000, false]);
    expect(await korea("12:10")).toEqual(["connected", "2026-12-24", 35000, false]);
    expect(await korea("12:15")).toEqual(["connected", "2026-12-23", 33000, false]);
    vi.useRealTimers();
  });

  it("shows the last answer of a source that is always too slow", async () => {
    vi.useFakeTimers({ now: new Date("2026-12-24T15:00:00Z") });
    let price = 40;
    vi.stubGlobal("fetch", async (url) => {
      if (!String(url).includes("KRBN")) return offline();
      const meta = {
        currency: "USD",
        exchangeTimezoneName: "America/New_York",
        regularMarketPrice: price++,
        regularMarketTime: Date.now() / 1000
      };
      await new Promise((resolve) => setTimeout(resolve, 12_000));
      return { ok: true, json: async () => ({ chart: { result: [{ meta }] } }) };
    });
    const load = freshModule();
    const refresh = async () => {
      const payload = load(new Date());
      await vi.advanceTimersByTimeAsync(300_000);
      return (await payload).liveQuotes.find((quote) => quote.id === "krbn-proxy");
    };
    const error = "No answer within 10 seconds.";
    expect(await refresh()).toMatchObject({ status: "error", price: null, error });
    expect(await refresh()).toMatchObject({ status: "stale", price: 40, error });
    expect(await refresh()).toMatchObject({ status: "stale", price: 41, error });
    vi.useRealTimers();
  });

  it("uses today's K-ETS price also when it is late but the last closes are later", async () => {
    vi.useFakeTimers();
    stubKrx(
      () => "34,000",
      (isDaily) => (isDaily ? 8 : 6)
    );
    const payload = freshModule()(new Date("2026-12-24T11:00:00+09:00"));
    await vi.advanceTimersByTimeAsync(8000);
    expect((await payload).cards[1]).toMatchObject({ asOf: "2026-12-24", price: 34000 });
    vi.useRealTimers();
  });

  it("does not show a K-ETS price from before noon as the closing price", async () => {
    vi.useFakeTimers();
    let price = "34,000";
    stubKrx(
      () => price,
      () => 0
    );
    const load = freshModule();
    const korea = async (time) => {
      vi.setSystemTime(new Date(`2026-12-24T${time}+09:00`));
      const payload = load(new Date());
      await vi.advanceTimersByTimeAsync(0);
      return (await payload).cards[1];
    };
    expect(await korea("11:59:40")).toMatchObject({ price: 34000, inSession: true });
    price = "35,000";
    // An answer is used for a minute, so this one is still from before noon.
    expect(await korea("12:00:20")).toMatchObject({ price: 34000, inSession: true });
    expect(await korea("12:00:50")).toMatchObject({ price: 35000, inSession: false });
    vi.useRealTimers();
  });

  it("does not wait for slow exchange rates, but has them at the next refresh", async () => {
    vi.useFakeTimers();
    let answer;
    vi.stubGlobal("fetch", (url) =>
      String(url).includes("ecb.europa.eu")
        ? new Promise((resolve) => (answer = resolve))
        : offline()
    );
    const load = freshModule();
    const first = load(new Date("2026-12-24T16:00:00Z"));
    await vi.advanceTimersByTimeAsync(5000);
    expect((await first).fx).toMatchObject({ status: "error", rates: null });

    const csv = ["CURRENCY,TIME_PERIOD,OBS_VALUE", "USD,2026-12-24,1.25"].join("\n");
    answer({ ok: true, text: async () => csv });
    await vi.advanceTimersByTimeAsync(0);
    const { fx } = await load(new Date("2026-12-24T16:05:00Z"));
    expect(fx.status).toBe("connected");
    expect(fx.rates.eurUsd).toEqual([{ date: "2026-12-24", value: 1.25 }]);
    vi.useRealTimers();
  });
});
