import { describe, expect, it } from "vitest";
import { describeCheck, describeRule } from "../src/lib/alertRules";
import type { NewAlertRule } from "../src/lib/desktopBridge";
import type { Localized } from "../src/types";

const ko = { t: (korean: string) => korean, pick: (text: Localized) => text.ko };
const en = { t: (_: string, english: string) => english, pick: (text: Localized) => text.en };

describe("describeRule", () => {
  it("names the market and the limit of a missing price", () => {
    const rule: NewAlertRule = { id: "a", marketId: "eu-ets", kind: "freshness", maxWeekdays: 5 };
    expect(describeRule(rule, ko)).toBe("EU ETS 공식 가격이 평일 5일 넘게 새로 나오지 않으면");
    expect(describeRule(rule, en)).toBe("No new EU ETS official price for more than 5 weekdays");
  });

  it("names the move and the period", () => {
    const rule: NewAlertRule = {
      id: "a",
      marketId: "k-ets",
      kind: "price-move",
      thresholdPct: 5,
      sessions: 5
    };
    expect(describeRule(rule, ko)).toBe("K-ETS 공식 가격이 5거래일 동안 5% 이상 움직이면");
    expect(describeRule(rule, en)).toBe(
      "K-ETS official price moves 5% or more over 5 trading days"
    );
    expect(describeRule({ ...rule, marketId: "cn-ets", sessions: 1 }, en)).toBe(
      "China ETS official price moves 5% or more over 1 trading day"
    );
  });

  it("counts auctions for the EU, whose official price is an auction price", () => {
    const rule: NewAlertRule = {
      id: "a",
      marketId: "eu-ets",
      kind: "price-move",
      thresholdPct: 10,
      sessions: 20
    };
    expect(describeRule(rule, ko)).toBe("EU ETS 공식 가격이 경매 20회 동안 10% 이상 움직이면");
    expect(describeRule(rule, en)).toBe("EU ETS official price moves 10% or more over 20 auctions");
  });
});

describe("describeCheck", () => {
  it("says how many rules were checked and what is new", () => {
    const result = { checked: 2, triggered: 1, failedMarkets: [] };
    expect(describeCheck(result, ko)).toBe("규칙 2개를 점검했습니다. 새 알림은 1건입니다.");
    expect(describeCheck(result, en)).toBe("2 rules checked. 1 new alert.");
    expect(describeCheck({ ...result, checked: 1, triggered: 0 }, en)).toBe(
      "1 rule checked. Nothing new to report."
    );
  });

  it("names the markets that could not be read", () => {
    expect(
      describeCheck({ checked: 1, triggered: 0, failedMarkets: ["eu-ets", "cn-ets"] }, ko)
    ).toBe(
      "규칙 1개를 점검했습니다. 새로 알릴 내용은 없습니다. 지금 읽지 못한 공식 가격: EU ETS, 중국 ETS."
    );
    expect(describeCheck({ checked: 0, triggered: 0, failedMarkets: ["k-ets"] }, en)).toBe(
      "Official prices not readable just now: K-ETS."
    );
  });

  it("does not claim a check without rules", () => {
    expect(describeCheck({ checked: 0, triggered: 0, failedMarkets: [] }, ko)).toBe(
      "점검할 규칙이 없습니다."
    );
  });
});
