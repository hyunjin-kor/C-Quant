import type { MarketId } from "../types";
import type { AlertCheckResult, NewAlertRule } from "./desktopBridge";
import { plural } from "./format";
import { MARKET_LABELS } from "./labels";
import type { Language } from "./language";

/** Alert rules and the result of a check in words. */

type Words = Pick<Language, "t" | "pick">;

/** The official EU price is an auction price, and auctions are not held every trading day. */
export const describePeriod = (marketId: MarketId, sessions: number, { t }: Words) =>
  marketId === "eu-ets"
    ? t(`경매 ${sessions}회`, plural(sessions, "auction"))
    : t(`${sessions}거래일`, plural(sessions, "trading day"));

export function describeRule(rule: NewAlertRule, words: Words): string {
  const { t, pick } = words;
  const market = pick(MARKET_LABELS[rule.marketId]);
  if (rule.kind === "freshness") {
    return t(
      `${market} 공식 가격이 평일 ${rule.maxWeekdays}일 넘게 새로 나오지 않으면`,
      `No new ${market} official price for more than ${rule.maxWeekdays} weekdays`
    );
  }
  const period = describePeriod(rule.marketId, rule.sessions, words);
  return t(
    `${market} 공식 가격이 ${period} 동안 ${rule.thresholdPct}% 이상 움직이면`,
    `${market} official price moves ${rule.thresholdPct}% or more over ${period}`
  );
}

export function describeCheck(result: AlertCheckResult, { t, pick }: Words): string {
  const { checked, triggered, failedMarkets } = result;
  const failed = failedMarkets.map((marketId) => pick(MARKET_LABELS[marketId])).join(", ");
  const sentences = [];
  if (checked > 0) {
    sentences.push(
      t(`규칙 ${checked}개를 점검했습니다.`, `${plural(checked, "rule")} checked.`),
      triggered > 0
        ? t(`새 알림은 ${triggered}건입니다.`, `${plural(triggered, "new alert")}.`)
        : t("새로 알릴 내용은 없습니다.", "Nothing new to report.")
    );
  } else if (!failed) {
    sentences.push(t("점검할 규칙이 없습니다.", "There is no rule to check."));
  }
  if (failed) {
    sentences.push(
      t(`지금 읽지 못한 공식 가격: ${failed}.`, `Official prices not readable just now: ${failed}.`)
    );
  }
  return sentences.join(" ");
}
