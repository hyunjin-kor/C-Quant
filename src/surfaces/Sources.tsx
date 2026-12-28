import { useEffect, useState } from "react";
import { ExternalLink, Panel } from "../components/ui";
import {
  COMPARISON_FEED,
  COMPARISON_PRODUCTS,
  FX_SOURCE,
  METHOD_LABELS,
  MINISTRY_NOTICES,
  OFFICIAL_PRICE_SOURCES,
  REFERENCE_PAGES,
  type SourceInfo
} from "../data/sources";
import { getBridge, type InstitutionalFeedStatus } from "../lib/desktopBridge";
import { MARKET_LABELS, SCOPE_LABELS, STATUS_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { useLiveData } from "../lib/liveData";
import { MARKETS } from "../lib/workspace";
import type { ComparisonQuote, Localized, SourceStatus } from "../types";

export function Sources() {
  return (
    <div className="screen">
      <ConnectedSources />
      <ComparisonProducts />
      <InstitutionalFeeds />
      <ReferencePages />
      <Terms />
    </div>
  );
}

type SourceState = { status: SourceStatus; error?: string };

/** The state of a source and, after a failure, the reason in the words of the main process. */
function Status({ state }: { state: SourceState | null | undefined }) {
  const { t, pick } = useLanguage();
  if (!state) return <span className="badge">{t("불러오는 중", "Loading")}</span>;
  return (
    <>
      <span className="badge" data-tone={STATUS_LABELS[state.status].tone}>
        {pick(STATUS_LABELS[state.status].text)}
      </span>
      {state.error ? <small lang="en">{state.error}</small> : null}
    </>
  );
}

/** One entry for the feed of all products. The table below has the state of each product. */
function summarize(products: ComparisonQuote[]): SourceState {
  if (products.some(({ status }) => status === "connected")) return { status: "connected" };
  const hasPrices = products.some(({ price }) => price !== null);
  return { status: hasPrices ? "stale" : "error", error: products[0]?.error };
}

function ConnectedSources() {
  const { t, pick, fmt } = useLanguage();
  const { payload, card } = useLiveData();
  const products = payload?.liveQuotes;

  const rows: Array<{
    id: string;
    use: string;
    source: SourceInfo;
    method: Localized;
    state: SourceState | null | undefined;
    asOf: string;
  }> = [
    ...MARKETS.map((marketId) => {
      const data = card(marketId);
      return {
        id: marketId,
        use: t(
          `${pick(MARKET_LABELS[marketId])} 공식 가격`,
          `${pick(MARKET_LABELS[marketId])} official price`
        ),
        source: OFFICIAL_PRICE_SOURCES[marketId],
        method: data ? METHOD_LABELS[data.method] : { ko: "–", en: "–" },
        state: data,
        asOf: data?.asOf ?? ""
      };
    }),
    {
      id: "comparison",
      use: t("비교 상품 시세", "Comparison prices"),
      source: COMPARISON_FEED,
      method: { ko: "비공식 웹 차트", en: "Unofficial chart feed" },
      state: products && summarize(products),
      asOf:
        products
          ?.map((quote) => quote.asOf)
          .sort()
          .at(-1) ?? ""
    },
    {
      id: "ecb",
      use: t("환율", "Exchange rates"),
      source: FX_SOURCE,
      method: METHOD_LABELS["official-api"],
      state: payload?.fx,
      asOf: payload?.fx.rates?.eurUsd.at(-1)?.date ?? ""
    },
    {
      id: "ministry",
      use: t("중국 정책 공지", "Policy notices in China"),
      source: MINISTRY_NOTICES,
      method: METHOD_LABELS["official-web-flow"],
      state: payload?.chinaNotice,
      asOf: payload?.chinaNotice.latest?.date ?? ""
    }
  ];

  return (
    <Panel
      title={t("앱이 읽는 자료", "What the app reads")}
      note={t(
        "5분마다, 그리고 창으로 돌아올 때 확인합니다. 다만 출처에 부담을 주지 않도록, 받은 자료는 출처에 따라 1분에서 6시간이 지난 뒤에 다시 요청합니다. 연결이 끊기면 마지막으로 받은 값을 그 날짜와 함께 보여 주며, 값을 추정해 채우지 않습니다.",
        "Checked every five minutes and when you return to the window. To spare the sources, data that has arrived is requested again only after one minute to six hours, depending on the source. When a source fails, the last value it gave stays with its own date; nothing is estimated."
      )}
    >
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("용도", "Used for")}</th>
              <th scope="col">{t("출처", "Source")}</th>
              <th scope="col">{t("가져오는 방법", "Access")}</th>
              <th scope="col">{t("상태", "Status")}</th>
              <th scope="col" className="number">
                {t("기준일", "Latest date")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, use, source, method, state, asOf }) => (
              <tr key={id}>
                <th scope="row">{use}</th>
                <td>
                  <ExternalLink href={source.url}>{pick(source.name)}</ExternalLink>
                  <span className="soft"> · {pick(source.operator)}</span>
                  <small>{pick(source.note)}</small>
                </td>
                <td>{pick(method)}</td>
                <td>
                  <Status state={state} />
                </td>
                <td className="number">{fmt.date(asOf)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function ComparisonProducts() {
  const { t, pick, fmt } = useLanguage();
  const { quote } = useLiveData();
  return (
    <Panel
      title={t("비교 상품", "Comparison products")}
      note={t(
        "공식 가격이 아니며, 시장 흐름을 견주어 보는 데만 씁니다.",
        "Not official prices; shown only to put the market into context."
      )}
    >
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("상품", "Product")}</th>
              <th scope="col">{t("내용", "What it is")}</th>
              <th scope="col">{t("상태", "Status")}</th>
              <th scope="col" className="number">
                {t("기준일", "Latest date")}
              </th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(COMPARISON_PRODUCTS).map(([id, product]) => (
              <tr key={id}>
                <th scope="row">
                  <ExternalLink href={product.url}>{pick(product.name)}</ExternalLink>
                </th>
                <td>
                  {pick(product.note)}
                  <small>{pick(product.operator)}</small>
                </td>
                <td>
                  <Status state={quote(id)} />
                </td>
                <td className="number">{fmt.date(quote(id)?.asOf ?? "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function InstitutionalFeeds() {
  const { t } = useLanguage();
  const [feeds, setFeeds] = useState<InstitutionalFeedStatus[]>([]);
  useEffect(() => {
    getBridge()
      ?.institutionalFeedsStatus()
      .then(setFeeds)
      .catch(() => {});
  }, []);
  if (feeds.length === 0) return null;

  return (
    <Panel
      title={t("유료 데이터", "Licensed data")}
      note={t(
        "이 앱에는 유료 데이터 연결이 들어 있지 않습니다. 아래는 계약한 기관이 직접 연결할 때 필요한 설정이며, 앱은 이들 가격을 추정하지 않습니다.",
        "This app contains no connection to licensed data. The list shows what a licensed user would have to set up; the app never estimates these prices."
      )}
    >
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">{t("제공 기관", "Provider")}</th>
              <th scope="col">{t("상태", "Status")}</th>
              <th scope="col">{t("환경 변수", "Environment variables")}</th>
            </tr>
          </thead>
          <tbody>
            {feeds.map(({ id, provider, status, variables, docUrl }) => (
              <tr key={id}>
                <th scope="row">
                  <ExternalLink href={docUrl}>{provider}</ExternalLink>
                </th>
                <td>
                  {status === "not-configured"
                    ? t("설정하지 않음", "Not configured")
                    : t("설정은 있으나 연결 기능 없음", "Configured, but no connection exists")}
                </td>
                <td>
                  <code>{variables.join(", ")}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function ReferencePages() {
  const { t, pick } = useLanguage();
  return (
    <Panel
      title={t("직접 열어 볼 공식 페이지", "Official pages to open yourself")}
      note={t("앱이 자동으로 읽지는 않습니다.", "The app does not read them.")}
    >
      <ul className="pages">
        {REFERENCE_PAGES.map(({ marketId, label, url, about }) => (
          <li key={url}>
            <span className="badge">{pick(SCOPE_LABELS[marketId])}</span>
            <span>
              <ExternalLink href={url}>{label}</ExternalLink>
              <small>{pick(about)}</small>
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Terms() {
  const { t } = useLanguage();
  return (
    <Panel title={t("이용 조건", "Terms of use")}>
      <p>
        {t(
          "가격 자료의 권리는 각 거래소와 제공 기관에 있습니다. 이 앱은 내 컴퓨터에서 보려고 조회할 뿐이며 다시 배포할 권리를 주지 않습니다. 유럽에너지거래소, 한국거래소, 상하이환경에너지거래소는 모두 동의 없이 가격 자료를 공개하거나 배포하지 못하게 합니다. 저장한 파일을 공개하거나 업무에 쓰기 전에 각 기관의 이용 조건을 확인하세요.",
          "The exchanges and providers own their price data. The app reads them for viewing on your own computer and gives you no right to redistribute them. EEX, KRX and the Shanghai Environment and Energy Exchange all require their consent before their prices are published or passed on. Check the terms of each provider before you publish a saved file or use it at work."
        )}
      </p>
      <p>
        {t(
          "C-Quant는 정보를 조회하고 정리하는 도구입니다. 주문을 받거나 거래를 중개하지 않으며, 개인에게 맞춘 투자 조언을 하지 않습니다.",
          "C-Quant is a tool for viewing and organising information. It takes no orders, brokers no trades and gives no personal investment advice."
        )}
      </p>
    </Panel>
  );
}
