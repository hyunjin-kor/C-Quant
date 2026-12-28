import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  createAlerts,
  describeAlert,
  evaluateRules,
  MAX_RULES,
  weekdaysSince
} from "../electron/alerts.js";

const MINUTE = 60 * 1000;
const ko = (korean) => korean;
const en = (_, english) => english;

const euCard = {
  marketId: "eu-ets",
  status: "connected",
  instrument: "EUA",
  currency: "EUR",
  // A Thursday.
  asOf: "2026-12-10",
  price: 80.5,
  series: []
};
const krCard = (...prices) => ({
  marketId: "k-ets",
  status: "connected",
  instrument: "KAU26",
  currency: "KRW",
  asOf: "2026-12-24",
  price: prices.at(-1),
  series: prices.map((value, index) => ({ date: `2026-12-${25 - prices.length + index}`, value }))
});

describe("weekdaysSince", () => {
  it("counts the days from Monday to Friday after a date, with today", () => {
    const since = (date, now) => weekdaysSince(date, new Date(now));
    expect(since("2026-12-10", "2026-12-10T23:00:00Z")).toBe(0);
    expect(since("2026-12-10", "2026-12-11T00:00:00Z")).toBe(1);
    expect(since("2026-12-10", "2026-12-13T23:00:00Z")).toBe(1);
    expect(since("2026-12-10", "2026-12-14T00:00:00Z")).toBe(2);
    expect(since("2026-12-10", "2026-12-24T09:00:00Z")).toBe(10);
  });
});

describe("freshness rules", () => {
  const rule = { id: "a", marketId: "eu-ets", kind: "freshness", enabled: true, maxWeekdays: 3 };
  const check = (rules, card, day) =>
    evaluateRules(rules, [card], new Date(`2026-12-${day}T09:00:00Z`));

  it("fire after more than the chosen number of weekdays without a new price", () => {
    const fires = (day) => check([rule], euCard, day).fired.length > 0;
    expect(fires(13)).toBe(false);
    expect(fires(15)).toBe(false);
    expect(fires(16)).toBe(true);
  });

  it("fire once, and again only when a newer price is late as well", () => {
    let rules = [rule];
    const fires = (day, asOf) => {
      const result = check(rules, { ...euCard, asOf }, day);
      rules = result.rules;
      return result.fired.length > 0;
    };
    expect([16, 16, 17, 21].map((day) => fires(day, "2026-12-10"))).toEqual([
      true,
      false,
      false,
      false
    ]);
    expect([22, 24, 25].map((day) => fires(day, "2026-12-21"))).toEqual([false, false, true]);
  });

  it("stay silent while no auctions are held", () => {
    expect(check([rule], { ...euCard, inBreak: true }, 24).fired).toEqual([]);
  });
});

describe("price-move rules", () => {
  const rule = {
    id: "a",
    marketId: "k-ets",
    kind: "price-move",
    enabled: true,
    thresholdPct: 5,
    sessions: 2
  };

  /** The card of each day, with one more close every day. */
  const dayByDay = (...closes) =>
    closes.map((_, i) => ({
      ...krCard(...closes.slice(0, i + 1)),
      series: closes.slice(0, i + 1).map((value, j) => ({ date: `2026-12-0${j + 1}`, value })),
      asOf: `2026-12-0${i + 1}`
    }));

  /** Checks the rule with one card after the other and lists the moves that were reported. */
  function reportedMoves(cards) {
    let rules = [rule];
    return cards.flatMap((card) => {
      const result = evaluateRules(rules, [card], new Date());
      rules = result.rules;
      return result.fired.map(({ value }) => [card.asOf, Math.round(value)]);
    });
  }

  it("fire once when a move reaches the threshold, and again after it was below", () => {
    const cards = dayByDay(100, 100, 105, 107, 107, 107, 101, 101, 101);
    expect(reportedMoves(cards.flatMap((card) => [card, card]))).toEqual([
      ["2026-12-03", 5],
      ["2026-12-07", -6]
    ]);
  });

  it("fire again when the price turns, even if the move was never below the threshold", () => {
    expect(reportedMoves(dayByDay(100, 100, 106, 112, 99, 98))).toEqual([
      ["2026-12-03", 6],
      ["2026-12-05", -7]
    ]);
  });

  it("take account of the days on which the app was not running", () => {
    const [, , first, stillUp, , , , upAgain] = dayByDay(100, 100, 106, 107, 107, 107, 107, 113);
    expect(reportedMoves([first, stillUp])).toEqual([["2026-12-03", 6]]);
    expect(reportedMoves([first, upAgain])).toEqual([
      ["2026-12-03", 6],
      ["2026-12-08", 6]
    ]);
  });

  it("fire at most once for the price of one day, even if it crosses the threshold twice", () => {
    const today = [106, 101, 106].map((price) => dayByDay(100, 100, price).at(-1));
    expect(reportedMoves(today)).toEqual([["2026-12-03", 6]]);
    const nextDay = dayByDay(100, 100, 106, 107).at(-1);
    expect(reportedMoves([...today, nextDay])).toEqual([["2026-12-03", 6]]);
  });

  it("fire when the price turns within a session, also if that session was reported", () => {
    const today = [106, 94, 93].map((price) => dayByDay(100, 100, price).at(-1));
    expect(reportedMoves(today)).toEqual([
      ["2026-12-03", 6],
      ["2026-12-03", -6]
    ]);
    const [, , up, open] = dayByDay(100, 100, 108, 110);
    const close = dayByDay(100, 100, 108, 94).at(-1);
    expect(reportedMoves([up, open, close])).toEqual([
      ["2026-12-03", 8],
      ["2026-12-04", -6]
    ]);
  });

  it("stay silent when today's price is missing for one check", () => {
    const [, , yesterday, today] = dayByDay(100, 100, 106, 94);
    expect(reportedMoves([yesterday, today, yesterday, today])).toEqual([
      ["2026-12-03", 6],
      ["2026-12-04", -6]
    ]);
  });

  it("fire once for a move that lasts longer than the known prices", () => {
    const prices = Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
      value: 100 * 1.04 ** i
    }));
    const cards = Array.from({ length: 25 }, (_, i) => {
      const series = prices.slice(i, i + 6);
      return { ...krCard(100), series, asOf: series.at(-1).date };
    });
    expect(reportedMoves(cards)).toEqual([["2026-01-06", 8]]);
  });

  it("compare with the price that many sessions earlier, if there is one", () => {
    const fires = (sessions, ...prices) =>
      evaluateRules([{ ...rule, sessions }], [krCard(...prices)], new Date()).fired.length > 0;
    expect(fires(1, 100, 104, 108)).toBe(false);
    expect(fires(2, 100, 104, 108)).toBe(true);
    expect(fires(3, 100, 104, 108)).toBe(false);
  });
});

describe("evaluateRules", () => {
  it("checks only rules that are switched on and whose market has a price", () => {
    const rule = { marketId: "eu-ets", kind: "freshness", enabled: true, maxWeekdays: 3 };
    const result = evaluateRules(
      [
        { ...rule, id: "a" },
        { ...rule, id: "b", enabled: false },
        { ...rule, id: "c", marketId: "cn-ets" }
      ],
      [euCard, { ...euCard, marketId: "cn-ets", price: null, asOf: "" }],
      new Date("2026-12-24T09:00:00Z")
    );
    expect(result.checked).toBe(1);
    expect(result.fired.map((alert) => alert.rule.id)).toEqual(["a"]);
  });
});

describe("describeAlert", () => {
  const cnCard = {
    ...krCard(90.5),
    marketId: "cn-ets",
    instrument: "CEA",
    currency: "CNY"
  };
  const late = (card, value) => ({
    rule: { marketId: card.marketId, kind: "freshness" },
    card,
    value
  });
  const moved = (card, value, sessions) => ({
    rule: { marketId: card.marketId, kind: "price-move", sessions },
    card,
    value
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("says how long there was no new price, and what the last one was", () => {
    expect(describeAlert(late(euCard, 6), ko)).toEqual({
      title: "EU ETS 새 공식 가격 없음",
      body: "평일 기준 6일 동안 새 가격이 없습니다. 마지막 가격은 EUA 80.50유로(2026년 12월 10일)입니다."
    });
    expect(describeAlert(late(euCard, 6), en)).toEqual({
      title: "No new EU ETS official price",
      body: "No new price for 6 weekdays. The last one was EUA at EUR 80.50 on 10 Dec 2026."
    });
  });

  it("adds that the source cannot be reached", () => {
    const alert = late({ ...euCard, status: "stale" }, 6);
    expect(describeAlert(alert, ko).body).toMatch(/ 지금은 출처에 연결할 수 없습니다\.$/);
    expect(describeAlert(alert, en).body).toMatch(/ The source cannot be reached right now\.$/);
  });

  it("names the size, the direction and the period of a move", () => {
    expect(describeAlert(moved(krCard(33000), 5.26, 5), ko)).toEqual({
      title: "K-ETS 공식 가격 5.3% 상승",
      body: "최근 5거래일 동안의 변화입니다. 2026년 12월 24일 가격은 KAU26 33,000원입니다."
    });
    expect(describeAlert(moved(krCard(33000), 5.26, 5), en)).toEqual({
      title: "K-ETS official price up 5.3%",
      body: "Change over the last 5 sessions. KAU26 at KRW 33,000 on 24 Dec 2026."
    });
    expect(describeAlert(moved(cnCard, -10, 1), ko)).toEqual({
      title: "중국 ETS 공식 가격 10.0% 하락",
      body: "최근 1거래일 동안의 변화입니다. 2026년 12월 24일 가격은 CEA 90.50위안입니다."
    });
    expect(describeAlert(moved(cnCard, -10, 1), en)).toEqual({
      title: "China ETS official price down 10.0%",
      body: "Change over the last session. CEA at CNY 90.50 on 24 Dec 2026."
    });
  });

  it.each(["America/Los_Angeles", "Asia/Seoul"])("names the day of the price in %s", (zone) => {
    vi.stubEnv("TZ", zone);
    expect(describeAlert(late(euCard, 6), en).body).toContain("on 10 Dec 2026.");
  });

  it("counts auctions for the EU, whose official price is an auction price", () => {
    expect(describeAlert(moved(euCard, 6, 5), ko).body).toContain("최근 경매 5회 동안");
    expect(describeAlert(moved(euCard, 6, 5), en).body).toContain("over the last 5 auctions");
    expect(describeAlert(moved(euCard, 6, 1), en).body).toContain("over the last auction.");
  });
});

describe("createAlerts", () => {
  const euLate = { id: "eu-late", marketId: "eu-ets", kind: "freshness", maxWeekdays: 5 };
  const krMove = {
    id: "kr-move",
    marketId: "k-ets",
    kind: "price-move",
    thresholdPct: 5,
    sessions: 1
  };
  let folder;
  let filePath;
  let cards;
  let notices;
  let logger;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T09:00:00Z") });
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "c-quant-"));
    filePath = path.join(folder, "alerts.json");
    cards = [euCard, krCard(30000, 33000)];
    notices = [];
    logger = { error: vi.fn() };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    fs.rmSync(folder, { recursive: true });
  });

  /** The alerts as if the app had just been started. */
  const open = (more) =>
    createAlerts({
      filePath,
      loadSources: async () => ({ cards }),
      notify: (notice) => notices.push(notice),
      canNotify: () => true,
      logger,
      t: en,
      ...more
    });

  it("takes over the rules of version 1.10", async () => {
    const common = { createdAt: "2026-05-01T00:00:00.000Z", cooldownMinutes: 720 };
    const freshness = {
      ...common,
      id: "a",
      kind: "freshness",
      name: "EU ETS > 24h",
      marketId: "eu-ets",
      enabled: true,
      lastFiredAt: "2026-07-20T01:23:00.000Z",
      maxAgeMinutes: 1440
    };
    const jump = {
      ...common,
      id: "b",
      kind: "price-jump",
      name: "K-ETS ±10%",
      marketId: "k-ets",
      enabled: false,
      lastFiredAt: "",
      thresholdPercent: 10,
      lookbackSessions: 20
    };
    fs.writeFileSync(filePath, JSON.stringify({ version: 1, rules: [freshness, jump] }));

    const alerts = open();
    expect(await alerts.load()).toEqual([
      {
        id: "a",
        marketId: "eu-ets",
        kind: "freshness",
        enabled: true,
        createdAt: common.createdAt,
        lastFiredAt: "2026-07-20T01:23:00.000Z",
        lastFiredAsOf: "",
        lastFiredValue: 0,
        maxWeekdays: 5
      },
      {
        id: "b",
        marketId: "k-ets",
        kind: "price-move",
        enabled: false,
        createdAt: common.createdAt,
        lastFiredAt: "",
        lastFiredAsOf: "",
        lastFiredValue: 0,
        thresholdPct: 10,
        sessions: 20
      }
    ]);

    // This writes the file in its new form, which must not be converted once more.
    const saved = await alerts.add({ ...euLate, maxWeekdays: 10 });
    expect(await open().load()).toEqual(saved);
  });

  it("lists rules of version 1.10 that say the same now only once", async () => {
    const late = (id, maxAgeMinutes, enabled) => ({
      id,
      kind: "freshness",
      marketId: "eu-ets",
      enabled,
      maxAgeMinutes
    });
    const rules = [late("a", 60, false), late("b", 720, true), late("c", 1440, true)];
    fs.writeFileSync(filePath, JSON.stringify({ version: 1, rules }));
    expect((await open().load()).map(({ id }) => id)).toEqual(["b"]);
  });

  it("reports that the list is full instead of dropping a rule", async () => {
    const rules = Array.from({ length: MAX_RULES }, (_, i) => ({
      ...euLate,
      id: `rule-${i}`,
      maxWeekdays: i + 1
    }));
    fs.writeFileSync(filePath, JSON.stringify({ version: 2, rules }));
    const alerts = open();
    const full = await alerts.load();
    expect(full).toHaveLength(32);

    await expect(alerts.add(krMove)).rejects.toThrow("You can have up to 32 alert rules.");
    await expect(open({ t: ko }).add(krMove)).rejects.toThrow(
      "알림 규칙은 32개까지 만들 수 있습니다."
    );
    expect(await alerts.load()).toEqual(full);

    await alerts.remove("rule-0");
    expect((await alerts.add(krMove)).at(-1)).toMatchObject({ ...krMove, enabled: true });
  });

  it.each([
    ["market", { ...euLate, marketId: "us-rggi" }],
    ["period", { ...euLate, maxWeekdays: 0 }],
    ["threshold", { ...krMove, thresholdPct: -5 }]
  ])("refuses a rule with a wrong %s", async (_, rule) => {
    const alerts = open();
    await expect(alerts.add(rule)).rejects.toThrow("not valid");
    expect(await alerts.load()).toEqual([]);
  });

  it("replaces the rule with the same id", async () => {
    const alerts = open();
    await alerts.add(euLate);
    expect(await alerts.add({ ...euLate, maxWeekdays: 10 })).toMatchObject([{ maxWeekdays: 10 }]);
  });

  it("saves all rules that fire in one check together and reports each of them once", async () => {
    const alerts = open();
    await alerts.add(euLate);
    await alerts.add(krMove);
    await alerts.add({ ...krMove, id: "kr-move-10", thresholdPct: 10 });

    const write = vi.spyOn(fs, "writeFileSync");
    expect(await alerts.checkNow()).toEqual({ checked: 3, triggered: 3, failedMarkets: [] });
    expect(notices.map(({ title }) => title)).toEqual([
      "No new EU ETS official price",
      "K-ETS official price up 10.0%",
      "K-ETS official price up 10.0%"
    ]);

    expect(await alerts.checkNow()).toMatchObject({ checked: 3, triggered: 0 });
    expect(write).toHaveBeenCalledOnce();
    expect(await open().checkNow()).toMatchObject({ checked: 3, triggered: 0 });
    expect(notices).toHaveLength(3);
  });

  it("does not take one failed request for a late price, but a second one in a row", async () => {
    const alerts = open();
    await alerts.add(euLate);
    const check = async (day, status, asOf) => {
      vi.setSystemTime(new Date(`${day}T09:00:00Z`));
      cards = [{ ...euCard, status, asOf }];
      const { triggered, failedMarkets } = await alerts.checkNow();
      return [triggered, failedMarkets];
    };
    expect(await check("2026-12-24", "stale", "2026-12-10")).toEqual([0, ["eu-ets"]]);
    expect(await check("2026-12-24", "connected", "2026-12-23")).toEqual([0, []]);
    expect(await check("2027-01-08", "stale", "2026-12-23")).toEqual([0, ["eu-ets"]]);
    expect(await check("2027-01-08", "stale", "2026-12-23")).toEqual([1, ["eu-ets"]]);
  });

  it("gives everybody who asks during a check the result of that check", async () => {
    const loadSources = vi.fn(async () => ({ cards }));
    const alerts = open({ loadSources });
    await alerts.add(krMove);
    const results = await Promise.all([alerts.checkNow(), alerts.checkNow()]);
    expect(results.map(({ triggered }) => triggered)).toEqual([1, 1]);
    expect(loadSources).toHaveBeenCalledOnce();
    expect(notices).toHaveLength(1);

    await alerts.checkNow();
    expect(loadSources).toHaveBeenCalledTimes(2);
  });

  it("skips rules that are switched off, and asks no source when all of them are", async () => {
    const loadSources = vi.fn(async () => ({ cards }));
    const alerts = open({ loadSources });
    await alerts.add(euLate);
    await alerts.add(krMove);
    await alerts.setEnabled("eu-late", false);
    expect(await alerts.checkNow()).toMatchObject({ checked: 1, triggered: 1 });
    expect(notices[0].title).toContain("K-ETS");

    await alerts.setEnabled("kr-move", false);
    expect(await alerts.checkNow()).toEqual({ checked: 0, triggered: 0, failedMarkets: [] });
    expect(loadSources).toHaveBeenCalledOnce();
  });

  it("checks by itself every five minutes, except while notifications are off", async () => {
    let isWanted = true;
    const loadSources = vi.fn(async () => ({ cards: [] }));
    const alerts = open({ loadSources, canNotify: () => isWanted });
    await alerts.add(euLate);

    vi.useFakeTimers();
    alerts.start();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(loadSources).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(10 * MINUTE);
    expect(loadSources).toHaveBeenCalledTimes(3);
    isWanted = false;
    await vi.advanceTimersByTimeAsync(10 * MINUTE);
    expect(loadSources).toHaveBeenCalledTimes(3);
  });

  it("logs a check that failed and goes on with the next one", async () => {
    const loadSources = vi.fn(async () => ({ cards: [] }));
    loadSources.mockRejectedValueOnce(new Error("offline"));
    const alerts = open({ loadSources });
    await alerts.add(euLate);

    vi.useFakeTimers();
    alerts.start();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(logger.error).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(5 * MINUTE);
    expect(loadSources).toHaveBeenCalledTimes(2);
    expect(logger.error).toHaveBeenCalledOnce();
  });
});
