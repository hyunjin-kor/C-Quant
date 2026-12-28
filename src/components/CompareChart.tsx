import { LineSeries, LineStyle, type IChartApi } from "lightweight-charts";
import { useCallback, useMemo } from "react";
import { axisTime, joinLines, type JoinedRow } from "../lib/chartData";
import { useLanguage } from "../lib/language";
import { ChartTable, TimeChart } from "./PriceChart";

const COLORS = ["--series-1", "--series-2"];

type Line = { id: string; label: string; points: Array<{ date: string; value: number }> };

type CompareChartProps = {
  /** Two lines that both start at 100. */
  lines: Line[];
  label: string;
  height?: number;
};

export function CompareChart({ lines, ...props }: CompareChartProps) {
  const { t } = useLanguage();
  // A refresh with equal data keeps the rows, so that nothing is drawn again.
  const content = JSON.stringify(lines.map(({ points }) => points));
  const rows = useMemo(() => joinLines(JSON.parse(content) as Array<Line["points"]>), [content]);

  if (rows.length === 0) {
    return (
      <p className="chart-placeholder">
        {t("비교할 가격 기록이 없습니다.", "There is no price history to compare.")}
      </p>
    );
  }
  const names = lines.map((line) => line.label);
  return <ComparePlot key={`${names} ${rows[0].date}`} rows={rows} names={names} {...props} />;
}

function ComparePlot({
  rows,
  names,
  label,
  height = 320
}: Omit<CompareChartProps, "lines"> & { rows: JoinedRow[]; names: string[] }) {
  const { t, fmt } = useLanguage();

  const addSeries = useCallback(
    (chart: IChartApi, color: (name: string) => string) => {
      const [first] = COLORS.map((name, line) => {
        const series = chart.addSeries(LineSeries, {
          color: color(name),
          lineWidth: 2,
          lastValueVisible: false,
          priceLineVisible: false,
          crosshairMarkerBackgroundColor: color(name),
          crosshairMarkerBorderColor: color("--panel"),
          priceFormat: {
            type: "custom",
            minMove: 1,
            formatter: (value: number) => fmt.number(value, 1)
          }
        });
        series.setData(
          rows.map(({ date, values }) => {
            const [time, value] = [axisTime(date), values[line]];
            return value === null ? { time } : { time, value };
          })
        );
        return series;
      });
      first.createPriceLine({
        price: 100,
        color: color("--line-strong"),
        lineWidth: 1,
        lineStyle: LineStyle.Solid,
        axisLabelVisible: false,
        title: ""
      });
    },
    [rows, fmt]
  );

  const value = (row: JoinedRow, line: number) => fmt.number(row.values[line], 1);
  const last = rows[rows.length - 1];

  return (
    <TimeChart
      points={rows}
      addSeries={addSeries}
      description={[
        `${label}. ${fmt.date(rows[0].date)} = 100.`,
        `${fmt.date(last.date)}:`,
        names.map((name, line) => `${name} ${value(last, line)}`).join(", ")
      ].join(" ")}
      height={height}
      readout={(index) => (
        <>
          {names.map((name, line) => (
            <span key={name}>
              <i className="chart-key" style={{ background: `var(${COLORS[line]})` }} />
              {name} <strong>{value(rows[index], line)}</strong>
            </span>
          ))}
          <span>{fmt.date(rows[index].date)}</span>
        </>
      )}
    >
      <ChartTable
        label={label}
        columns={[t("날짜", "Date"), ...names]}
        count={rows.length}
        cells={(index) => [
          fmt.date(rows[index].date),
          ...names.map((_, line) => value(rows[index], line))
        ]}
      />
    </TimeChart>
  );
}
