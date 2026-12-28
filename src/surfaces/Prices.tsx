import { useState } from "react";
import { CompareChart } from "../components/CompareChart";
import { PriceChart } from "../components/PriceChart";
import { Change, ExternalLink, Panel, PriceState } from "../components/ui";
import { COMPARISON_PRODUCTS, FX_SOURCE, OFFICIAL_PRICE_SOURCES } from "../data/sources";
import { indexFromCommonStart, toEuro } from "../lib/compare";
import { errorText, getBridge, type QuoteRange } from "../lib/desktopBridge";
import { CHANGE_LABELS, MARKET_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { useLiveData, useQuoteHistory } from "../lib/liveData";
import { changeOverDays, READ_WINDOW_DAYS } from "../lib/marketRead";
import { useToast } from "../lib/toast";
import { MARKETS, useWorkspace } from "../lib/workspace";
import type { Localized } from "../types";

export function Prices() {
  return (
    <div className="screen">
      <MarketTable />
      <OfficialChart />
      <div className="columns even">
        <ComparisonProduct />
        <RelativeMove />
      </div>
    </div>
  );
}

function MarketTable() {
  const { t, pick, fmt } = useLanguage();
  const { card, payload } = useLiveData();
  const { marketId: selected, navigate } = useWorkspace();
  const rates = payload?.fx.rates ?? null;
  const [eurUsd, usdKrw, usdCny] = [rates?.eurUsd, rates?.usdKrw, rates?.usdCny].map((series) =>
    series?.at(-1)
  );

  return (
    <Panel
      title={t("세 시장의 공식 가격", "Official prices of the three markets")}
      note={t(
        "모두 배출권 1톤의 가격이지만 대상 업종, 할당 방식, 기준일이 달라 그대로 비교하기는 어렵습니다.",
        "Each is the price of one tonne, but sectors, allocation rules and dates differ, so compare with care."
      )}
    >
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("시장", "Market")}</th>
              <th scope="col" className="number">
                {t("가격", "Price")}
              </th>
              <th scope="col" className="number">
                {t("최근 변화", "Last change")}
              </th>
              <th scope="col" className="number">
                {t("4주 변화", "Four weeks")}
              </th>
              <th scope="col" className="number">
                {t("유로 환산", "In euro")}
              </th>
              <th scope="col" className="number">
                {t("기준일", "Date")}
              </th>
            </tr>
          </thead>
          <tbody>
            {MARKETS.map((marketId) => {
              const data = card(marketId);
              return (
                <tr key={marketId} data-selected={marketId === selected || undefined}>
                  <th scope="row">
                    <button
                      type="button"
                      className="link"
                      aria-pressed={marketId === selected}
                      onClick={() => navigate({ marketId })}
                    >
                      {pick(MARKET_LABELS[marketId])}
                    </button>{" "}
                    <span className="soft">{data?.instrument}</span>
                  </th>
                  <td className="number">{fmt.price(data?.price, data?.currency ?? "")}</td>
                  <td className="number">
                    <Change value={data?.changePct ?? null} />
                    <small>{pick(CHANGE_LABELS[marketId])}</small>
                  </td>
                  <td className="number">
                    <Change value={changeOverDays(data?.series, READ_WINDOW_DAYS)} />
                  </td>
                  <td className="number">
                    {fmt.price(data && toEuro(data.price, data.currency, rates), "EUR")}
                  </td>
                  <td className="number">
                    {data ? (
                      <>
                        {fmt.date(data.asOf)}
                        <div>
                          <PriceState card={data} />
                        </div>
                      </>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {eurUsd && usdKrw && usdCny ? (
        <p className="small soft">
          <ExternalLink href={FX_SOURCE.url}>
            {t("유럽중앙은행 기준환율", "ECB reference rates")}
          </ExternalLink>{" "}
          ({fmt.date(eurUsd.date)}):{" "}
          {t(
            `1유로 = ${fmt.number(eurUsd.value, 4)}달러, 1달러 = ${fmt.number(usdKrw.value)}원 = ${fmt.number(usdCny.value, 4)}위안`,
            `EUR 1 = USD ${fmt.number(eurUsd.value, 4)}, USD 1 = KRW ${fmt.number(usdKrw.value)} = CNY ${fmt.number(usdCny.value, 4)}`
          )}
        </p>
      ) : null}
    </Panel>
  );
}

function OfficialChart() {
  const { t, pick, fmt } = useLanguage();
  const { payload, card } = useLiveData();
  const { marketId } = useWorkspace();
  const { push } = useToast();
  const data = card(marketId);
  const source = OFFICIAL_PRICE_SOURCES[marketId];
  const series = data?.series ?? [];
  const title = t(
    `${pick(MARKET_LABELS[marketId])} 공식 가격`,
    `${pick(MARKET_LABELS[marketId])}: official price`
  );

  const save = async () => {
    try {
      const { canceled, filePath } = await getBridge()!.exportCsv({
        defaultName: `c-quant-${marketId}-${data?.instrument.toLowerCase()}-${data?.asOf}.csv`,
        columns: [
          "date",
          "instrument",
          `price_${data?.currency.toLowerCase()}`,
          "open",
          "high",
          "low",
          "volume_t",
          "cover_ratio",
          "source"
        ],
        rows: series.map((point) => [
          point.date,
          data?.instrument ?? "",
          point.value,
          point.open ?? null,
          point.high ?? null,
          point.low ?? null,
          point.volume ?? null,
          point.coverRatio ?? null,
          source.operator.en
        ])
      });
      if (canceled) return;
      push({
        tone: "success",
        title: t("CSV로 저장했습니다", "Saved as CSV"),
        description: filePath
      });
    } catch (error) {
      push({
        tone: "error",
        title: t("파일을 저장하지 못했습니다", "The file could not be saved"),
        description: errorText(error)
      });
    }
  };

  return (
    <Panel
      title={title}
      note={
        <>
          <ExternalLink href={source.url}>{pick(source.name)}</ExternalLink>,{" "}
          {pick(source.operator)}
          {series.length > 0
            ? ` · ${fmt.date(series[0].date)} ${t("~", "–")} ${fmt.date(series[series.length - 1].date)}`
            : null}
        </>
      }
      actions={
        <button
          type="button"
          className="button small"
          disabled={series.length === 0}
          onClick={() => void save()}
        >
          {t("CSV로 저장", "Save as CSV")}
        </button>
      }
    >
      {!payload ? (
        <p className="chart-placeholder">{t("불러오는 중…", "Loading…")}</p>
      ) : data?.status === "error" ? (
        <p className="chart-placeholder">
          {t("공식 가격을 불러오지 못했습니다.", "The official price could not be loaded.")}
        </p>
      ) : (
        <PriceChart
          series={series}
          currency={data?.currency ?? ""}
          label={title}
          volumeLabel={t("거래량(톤)", "Volume (tonnes)")}
          height={320}
        />
      )}
      <p className="small soft">{pick(source.note)}</p>
    </Panel>
  );
}

const RANGES: Array<{ id: QuoteRange; label: Localized }> = [
  { id: "1d", label: { ko: "1일", en: "1D" } },
  { id: "5d", label: { ko: "5일", en: "5D" } },
  { id: "1m", label: { ko: "1개월", en: "1M" } },
  { id: "3m", label: { ko: "3개월", en: "3M" } },
  { id: "6m", label: { ko: "6개월", en: "6M" } },
  { id: "1y", label: { ko: "1년", en: "1Y" } }
];

function ComparisonProduct() {
  const { t, pick, fmt } = useLanguage();
  const { quote } = useLiveData();
  const { quoteId, navigate } = useWorkspace();
  const [range, setRange] = useState<QuoteRange>("3m");
  const history = useQuoteHistory(quoteId, range);
  const product = COMPARISON_PRODUCTS[quoteId];
  const data = quote(quoteId);
  const intraday = range === "1d" || range === "5d";

  return (
    <Panel
      title={t("비교 상품", "Comparison product")}
      note={t(
        "거래소에 상장된 상품과 선물의 시세이며 공식 배출권 가격이 아닙니다.",
        "Prices of listed products and futures, not official allowance prices."
      )}
    >
      <div className="toolbar">
        <select
          aria-label={t("비교 상품 고르기", "Choose a comparison product")}
          value={quoteId}
          onChange={(event) => navigate({ quoteId: event.target.value })}
        >
          {Object.entries(COMPARISON_PRODUCTS).map(([id, { name }]) => (
            <option key={id} value={id}>
              {pick(name)}
            </option>
          ))}
        </select>
        <div className="segmented" role="group" aria-label={t("기간", "Period")}>
          {RANGES.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === range} onClick={() => setRange(id)}>
              {pick(label)}
            </button>
          ))}
        </div>
      </div>
      {/* Over longer periods the chart shows its own latest price and change. */}
      {intraday && data?.price ? (
        <p>
          <strong className="price">{fmt.price(data.price, data.currency)}</strong>{" "}
          <Change value={data.changePct} />{" "}
          <span className="small soft">
            {t("전일 대비", "vs. previous close")} · {fmt.date(data.asOf)}
          </span>
        </p>
      ) : null}
      {history.loading ? (
        <p className="chart-placeholder">{t("불러오는 중…", "Loading…")}</p>
      ) : history.error ? (
        <p className="chart-placeholder">
          {t(
            "이 기간의 시세를 불러오지 못했습니다.",
            "Prices for this period could not be loaded."
          )}
        </p>
      ) : (
        <PriceChart
          series={history.series}
          currency={data?.currency ?? ""}
          label={pick(product.name)}
          intraday={intraday}
          height={240}
        />
      )}
      <p className="small soft">
        {pick(product.note)}{" "}
        <ExternalLink href={product.url}>{t("상품 정보", "Product page")}</ExternalLink>
      </p>
    </Panel>
  );
}

/** Official price and comparison product, both set to 100 on their first common day. */
function RelativeMove() {
  const { t, pick, fmt } = useLanguage();
  const { payload, card, quote } = useLiveData();
  const { marketId, quoteId } = useWorkspace();
  const official = card(marketId);
  const product = quote(quoteId);
  const relative = indexFromCommonStart(official?.series ?? [], product?.series ?? []);
  const { short } = COMPARISON_PRODUCTS[quoteId];
  const title = t("같은 기간의 상대 흐름", "Relative move over the same period");

  if (!relative) {
    return (
      <Panel title={title}>
        <p className="chart-placeholder">
          {!payload
            ? t("불러오는 중…", "Loading…")
            : official?.status === "error" || product?.status === "error"
              ? t(
                  "가격을 불러오지 못해 비교할 수 없습니다.",
                  "A price could not be loaded, so there is nothing to compare."
                )
              : t(
                  "두 가격이 모두 있는 날이 이틀보다 적어 비교할 수 없습니다.",
                  "The two prices share fewer than two days, so there is nothing to compare."
                )}
        </p>
      </Panel>
    );
  }

  const lines = [
    { id: "official", label: `${official?.instrument}`, points: relative.first },
    { id: "product", label: short, points: relative.second }
  ];
  const [officialMove, productMove] = lines.map((line) => line.points.at(-1)!.value - 100);
  return (
    <Panel
      title={title}
      note={t(
        `${fmt.date(relative.from)} = 100, ${fmt.date(relative.to)}까지`,
        `${fmt.date(relative.from)} = 100, until ${fmt.date(relative.to)}`
      )}
    >
      <dl className="figures">
        <div>
          <dt>
            {pick(MARKET_LABELS[marketId])} {official?.instrument}
          </dt>
          <dd>
            <Change value={officialMove} />
          </dd>
        </div>
        <div>
          <dt>{short}</dt>
          <dd>
            <Change value={productMove} />
          </dd>
        </div>
        <div>
          <dt>{t("수익률 차", "Difference")}</dt>
          <dd>
            <Change value={officialMove - productMove} unit="points" />
          </dd>
        </div>
      </dl>
      <CompareChart lines={lines} label={title} height={240} />
      <p className="small soft">
        {t(
          "각각의 거래 통화 기준이며 환율 변동은 반영하지 않았습니다.",
          "Each in its own trading currency; exchange-rate moves are not taken out."
        )}
      </p>
    </Panel>
  );
}
