import {
  ColorType,
  LineStyle,
  TickMarkType,
  createChart,
  type Time,
  type UTCTimestamp
} from "lightweight-charts";
import type { SeriesPoint } from "../types";
import { LANGUAGE_TAGS } from "./format";
import type { Language } from "./language";

/** Data and settings that the charts have in common. */

type DatedValue = { date: string; value: number };

/** Oldest first and one point per date, the later one of two. A price of zero is a gap. */
export function tidyPoints(points: SeriesPoint[]): SeriesPoint[] {
  const byDate = new Map(points.filter(({ value }) => value > 0).map((p) => [p.date, p]));
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export const isCandle = ({ open, high, low, close }: SeriesPoint) =>
  [open, high, low, close].every(Number.isFinite);

/** A few days without trades do no harm; with half of them missing, candles would mislead. */
export const hasCandles = (points: SeriesPoint[]) =>
  points.filter(isCandle).length >= points.length * 0.9;

/** Change against the point before in percent; null for the first point. */
export const changeAt = (points: DatedValue[], index: number) =>
  index > 0 ? (points[index].value / points[index - 1].value - 1) * 100 : null;

export type JoinedRow = { date: string; values: Array<number | null> };

/** Several lines on one list of dates; null where a line has no value. */
export function joinLines(lines: DatedValue[][]): JoinedRow[] {
  const byDate = lines.map((points) => new Map(points.map(({ date, value }) => [date, value])));
  const dates = new Set(lines.flat().map(({ date }) => date));
  return [...dates].sort().map((date) => ({
    date,
    values: byDate.map((line) => line.get(date) ?? null)
  }));
}

/**
 * Place on the time axis, which counts in UTC. A date without a time stays on its day;
 * a moment is moved so that the axis shows local time.
 */
export function axisTime(date: string): UTCTimestamp {
  const moment = new Date(date);
  const offset = date.includes("T") ? moment.getTimezoneOffset() * 60 : 0;
  return (moment.getTime() / 1000 - offset) as UTCTimestamp;
}

/** An empty chart with the colors on screen, and a reader for the colors of its series. */
export function createTimeChart(element: HTMLElement, { locale, fmt }: Language) {
  const styles = getComputedStyle(element);
  const color = (name: string) => styles.getPropertyValue(name).trim();

  const chart = createChart(element, {
    autoSize: true,
    layout: {
      background: { type: ColorType.Solid, color: "transparent" },
      textColor: color("--text"),
      fontFamily: styles.fontFamily,
      panes: { enableResize: false, separatorColor: color("--line") }
    },
    grid: { vertLines: { visible: false }, horzLines: { color: color("--line") } },
    crosshair: {
      horzLine: { visible: false, labelVisible: false },
      vertLine: {
        color: color("--line-strong"),
        style: LineStyle.Solid,
        labelVisible: false
      }
    },
    rightPriceScale: {
      borderVisible: false,
      entireTextOnly: true,
      // Room for the logo in the corner below this axis.
      minimumWidth: 56,
      scaleMargins: { top: 0.08, bottom: 0.08 }
    },
    timeScale: {
      borderColor: color("--line"),
      allowBoldLabels: false,
      fixLeftEdge: true,
      fixRightEdge: true,
      lockVisibleTimeRangeOnResize: true,
      // Less than any chart needs: a double click on the axis brings all points back.
      barSpacing: 0.1,
      timeVisible: true,
      tickMarkFormatter: (time: Time, type: TickMarkType) => {
        const moment = new Date((time as UTCTimestamp) * 1000);
        if (type === TickMarkType.Time) {
          return moment.toLocaleTimeString(LANGUAGE_TAGS[locale], {
            timeZone: "UTC",
            hour: "numeric",
            minute: "2-digit"
          });
        }
        const day = moment.toISOString().slice(0, 10);
        return type === TickMarkType.Year ? fmt.month(day) : fmt.shortDate(day);
      }
    },
    // The wheel scrolls the page; dragging the time axis zooms.
    handleScroll: { mouseWheel: false, vertTouchDrag: false },
    handleScale: { mouseWheel: false, axisPressedMouseMove: { time: true, price: false } }
  });
  return { chart, color };
}
