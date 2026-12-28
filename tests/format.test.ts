import { describe, expect, it } from "vitest";
import { FORMATTERS, NO_VALUE } from "../src/lib/format";

const { ko, en } = FORMATTERS;

describe("prices and changes", () => {
  it("writes the currency the way each language does", () => {
    expect(ko.price(33000, "KRW")).toBe("33,000원");
    expect(ko.price(81.5, "EUR")).toBe("81.50유로");
    expect(ko.price(29.2, "USD")).toBe("29.20달러");
    expect(ko.price(1, "GBP")).toBe("1.00 GBP");
    expect(en.price(33000, "KRW")).toBe("KRW 33,000");
    expect(en.price(90.5, "CNY")).toBe("CNY 90.50");
  });

  it("puts a sign on every change except zero", () => {
    expect(en.percent(1.236)).toBe("+1.24%");
    expect(en.percent(-0.5)).toBe("-0.50%");
    expect(en.percent(-0.001)).toBe("0.00%");
    expect(ko.points(-2.34)).toBe("-2.3%p");
    expect(en.points(2.34)).toBe("+2.3 pp");
  });

  it("never shows a missing value as a number", () => {
    for (const { price, percent, points } of [ko, en]) {
      expect(price(null, "EUR")).toBe(NO_VALUE);
      expect(percent(undefined)).toBe(NO_VALUE);
      expect(points(Number.NaN)).toBe(NO_VALUE);
    }
  });
});

describe("dates", () => {
  it("keeps the exchange's calendar day in every time zone", () => {
    const original = process.env.TZ;
    for (const zone of ["America/Los_Angeles", "Asia/Seoul"]) {
      process.env.TZ = zone;
      expect(en.date("2026-12-24"), zone).toBe("24 Dec 2026");
      expect(ko.date("2026-12-24"), zone).toBe("2026년 12월 24일");
    }
    process.env.TZ = original;
  });

  it("does not invent a date", () => {
    expect(en.date("")).toBe(NO_VALUE);
    expect(ko.shortDate("n/a")).toBe(NO_VALUE);
  });
});
