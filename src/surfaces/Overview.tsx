import { ConditionList } from "../components/ConditionList";
import { Icon } from "../components/Icon";
import { Sparkline } from "../components/Sparkline";
import { Change, ExternalLink, Panel, PriceState, SourceLinks } from "../components/ui";
import { marketProfiles } from "../data/markets";
import { COMPARISON_PRODUCTS } from "../data/sources";
import { nextSurrender, SURRENDER_DEADLINES } from "../data/surrenderDeadlines";
import { plural } from "../lib/format";
import { CHANGE_LABELS, DIRECTION_LABELS, MARKET_LABELS, PRICE_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { useLiveData } from "../lib/liveData";
import {
  CLEAR_MOVE_PCT,
  endsWithin,
  FRESH_DAYS,
  READ_WINDOW_DAYS,
  readMarket,
  windowEnds,
  type EvidenceCheck,
  type MarketDirection
} from "../lib/marketRead";
import { SCENARIOS_BY_ID, useChangesSinceLastRun, useDetections } from "../lib/scenarioWatch";
import { DEFAULT_QUOTE, MARKETS, useWorkspace } from "../lib/workspace";
import type { Localized, MarketId } from "../types";

export function Overview() {
  return (
    <div className="screen">
      <SinceLastRun />
      <div className="market-cards">
        {MARKETS.map((marketId) => (
          <MarketCard key={marketId} marketId={marketId} />
        ))}
      </div>
      <div className="columns">
        <RecentMove />
        <div className="stack">
          <ConditionsNow />
          <Dates />
        </div>
      </div>
      <Rules />
    </div>
  );
}

function SinceLastRun() {
  const { t, pick, fmt } = useLanguage();
  const changes = useChangesSinceLastRun();
  if (!changes) return null;

  const names = (ids: string[]) =>
    ids.flatMap((id) => {
      const scenario = SCENARIOS_BY_ID.get(id);
      return scenario ? [pick(scenario.name)] : [];
    });
  const started = names(changes.startedScenarioIds);
  const ended = names(changes.endedScenarioIds);
  return (
    <section className="notice since" aria-label={t("지난 실행 이후", "Since the last run")}>
      <strong>{t("지난 실행 이후", "Since the last run")}</strong>
      <span className="small">({fmt.dateTime(changes.since)})</span>
      {changes.prices.map(({ marketId, changePct }) => (
        <span key={marketId}>
          {pick(MARKET_LABELS[marketId])} <Change value={changePct} />
        </span>
      ))}
      {started.length > 0 ? (
        <span>
          {t("새로 충족된 조건:", "Conditions now met:")} {started.join(", ")}
        </span>
      ) : null}
      {ended.length > 0 ? (
        <span>
          {t("더는 충족되지 않는 조건:", "Conditions no longer met:")} {ended.join(", ")}
        </span>
      ) : null}
    </section>
  );
}

function MarketCard({ marketId }: { marketId: MarketId }) {
  const { t, pick, fmt } = useLanguage();
  const { payload, card } = useLiveData();
  const { marketId: selected, navigate } = useWorkspace();
  const data = card(marketId);
  const name = pick(MARKET_LABELS[marketId]);

  return (
    <article className="market-card" data-selected={marketId === selected || undefined}>
      <header>
        <h2>
          <button
            type="button"
            aria-pressed={marketId === selected}
            onClick={() => navigate({ marketId })}
          >
            {name}
          </button>
        </h2>
        {data ? <PriceState card={data} /> : null}
      </header>
      {data?.price ? (
        <>
          <p className="price">{fmt.price(data.price, data.currency)}</p>
          <p className="small">
            <Change value={data.changePct} />{" "}
            <span className="soft">{pick(CHANGE_LABELS[marketId])}</span>
          </p>
          <Sparkline
            series={data.series}
            label={t(
              `${name} ${data.instrument} 최근 가격 흐름`,
              `${name}: recent ${data.instrument} prices`
            )}
          />
          <p className="small soft">
            {data.instrument} {data.inSession ? null : `${pick(PRICE_LABELS[marketId])} · `}
            {fmt.date(data.asOf)}
          </p>
        </>
      ) : (
        <p className="soft">
          {payload
            ? t("공식 가격을 불러오지 못했습니다.", "The official price could not be loaded.")
            : t("불러오는 중…", "Loading…")}
        </p>
      )}
    </article>
  );
}

const DIRECTION_TEXT: Record<MarketDirection, Localized> = {
  up: {
    ko: `공식 가격이 4주 전보다 ${CLEAR_MOVE_PCT}% 이상 올랐습니다.`,
    en: `The official price is up ${CLEAR_MOVE_PCT}% or more on four weeks ago.`
  },
  down: {
    ko: `공식 가격이 4주 전보다 ${CLEAR_MOVE_PCT}% 이상 내렸습니다.`,
    en: `The official price is down ${CLEAR_MOVE_PCT}% or more on four weeks ago.`
  },
  flat: {
    ko: `공식 가격의 4주 변화가 ${CLEAR_MOVE_PCT}%보다 작습니다.`,
    en: `The official price has moved by less than ${CLEAR_MOVE_PCT}% in four weeks.`
  },
  mixed: {
    ko: `공식 가격과, 같은 배출권을 보유한 상장 상품이 서로 반대 방향으로 ${CLEAR_MOVE_PCT}% 이상 움직였습니다.`,
    en: `The official price and a listed product on the same allowances moved ${CLEAR_MOVE_PCT}% or more in opposite directions.`
  },
  unknown: {
    ko: "4주 전과 비교할 공식 가격이 없습니다.",
    en: "There is no official price from four weeks ago to compare with."
  }
};

const CHECK_TEXT: Record<EvidenceCheck["id"], { passed: Localized; failed: Localized }> = {
  "official-fresh": {
    passed: {
      ko: `최근 ${FRESH_DAYS}일 안에 나온 공식 가격이 있습니다.`,
      en: `There is an official price from the last ${FRESH_DAYS} days.`
    },
    failed: {
      ko: `최근 ${FRESH_DAYS}일 안에 나온 공식 가격이 없습니다.`,
      en: `There is no official price from the last ${FRESH_DAYS} days.`
    }
  },
  "official-history": {
    passed: { ko: "4주 전 공식 가격이 있습니다.", en: "The price of four weeks ago is known." },
    failed: { ko: "4주 전 공식 가격이 없습니다.", en: "The price of four weeks ago is missing." }
  },
  "benchmark-live": {
    passed: { ko: "비교 상품의 최근 가격이 있습니다.", en: "The comparison price is recent." },
    failed: { ko: "비교 상품의 최근 가격이 없습니다.", en: "There is no recent comparison price." }
  },
  "benchmark-same": {
    passed: {
      ko: "비교 상품이 이 시장의 배출권을 담고 있습니다.",
      en: "The comparison product holds this market's allowances."
    },
    failed: {
      ko: "비교 상품에 이 시장의 배출권이 없습니다.",
      en: "The comparison product holds no allowances of this market."
    }
  },
  overlap: {
    passed: {
      ko: "두 가격이 함께 있는 날이 충분합니다.",
      en: "Both prices exist on enough common days."
    },
    failed: {
      ko: "두 가격이 함께 있는 날이 부족합니다.",
      en: "Both prices exist on too few common days."
    }
  }
};

/** Without any data there is nothing to say about prices or conditions yet. */
function LoadingPanel({ title }: { title: string }) {
  const { t } = useLanguage();
  return (
    <Panel title={title}>
      <p className="soft">{t("불러오는 중…", "Loading…")}</p>
    </Panel>
  );
}

/** What the last four weeks looked like, and how good the data behind that is. */
function RecentMove() {
  const { t, pick, fmt } = useLanguage();
  const { payload, card, quote, now } = useLiveData();
  const { marketId } = useWorkspace();
  const title = t(
    `${pick(MARKET_LABELS[marketId])} 최근 4주`,
    `${pick(MARKET_LABELS[marketId])}: the last four weeks`
  );
  if (!payload) return <LoadingPanel title={title} />;

  const official = card(marketId);
  const benchmark = quote(DEFAULT_QUOTE[marketId]);
  const read = readMarket(official, benchmark, now);
  const officialEnds = windowEnds(official?.series, READ_WINDOW_DAYS);
  const benchmarkEnds = endsWithin(benchmark?.series, officialEnds);
  const passed = read.checks.filter((check) => check.passed).length;

  const rows = [
    {
      name: `${official?.instrument || pick(MARKET_LABELS[marketId])} ${t("공식 가격", "official price")}`,
      ends: officialEnds,
      currency: official?.currency ?? "",
      move: read.officialMovePct
    },
    {
      name: `${COMPARISON_PRODUCTS[DEFAULT_QUOTE[marketId]].short} ${t("비교 상품", "comparison")}`,
      ends: benchmarkEnds,
      currency: benchmark?.currency ?? "",
      move: read.benchmarkMovePct
    }
  ];

  return (
    <Panel
      title={title}
      note={t(
        "지난 가격을 요약한 것으로, 전망이나 매매 권유가 아닙니다.",
        "A summary of past prices, not a forecast or a recommendation."
      )}
    >
      <p className="read" data-direction={read.direction}>
        <strong>{pick(DIRECTION_LABELS[read.direction])}</strong>
        <span>{pick(DIRECTION_TEXT[read.direction])}</span>
      </p>
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">
                <span className="visually-hidden">{t("가격", "Price")}</span>
              </th>
              <th scope="col" className="number">
                {t("4주 전", "Four weeks ago")}
              </th>
              <th scope="col" className="number">
                {t("최근", "Latest")}
              </th>
              <th scope="col" className="number">
                {t("변화", "Change")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, ends, currency, move }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {[ends?.base, ends?.latest].map((point, index) => (
                  <td key={index} className="number">
                    {fmt.price(point?.value, currency)}
                    {point ? <small>{fmt.shortDate(point.date)}</small> : null}
                  </td>
                ))}
                <td className="number">
                  <Change value={move} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {official && officialEnds ? (
        <p className="small">
          {t(
            `같은 기준이면 ${fmt.price(officialEnds.base.value * (1 + CLEAR_MOVE_PCT / 100), official.currency)} 이상은 상승, ${fmt.price(officialEnds.base.value * (1 - CLEAR_MOVE_PCT / 100), official.currency)} 이하는 하락으로 봅니다.`,
            `On the same basis, ${fmt.price(officialEnds.base.value * (1 + CLEAR_MOVE_PCT / 100), official.currency)} or more counts as rising and ${fmt.price(officialEnds.base.value * (1 - CLEAR_MOVE_PCT / 100), official.currency)} or less as falling.`
          )}
        </p>
      ) : null}
      {benchmarkEnds ? (
        <p className="small">
          {t(
            "비교 상품은 공식 가격과 같은 날의 가격을 쓰고, 그날 가격이 없으면 그 직전 가격을 씁니다.",
            "The comparison price is from the same day as the official price, or the last one before it."
          )}{" "}
          {DEFAULT_QUOTE[marketId] === "krbn-proxy"
            ? t(
                "KRBN이 분배금을 지급하기 전의 가격은 분배금을 반영해 낮춘 값입니다.",
                "KRBN prices from before a distribution are adjusted for it."
              )
            : null}
        </p>
      ) : null}
      <h3>
        {t("자료 충족도", "Data checks")} {passed}/{read.checks.length}
      </h3>
      <ul className="checks">
        {read.checks.map((check) => (
          <li key={check.id} data-passed={check.passed}>
            <Icon name={check.passed ? "check" : "cross"} />
            {pick(CHECK_TEXT[check.id][check.passed ? "passed" : "failed"])}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Scenario conditions of the selected market that the data confirm right now. */
function ConditionsNow() {
  const { t, pick } = useLanguage();
  const { payload } = useLiveData();
  const { marketId, navigate } = useWorkspace();
  const detections = useDetections().filter(({ scenarioId }) =>
    [marketId, "shared"].includes(SCENARIOS_BY_ID.get(scenarioId)!.marketId)
  );
  const met = detections.filter((detection) => detection.metCount > 0);
  const checked = detections
    .flatMap((detection) => detection.components)
    .filter((component) => component.state !== "manual");
  const missing = checked.filter((component) => component.state === "no-data").length;
  const title = t("지금 충족된 조건", "Conditions met now");
  if (!payload) return <LoadingPanel title={title} />;

  return (
    <Panel
      title={title}
      note={t(
        `앱이 자료로 확인하는 조건은 ${checked.length}개이며, 나머지는 직접 판단해야 합니다.`,
        `The app checks ${checked.length} conditions against data; the others need your own judgement.`
      )}
      actions={
        <button
          type="button"
          className="button small"
          onClick={() => navigate({ surface: "drivers" })}
        >
          {t("모두 보기", "Show all")}
        </button>
      }
    >
      {met.length > 0 ? (
        <ul className="stack">
          {met.map((detection) => {
            const scenario = SCENARIOS_BY_ID.get(detection.scenarioId)!;
            return (
              <li key={detection.scenarioId}>
                <h3>
                  {pick(scenario.name)}{" "}
                  <span className="badge" data-tone={detection.active ? "accent" : undefined}>
                    {t(
                      `${detection.components.length}개 중 ${detection.metCount}개`,
                      `${detection.metCount} of ${detection.components.length}`
                    )}
                  </span>
                </h3>
                <ConditionList
                  components={detection.components.filter((item) => item.state === "met")}
                />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="soft">{t("충족된 조건이 없습니다.", "No condition is met.")}</p>
      )}
      {missing > 0 ? (
        <p className="soft">
          {t(
            `최신 자료가 없어 확인하지 못한 조건이 ${missing}개 있습니다.`,
            `${plural(missing, "condition")} could not be checked because there is no current data.`
          )}
        </p>
      ) : null}
    </Panel>
  );
}

/** Deadlines and notices of all three markets, the nearest first. */
function Dates() {
  const { t, pick, fmt } = useLanguage();
  const { payload, card, now } = useLiveData();
  const notice = payload?.chinaNotice.latest;
  const deadlines = MARKETS.map((marketId) => ({ marketId, ...nextSurrender(marketId, now) })).sort(
    (a, b) => a.days - b.days
  );

  return (
    <Panel title={t("일정과 공지", "Dates and notices")}>
      <ul className="dates">
        {deadlines.map(({ marketId, date, days }) => (
          <li key={marketId}>
            <span>
              <ExternalLink href={SURRENDER_DEADLINES[marketId].source.url}>
                {t(
                  `${pick(MARKET_LABELS[marketId])} 배출권 제출 기한`,
                  `${pick(MARKET_LABELS[marketId])} surrender deadline`
                )}
              </ExternalLink>
              <small>{fmt.date(date)}</small>
            </span>
            <span className="badge" data-tone={days <= 30 ? "accent" : undefined}>
              {days === 0 ? t("오늘", "Today") : t(`D-${days}`, plural(days, "day"))}
            </span>
          </li>
        ))}
        {card("eu-ets")?.inBreak ? (
          <li>
            <span>
              {t("EU 경매 휴지기", "Break in EU auctions")}
              <small>
                {t(
                  "12월 중순부터 1월 초까지 경매가 없습니다.",
                  "No auctions from mid-December to early January."
                )}
              </small>
            </span>
          </li>
        ) : null}
        {notice ? (
          <li>
            <span>
              <ExternalLink href={notice.url}>
                {t(
                  "중국 생태환경부의 최근 배출권시장 공지",
                  "China's environment ministry: latest carbon market notice"
                )}
              </ExternalLink>
              <small>
                {fmt.date(notice.date)} · <span lang="zh">{notice.title}</span>
              </small>
            </span>
          </li>
        ) : null}
      </ul>
    </Panel>
  );
}

const FACTS_AT_FIRST = 4;

function Rules() {
  const { t, pick } = useLanguage();
  const { marketId } = useWorkspace();
  const { facts } = marketProfiles[marketId];
  const list = (from: number, to?: number) => (
    <ul className="facts">
      {facts.slice(from, to).map(({ text, source }) => (
        <li key={text.en}>
          <p>{pick(text)}</p>
          <SourceLinks sources={[source]} />
        </li>
      ))}
    </ul>
  );

  return (
    <Panel
      title={t(
        `${pick(MARKET_LABELS[marketId])} 제도 현황`,
        `${pick(MARKET_LABELS[marketId])}: rules in force and pending`
      )}
    >
      {list(0, FACTS_AT_FIRST)}
      {facts.length > FACTS_AT_FIRST ? (
        <details>
          <summary>
            {t(
              `${facts.length - FACTS_AT_FIRST}개 더 보기`,
              `Show ${facts.length - FACTS_AT_FIRST} more`
            )}
          </summary>
          {list(FACTS_AT_FIRST)}
        </details>
      ) : null}
    </Panel>
  );
}
