"use strict";

/**
 * Alert rules: the list in <userData>/alerts.json and the check that compares it with
 * the official prices. The types are AlertRule and AlertCheckResult in desktopBridge.ts.
 */

const { createJsonStore } = require("./jsonStore");

const FILE_VERSION = 2;
const MAX_RULES = 32;
const DAY_MS = 24 * 60 * 60 * 1000;
const FIRST_CHECK_MS = 30 * 1000;
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

const MARKETS = {
  "eu-ets": ["EU ETS", "EU ETS"],
  "k-ets": ["K-ETS", "K-ETS"],
  "cn-ets": ["중국 ETS", "China ETS"]
};
const KOREAN_UNITS = { EUR: "유로", KRW: "원", CNY: "위안" };

const isCount = (value) => Number.isInteger(value) && value > 0;
const toText = (value) => (typeof value === "string" ? value : "");

/** The known fields of a rule, or null when it is not valid. */
function parseRule(input) {
  const { id, marketId, kind, maxWeekdays, thresholdPct, sessions } = input;
  if (typeof id !== "string" || !id || !Object.hasOwn(MARKETS, marketId)) return null;
  const rule = {
    id,
    marketId,
    kind,
    enabled: input.enabled !== false,
    createdAt: toText(input.createdAt),
    lastFiredAt: toText(input.lastFiredAt),
    lastFiredAsOf: toText(input.lastFiredAsOf),
    lastFiredValue: Number(input.lastFiredValue) || 0
  };
  if (kind === "freshness" && isCount(maxWeekdays)) return { ...rule, maxWeekdays };
  if (kind === "price-move" && isCount(sessions) && thresholdPct > 0) {
    return { ...rule, thresholdPct, sessions };
  }
  return null;
}

/** Version 1 measured age in minutes and watched a comparison product. */
const migrateRule = (rule) =>
  rule.kind === "price-jump"
    ? {
        ...rule,
        kind: "price-move",
        thresholdPct: rule.thresholdPercent,
        sessions: rule.lookbackSessions
      }
    : { ...rule, maxWeekdays: 5 };

/** Keeps one of the rules that say the same, if possible one that is switched on. */
function withoutRepeats(rules) {
  const kept = new Map();
  for (const rule of rules) {
    const { marketId, kind, maxWeekdays, thresholdPct, sessions } = rule;
    const meaning = [marketId, kind, maxWeekdays, thresholdPct, sessions].join();
    if (!kept.get(meaning)?.enabled) kept.set(meaning, rule);
  }
  return [...kept.values()];
}

function parseFile(file = { rules: [] }) {
  const rules = file.version === 1 ? file.rules.map(migrateRule) : file.rules;
  return { version: FILE_VERSION, rules: withoutRepeats(rules.map(parseRule).filter(Boolean)) };
}

/** Days from Monday to Friday after `date`, up to and including today. */
function weekdaysSince(date, now) {
  let count = 0;
  for (let day = Date.parse(date) + DAY_MS; day <= now.getTime(); day += DAY_MS) {
    if (new Date(day).getUTCDay() % 6 !== 0) count += 1;
  }
  return count;
}

/**
 * The percent change over the last `sessions` prices, or null when there are too few, and
 * the day since when it has been at the threshold or beyond it in the same direction.
 */
function recentMove(series, { sessions, thresholdPct }) {
  const moveAt = (index) => {
    const base = series[index - sessions];
    return base ? (100 * (series[index].value - base.value)) / base.value : null;
  };
  let index = series.length - 1;
  const value = moveAt(index);
  let since = "";
  while (moveAt(index) * Math.sign(value) >= thresholdPct) {
    since = series[index].date;
    index -= 1;
  }
  return { value, since };
}

/**
 * Compares the enabled rules with the official price cards. Returns the rules in their
 * new state (the same array if nothing changed), the ones that fired, and how many had a
 * price to check.
 *
 * A rule fires when its condition is met, unless that has been so in the same direction and
 * without a break since its last notification. The past prices show this, so it does not
 * matter whether the app was running in the meantime.
 *
 * `failedBefore` lists the markets that could not be read at the previous check either.
 * After a long sleep the first request often fails, and the date of the last known price
 * then says nothing about the market.
 */
function evaluateRules(rules, cards, now, failedBefore = []) {
  const fired = [];
  let checked = 0;

  /** The weekdays without a new price and, if they are too many, the day of the last one. */
  function priceAge({ marketId, status, asOf, inBreak }, { maxWeekdays }) {
    const value = weekdaysSince(asOf, now);
    const isKnown = status === "connected" || failedBefore.includes(marketId);
    return { value, since: value > maxWeekdays && !inBreak && isKnown ? asOf : "" };
  }

  const next = rules.map((rule) => {
    const card = cards.find(({ marketId }) => marketId === rule.marketId);
    if (!rule.enabled || !card?.price) return rule;

    const { value, since } =
      rule.kind === "price-move" ? recentMove(card.series, rule) : priceAge(card, rule);
    if (value === null) return rule;
    checked += 1;
    // A card goes back to the day before when today's price cannot be read.
    if (!since || card.asOf < rule.lastFiredAsOf) return rule;
    const isSameWay = value * rule.lastFiredValue >= 0;
    if (since <= rule.lastFiredAsOf && isSameWay) {
      // The date moves along, because the past prices do not reach back to the start of a long move.
      return card.asOf > rule.lastFiredAsOf ? { ...rule, lastFiredAsOf: card.asOf } : rule;
    }

    fired.push({ rule, card, value });
    return {
      ...rule,
      lastFiredAt: now.toISOString(),
      lastFiredAsOf: card.asOf,
      lastFiredValue: value
    };
  });

  const isChanged = next.some((rule, index) => rule !== rules[index]);
  return { rules: isChanged ? next : rules, fired, checked };
}

/** Notification for a rule that fired. */
function describeAlert({ rule, card, value }, t) {
  const tag = t("ko-KR", "en-GB");
  const number = (amount, digits) =>
    amount.toLocaleString(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const market = t(...MARKETS[rule.marketId]);
  const amount = number(card.price, card.currency === "KRW" ? 0 : 2);
  const price = t(
    `${card.instrument} ${amount}${KOREAN_UNITS[card.currency]}`,
    `${card.instrument} at ${card.currency} ${amount}`
  );
  const date = new Date(card.asOf).toLocaleDateString(tag, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  });

  if (rule.kind === "freshness") {
    const unreachable = t(
      " 지금은 출처에 연결할 수 없습니다.",
      " The source cannot be reached right now."
    );
    return {
      title: t(`${market} 새 공식 가격 없음`, `No new ${market} official price`),
      body:
        t(
          `평일 기준 ${value}일 동안 새 가격이 없습니다. 마지막 가격은 ${price}(${date})입니다.`,
          `No new price for ${value} weekdays. The last one was ${price} on ${date}.`
        ) + (card.status === "connected" ? "" : unreachable)
    };
  }

  const { sessions } = rule;
  const move = number(Math.abs(value), 1);
  const isAuction = rule.marketId === "eu-ets";
  const unit = isAuction ? "auction" : "session";
  const period = t(
    isAuction ? `경매 ${sessions}회` : `${sessions}거래일`,
    sessions === 1 ? unit : `${sessions} ${unit}s`
  );
  return {
    title: t(
      `${market} 공식 가격 ${move}% ${value > 0 ? "상승" : "하락"}`,
      `${market} official price ${value > 0 ? "up" : "down"} ${move}%`
    ),
    body: t(
      `최근 ${period} 동안의 변화입니다. ${date} 가격은 ${price}입니다.`,
      `Change over the last ${period}. ${price} on ${date}.`
    )
  };
}

/**
 * `loadSources` returns the live payload, `notify` shows a notification, and
 * `canNotify` says whether the user wants any.
 */
function createAlerts({ filePath, loadSources, notify, canNotify, logger, t }) {
  const store = createJsonStore({ filePath, parse: parseFile, logger });
  let failedMarkets = [];
  let running = null;

  async function change(edit) {
    const file = await store.update((current) => {
      const rules = edit(current.rules);
      return rules === current.rules ? current : { ...current, rules };
    });
    return file.rules;
  }

  async function add(input) {
    const rule = parseRule({
      ...input,
      enabled: true,
      createdAt: new Date().toISOString(),
      lastFiredAt: "",
      lastFiredAsOf: "",
      lastFiredValue: 0
    });
    if (!rule) throw new Error("The alert rule is not valid.");
    return change((rules) => {
      const others = rules.filter(({ id }) => id !== rule.id);
      if (others.length >= MAX_RULES) {
        throw new Error(
          t(
            `알림 규칙은 ${MAX_RULES}개까지 만들 수 있습니다. 쓰지 않는 규칙을 지운 뒤 다시 추가하세요.`,
            `You can have up to ${MAX_RULES} alert rules. Delete one you no longer need and add it again.`
          )
        );
      }
      return [...others, rule];
    });
  }

  async function check() {
    const { rules: stored } = await store.load();
    if (!stored.some(({ enabled }) => enabled)) {
      return { checked: 0, triggered: 0, failedMarkets: [] };
    }

    const { cards } = await loadSources();
    const failedBefore = failedMarkets;
    failedMarkets = cards
      .filter(({ status }) => status !== "connected")
      .map(({ marketId }) => marketId);

    let result;
    await change((rules) => {
      result = evaluateRules(rules, cards, new Date(), failedBefore);
      return result.rules;
    });
    for (const alert of result.fired) notify(describeAlert(alert, t));
    return { checked: result.checked, triggered: result.fired.length, failedMarkets };
  }

  /** One check at a time: whoever asks during a check gets its result. */
  function checkNow() {
    running ??= check().finally(() => {
      running = null;
    });
    return running;
  }

  /** Checks the rules for as long as the app runs, also while the window is hidden. */
  function start() {
    const tick = () => {
      if (!canNotify()) return;
      checkNow().catch((error) => logger.error("The alert rules were not checked:", error));
    };
    setTimeout(() => {
      tick();
      setInterval(tick, CHECK_INTERVAL_MS);
    }, FIRST_CHECK_MS);
  }

  return {
    load: async () => (await store.load()).rules,
    add,
    remove: (id) => change((rules) => rules.filter((rule) => rule.id !== id)),
    setEnabled: (id, enabled) =>
      change((rules) =>
        rules.map((rule) => (rule.id === id ? { ...rule, enabled: Boolean(enabled) } : rule))
      ),
    checkNow,
    start
  };
}

module.exports = { createAlerts, evaluateRules, describeAlert, weekdaysSince, MAX_RULES };
