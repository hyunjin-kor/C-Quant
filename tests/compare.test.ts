import { describe, expect, it } from "vitest";
import { indexFromCommonStart, toEuro } from "../src/lib/compare";
import type { FxRates } from "../src/types";

const line = (...points: Array<[date: string, value: number]>) =>
  points.map(([date, value]) => ({ date, value }));

describe("indexFromCommonStart", () => {
  it("starts both lines at 100 on the first common day and ends them on the last one", () => {
    const official = line(["2026-12-01", 80], ["2026-12-03", 82], ["2026-12-07", 88]);
    const product = line(
      ["2026-12-02", 40],
      ["2026-12-03", 41],
      ["2026-12-04", 43],
      ["2026-12-07", 45.1],
      ["2026-12-08", 60]
    );
    const result = indexFromCommonStart(official, product);
    expect(result?.from).toBe("2026-12-03");
    expect(result?.to).toBe("2026-12-07");
    expect(result?.first.map((point) => point.date)).toEqual(["2026-12-03", "2026-12-07"]);
    expect(result?.second.map((point) => point.date)).toEqual([
      "2026-12-03",
      "2026-12-04",
      "2026-12-07"
    ]);
    expect(result?.first[0].value).toBe(100);
    expect(result?.second[0].value).toBe(100);
    expect(result?.first.at(-1)?.value).toBeCloseTo(107.317, 3);
    expect(result?.second.at(-1)?.value).toBeCloseTo(110, 6);
  });

  it("compares nothing when the series share fewer than two days", () => {
    expect(
      indexFromCommonStart(line(["2026-12-01", 80]), line(["2026-12-01", 40], ["2026-12-02", 41]))
    ).toBeNull();
    expect(indexFromCommonStart([], [])).toBeNull();
  });
});

describe("toEuro", () => {
  const rates: FxRates = {
    eurUsd: line(["2026-12-23", 9], ["2026-12-24", 1.1]),
    usdKrw: line(["2026-12-24", 1300]),
    usdCny: line(["2026-12-24", 7])
  };

  it("uses the latest rates", () => {
    expect(toEuro(80, "EUR", null)).toBe(80);
    expect(toEuro(14300, "KRW", rates)).toBeCloseTo(10, 10);
    expect(toEuro(77, "CNY", rates)).toBeCloseTo(10, 10);
  });

  it("gives no value without a price or a rate", () => {
    expect(toEuro(null, "KRW", rates)).toBeNull();
    expect(toEuro(14300, "KRW", null)).toBeNull();
    expect(toEuro(14300, "KRW", { ...rates, usdKrw: [] })).toBeNull();
  });
});
