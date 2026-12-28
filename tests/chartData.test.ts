import { afterEach, describe, expect, it, vi } from "vitest";
import {
  axisTime,
  changeAt,
  hasCandles,
  isCandle,
  joinLines,
  tidyPoints
} from "../src/lib/chartData";

const line = (...points: Array<[date: string, value: number]>) =>
  points.map(([date, value]) => ({ date, value }));

describe("tidyPoints", () => {
  it("puts the oldest point first and keeps the later one of two for the same day", () => {
    expect(
      tidyPoints(
        line(["2026-12-24", 82], ["2026-12-22", 80], ["2026-12-23", 81], ["2026-12-24", 83])
      )
    ).toEqual(line(["2026-12-22", 80], ["2026-12-23", 81], ["2026-12-24", 83]));
  });

  it("does not show a price of zero", () => {
    expect(tidyPoints(line(["2026-12-23", 0], ["2026-12-24", 81]))).toEqual(
      line(["2026-12-24", 81])
    );
    expect(tidyPoints([])).toEqual([]);
  });
});

describe("candles", () => {
  const candle = { date: "2026-12-24", value: 89, open: 88, high: 90, low: 87, close: 89 };
  const closeOnly = { date: "2026-12-25", value: 89 };

  it("need all four prices of a day", () => {
    expect(isCandle(candle)).toBe(true);
    expect(isCandle({ ...candle, low: undefined })).toBe(false);
    expect(isCandle(closeOnly)).toBe(false);
  });

  it("are possible as long as at most one day in ten has none", () => {
    const history = (candles: number, others: number) =>
      hasCandles([...Array(candles).fill(candle), ...Array(others).fill(closeOnly)]);
    expect(history(18, 2)).toBe(true);
    expect(history(17, 3)).toBe(false);
  });
});

describe("changeAt", () => {
  it("compares with the point before", () => {
    const points = line(["2026-12-22", 80], ["2026-12-23", 84], ["2026-12-24", 63]);
    expect(changeAt(points, 1)).toBeCloseTo(5);
    expect(changeAt(points, 2)).toBeCloseTo(-25);
  });

  it("gives no change for the first point", () => {
    expect(changeAt(line(["2026-12-22", 80]), 0)).toBeNull();
  });
});

describe("joinLines", () => {
  it("lists every date of all lines once, with a gap where a line has no value", () => {
    const official = line(["2026-12-21", 100], ["2026-12-24", 102]);
    const product = line(["2026-12-21", 100], ["2026-12-22", 101], ["2026-12-24", 99]);
    expect(joinLines([official, product])).toEqual([
      { date: "2026-12-21", values: [100, 100] },
      { date: "2026-12-22", values: [null, 101] },
      { date: "2026-12-24", values: [102, 99] }
    ]);
  });
});

describe("axisTime", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  /** What the axis, which counts in UTC, shows for a point. */
  const shown = (date: string) => new Date(axisTime(date) * 1000).toISOString().slice(0, 16);

  it.each([
    ["America/Los_Angeles", "2026-12-24T13:30", "2026-07-24T14:30"],
    ["Asia/Seoul", "2026-12-25T06:30", "2026-07-25T06:30"]
  ])("keeps a day and shows a moment in local time in %s", (zone, inWinter, inSummer) => {
    vi.stubEnv("TZ", zone);
    expect(shown("2026-12-24")).toBe("2026-12-24T00:00");
    expect(shown("2026-12-24T21:30:00Z")).toBe(inWinter);
    expect(shown("2026-07-24T21:30:00Z")).toBe(inSummer);
  });
});
