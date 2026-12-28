import type { FxRates, OfficialPriceCard, SeriesPoint } from "../types";

type IndexPoint = { date: string; value: number };

const byDay = (series: SeriesPoint[]): IndexPoint[] =>
  series
    .filter((point) => point.value > 0)
    .map(({ date, value }) => ({ date: date.slice(0, 10), value }))
    .sort((a, b) => a.date.localeCompare(b.date));

/**
 * Two price series as indices that are 100 on their first common day, cut to the period
 * for which both have prices. Null when they share fewer than two days.
 */
export function indexFromCommonStart(first: SeriesPoint[], second: SeriesPoint[]) {
  const lines = [byDay(first), byDay(second)];
  const secondDays = new Set(lines[1].map((point) => point.date));
  const common = lines[0].map((point) => point.date).filter((day) => secondDays.has(day));
  if (common.length < 2) return null;

  const from = common[0];
  const to = common[common.length - 1];
  const [a, b] = lines.map((line) => {
    const inside = line.filter((point) => point.date >= from && point.date <= to);
    return inside.map(({ date, value }) => ({ date, value: (value / inside[0].value) * 100 }));
  });
  return { from, to, first: a, second: b };
}

/** Price in euro at the latest ECB rates; null when a rate is missing. */
export function toEuro(
  price: number | null,
  currency: OfficialPriceCard["currency"],
  rates: FxRates | null
): number | null {
  if (price === null || currency === "EUR") return price;
  const eurUsd = rates?.eurUsd.at(-1)?.value;
  const usdLocal = (currency === "KRW" ? rates?.usdKrw : rates?.usdCny)?.at(-1)?.value;
  return eurUsd && usdLocal ? price / (eurUsd * usdLocal) : null;
}
