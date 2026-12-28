import { tidyPoints } from "../lib/chartData";
import { useLanguage } from "../lib/language";
import type { SeriesPoint } from "../types";

const WIDTH = 240;
const HEIGHT = 56;
/** Keeps the line and the dot at its end inside the picture. */
const MARGIN = 6;

/** The course of a price at a glance, for a market card. */
export function Sparkline({ series, label }: { series: SeriesPoint[]; label: string }) {
  const { t, fmt } = useLanguage();
  const points = tidyPoints(series);
  if (points.length < 2) return null;

  const values = points.map(({ value }) => value);
  const lowest = Math.min(...values);
  const range = Math.max(...values) - lowest;
  const places = values.map((value, index) => {
    const x = index / (values.length - 1);
    const y = range === 0 ? 0.5 : 1 - (value - lowest) / range;
    return [x * (WIDTH - 2 * MARGIN) + MARGIN, y * (HEIGHT - 2 * MARGIN) + MARGIN]
      .map((place) => place.toFixed(1))
      .join(" ");
  });

  const inWords = ({ date, value }: SeriesPoint) => {
    const price = fmt.number(value, Number.isInteger(value) ? 0 : 2);
    return t(`${fmt.date(date)} ${price}`, `${price} on ${fmt.date(date)}`);
  };
  const [first, last] = [points[0], points[points.length - 1]].map(inWords);

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={t(
        `${label}. 처음 ${first}, 마지막 ${last}.`,
        `${label}. First: ${first}. Last: ${last}.`
      )}
    >
      <path d={`M${places.join("L")}`} />
      <path className="sparkline-end" d={`M${places[places.length - 1]}h0`} />
    </svg>
  );
}
