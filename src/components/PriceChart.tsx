import { AreaSeries, CandlestickSeries, HistogramSeries, type IChartApi } from "lightweight-charts";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode
} from "react";
import {
  axisTime,
  changeAt,
  createTimeChart,
  hasCandles,
  isCandle,
  tidyPoints
} from "../lib/chartData";
import { useLanguage } from "../lib/language";
import { useTheme } from "../lib/theme";
import type { SeriesPoint } from "../types";
import { Change } from "./ui";

const TABLE_ROWS = 60;

/** Outlives the charts, which come and go while prices are loaded. */
let prefersCandles = false;

type PriceChartProps = {
  series: SeriesPoint[];
  currency: string;
  label: string;
  /** The points are moments of a trading day; they are shown in local time. */
  intraday?: boolean;
  /** Names the unit where one is known; products are counted in shares or contracts. */
  volumeLabel?: string;
  height?: number;
};

export function PriceChart({ series, ...props }: PriceChartProps) {
  const { t } = useLanguage();
  // A refresh with equal data keeps the points, so that nothing is drawn again.
  const content = JSON.stringify(series);
  const points = useMemo(() => tidyPoints(JSON.parse(content) as SeriesPoint[]), [content]);

  if (points.length === 0) {
    return (
      <p className="chart-placeholder">
        {t("가격 기록이 없습니다.", "There is no price history.")}
      </p>
    );
  }
  // Another product or period starts over with all of its points in view.
  return <PricePlot key={`${props.label} ${points[0].date}`} points={points} {...props} />;
}

function PricePlot({
  points,
  currency,
  label,
  intraday = false,
  volumeLabel,
  height = 320
}: Omit<PriceChartProps, "series"> & { points: SeriesPoint[] }) {
  const { locale, t, fmt } = useLanguage();
  const [wantsCandles, setWantsCandles] = useState(prefersCandles);
  const candlesPossible = hasCandles(points);
  const asCandles = candlesPossible && wantsCandles;
  const hasVolume = points.some(({ volume }) => volume);
  const digits = currency === "KRW" ? 0 : 2;

  const addSeries = useCallback(
    (chart: IChartApi, color: (name: string) => string) => {
      const times = points.map(({ date }) => axisTime(date));
      const priceOptions = {
        lastValueVisible: false,
        priceLineVisible: false,
        priceFormat: {
          type: "custom" as const,
          // The smallest step of the axis: one digit coarser than its labels, which then never round.
          minMove: 10 ** (1 - digits),
          formatter: (value: number) => fmt.number(value, digits)
        }
      };
      if (asCandles) {
        const [up, down] = [color("--up"), color("--down")];
        const candles = chart.addSeries(CandlestickSeries, {
          ...priceOptions,
          borderVisible: false,
          upColor: up,
          wickUpColor: up,
          downColor: down,
          wickDownColor: down
        });
        candles.setData(
          points.map((point, index) => {
            const { open, high, low, close } = point;
            return isCandle(point)
              ? { time: times[index], open, high, low, close }
              : { time: times[index] };
          })
        );
      } else {
        const line = color("--series-1");
        const area = chart.addSeries(AreaSeries, {
          ...priceOptions,
          lineWidth: 2,
          lineColor: line,
          topColor: `${line}2e`,
          bottomColor: `${line}00`,
          crosshairMarkerBackgroundColor: line,
          crosshairMarkerBorderColor: color("--panel")
        });
        area.setData(points.map(({ value }, index) => ({ time: times[index], value })));
      }

      if (!hasVolume) return;
      const columns = chart.addSeries(
        HistogramSeries,
        {
          lastValueVisible: false,
          priceLineVisible: false,
          color: `${color("--line-strong")}99`,
          priceFormat: {
            type: "custom",
            minMove: 1,
            formatter: (value: number) =>
              value.toLocaleString(locale, { notation: "compact", maximumFractionDigits: 1 })
          }
        },
        1
      );
      columns.setData(
        points.map(({ volume }, index) =>
          volume === undefined ? { time: times[index] } : { time: times[index], value: volume }
        )
      );
      columns.priceScale().applyOptions({ scaleMargins: { top: 0.35, bottom: 0 } });
      chart.panes()[0].setStretchFactor(3);
    },
    [points, asCandles, hasVolume, digits, locale, fmt]
  );

  const when = ({ date }: SeriesPoint) => (intraday ? fmt.dateTime(date) : fmt.date(date));
  const price = ({ value }: SeriesPoint) => fmt.price(value, currency);
  const inWords = (point: SeriesPoint) =>
    t(`${when(point)} ${price(point)}`, `${price(point)} on ${when(point)}`);
  const [first, last] = [points[0], points[points.length - 1]].map(inWords);

  type Figure = { name: string; value: (index: number) => ReactNode };
  const candleFigure = (name: string, field: "open" | "high" | "low"): Figure => ({
    name,
    value: (index) => fmt.number(points[index][field], digits)
  });
  const figures: Figure[] = [
    {
      name: t("직전 대비", "vs. previous"),
      value: (index) => <Change value={changeAt(points, index)} />
    },
    ...(asCandles
      ? [
          candleFigure(t("시가", "Open"), "open"),
          candleFigure(t("고가", "High"), "high"),
          candleFigure(t("저가", "Low"), "low")
        ]
      : []),
    ...(hasVolume
      ? [
          {
            name: volumeLabel ?? t("거래량", "Volume"),
            value: (index: number) => fmt.number(points[index].volume, 0)
          }
        ]
      : [])
  ];

  const choose = (candles: boolean) => {
    prefersCandles = candles;
    setWantsCandles(candles);
  };

  return (
    <TimeChart
      points={points}
      addSeries={addSeries}
      description={t(
        `${label}. 처음 ${first}, 마지막 ${last}.`,
        `${label}. First: ${first}. Last: ${last}.`
      )}
      height={height}
      readout={(index) => (
        <>
          <strong>{price(points[index])}</strong>
          <span>{when(points[index])}</span>
          <span className="chart-figures">
            {figures.map(({ name, value }) => (
              <span key={name}>
                {name} <b>{value(index)}</b>
              </span>
            ))}
          </span>
        </>
      )}
      controls={
        candlesPossible ? (
          <div className="segmented" role="group" aria-label={t("차트 모양", "Chart type")}>
            <button type="button" aria-pressed={!asCandles} onClick={() => choose(false)}>
              {t("선", "Line")}
            </button>
            <button type="button" aria-pressed={asCandles} onClick={() => choose(true)}>
              {t("캔들", "Candles")}
            </button>
          </div>
        ) : null
      }
    >
      <ChartTable
        label={label}
        columns={[
          intraday ? t("시각", "Time") : t("날짜", "Date"),
          t("가격", "Price"),
          ...figures.map(({ name }) => name)
        ]}
        count={points.length}
        cells={(index) => [
          when(points[index]),
          price(points[index]),
          ...figures.map(({ value }) => value(index))
        ]}
      />
    </TimeChart>
  );
}

type TimeChartProps = {
  /** Oldest first. */
  points: Array<{ date: string }>;
  /** Fills the empty chart, which is built anew whenever this is another function. */
  addSeries: (chart: IChartApi, color: (name: string) => string) => void;
  /** What the chart shows, for screen readers. */
  description: string;
  height: number;
  /** Values of the point at the crosshair, or of the last one. */
  readout: (index: number) => ReactNode;
  controls?: ReactNode;
  /** The same data as a table. */
  children: ReactNode;
};

/** What the price chart and the comparison chart have in common. */
export function TimeChart({
  points,
  addSeries,
  description,
  height,
  readout,
  controls,
  children
}: TimeChartProps) {
  const language = useLanguage();
  const { effectiveTheme } = useTheme();
  const canvas = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi>(null);
  /** Points in view, counted from the first one; an open end includes new points. */
  const view = useRef({ from: 0, to: Infinity });
  const [active, setActive] = useState<number | null>(null);
  const last = points.length - 1;

  useEffect(() => {
    const draw = () => {
      const { chart, color } = createTimeChart(canvas.current!, language);
      addSeries(chart, color);
      const { from, to } = view.current;
      chart.timeScale().setVisibleLogicalRange({ from, to: Math.min(to, last) });
      chart.subscribeCrosshairMove(({ point, logical }) =>
        setActive(point ? (logical ?? null) : null)
      );
      chartRef.current = chart;
    };
    const remove = () => {
      const range = chartRef.current!.timeScale().getVisibleLogicalRange();
      if (range) {
        view.current = { from: range.from, to: range.to > last - 0.5 ? Infinity : range.to };
      }
      chartRef.current!.remove();
      setActive(null);
    };
    const redraw = () => {
      remove();
      draw();
      // There is no next frame before the page is printed; a screenshot draws at once.
      chartRef.current!.takeScreenshot();
    };

    draw();
    // Paper has another width, and text on a canvas does not change to a font that comes late.
    const paper = window.matchMedia("print");
    paper.addEventListener("change", redraw);
    document.fonts.addEventListener("loadingdone", redraw);
    return () => {
      paper.removeEventListener("change", redraw);
      document.fonts.removeEventListener("loadingdone", redraw);
      remove();
    };
  }, [points, last, addSeries, language, effectiveTheme]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const chart = chartRef.current;
    const range = chart?.timeScale().getVisibleLogicalRange();
    if (!step || !chart || !range) return;
    event.preventDefault();
    const target = (active ?? last) + step;
    const next = Math.min(Math.max(target, Math.round(range.from)), Math.round(range.to));
    const [series] = chart.panes()[0].getSeries();
    chart.setCrosshairPosition(0, axisTime(points[next].date), series);
    setActive(next);
  };
  const onBlur = () => {
    chartRef.current?.clearCrosshairPosition();
    setActive(null);
  };

  return (
    <div className="chart">
      <div className="chart-head">
        <p className="chart-readout" role="status">
          {readout(Math.min(active ?? last, last))}
        </p>
        {controls}
      </div>
      <div className="chart-plot" style={{ height }}>
        <div className="chart-canvas" ref={canvas} />
        <div
          className="chart-focus"
          role="img"
          aria-label={description}
          aria-description={language.t(
            "좌우 화살표 키로 값을 하나씩 볼 수 있습니다.",
            "The left and right arrow keys step through the values."
          )}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
        />
      </div>
      {children}
    </div>
  );
}

type ChartTableProps = {
  label: string;
  /** The first column holds the date. */
  columns: string[];
  count: number;
  /** Cells of the point with this index. */
  cells: (index: number) => ReactNode[];
};

export function ChartTable({ label, columns, count, cells }: ChartTableProps) {
  const { t } = useLanguage();
  const shown = Math.min(count, TABLE_ROWS);
  return (
    <details className="chart-table">
      <summary>{t("표로 보기", "Show as table")}</summary>
      <div>
        <table className="table" aria-label={label}>
          <thead>
            <tr>
              {columns.map((name, column) => (
                <th key={name} scope="col" className={column > 0 ? "number" : undefined}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: shown }, (_, row) => {
              const [date, ...values] = cells(count - 1 - row);
              return (
                <tr key={row}>
                  <th scope="row">{date}</th>
                  {values.map((value, column) => (
                    <td key={columns[column + 1]} className="number">
                      {value}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {count > shown ? (
        <p className="small soft">
          {t(
            `전체 ${count}개 중 최근 ${shown}개만 보여 줍니다.`,
            `The latest ${shown} of ${count} rows.`
          )}
        </p>
      ) : null}
    </details>
  );
}
