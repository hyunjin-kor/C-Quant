import { ConditionList } from "../components/ConditionList";
import { Change, Panel, SourceLinks } from "../components/ui";
import {
  EVENT_RESULTS,
  EVENT_STUDY_CONFIG,
  getInteractionMultiplier,
  SCENARIO_RESULTS
} from "../data/catalystCalibration";
import { catalystEventLog } from "../data/catalystEventLog";
import { marketProfiles } from "../data/markets";
import { materialsResearch } from "../data/materialsResearch";
import type { ScenarioDetection } from "../lib/catalystTriggerDetector";
import { plural } from "../lib/format";
import { MARKET_LABELS, SCOPE_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { useLiveData } from "../lib/liveData";
import { lacksData, SCENARIOS_BY_ID, useDetections } from "../lib/scenarioWatch";
import { useWorkspace } from "../lib/workspace";
import type {
  CatalystCalibrationStatus,
  CatalystEvent,
  CatalystScenario,
  DriverDirection,
  DriverFamily,
  DriverImportance,
  Localized,
  MarketScope,
  MaterialResearchReadiness
} from "../types";

export function Drivers() {
  return (
    <div className="screen">
      <DriverList />
      <Scenarios />
      <Timeline />
      <Technologies />
    </div>
  );
}

const FAMILIES: Array<{ id: DriverFamily; label: Localized }> = [
  { id: "policy", label: { ko: "정책과 공급", en: "Policy and supply" } },
  { id: "power", label: { ko: "전력과 산업", en: "Power and industry" } },
  { id: "fuel", label: { ko: "연료", en: "Fuels" } },
  { id: "macro", label: { ko: "거시경제와 금융", en: "Economy and finance" } },
  { id: "weather", label: { ko: "날씨와 환경", en: "Weather and environment" } },
  { id: "execution", label: { ko: "거래와 유동성", en: "Trading and liquidity" } }
];

const IMPORTANCE_LABELS: Record<DriverImportance, { text: Localized; tone?: "accent" }> = {
  Core: { text: { ko: "핵심", en: "Core" }, tone: "accent" },
  High: { text: { ko: "주요", en: "Major" } },
  Support: { text: { ko: "보조", en: "Minor" } }
};

const DIRECTION_LABELS: Record<
  DriverDirection,
  { text: Localized; direction: "up" | "down" | "none" }
> = {
  higher: { text: { ko: "가격 상승 요인", en: "Raises the price" }, direction: "up" },
  lower: { text: { ko: "가격 하락 요인", en: "Lowers the price" }, direction: "down" },
  context: { text: { ko: "상황에 따라 다름", en: "Depends" }, direction: "none" }
};

function DriverList() {
  const { t, pick } = useLanguage();
  const { marketId } = useWorkspace();
  const { drivers } = marketProfiles[marketId];

  return (
    <Panel
      title={t(
        `${pick(MARKET_LABELS[marketId])} 가격 요인`,
        `${pick(MARKET_LABELS[marketId])}: price drivers`
      )}
      note={t(
        "오른쪽 표시는 각 요인이 오르거나 커질 때 배출권 가격이 받는 영향입니다. 항목을 열면 근거와 출처가 나옵니다.",
        "The right-hand column shows what happens to the allowance price when the driver rises. Open an entry for the evidence and its sources."
      )}
    >
      {FAMILIES.map(({ id, label }) => {
        const members = drivers.filter((driver) => driver.family === id);
        if (members.length === 0) return null;
        return (
          <section key={id} className="driver-family">
            <h3>{pick(label)}</h3>
            {members.map((driver) => {
              const importance = IMPORTANCE_LABELS[driver.importance];
              const effect = DIRECTION_LABELS[driver.direction];
              return (
                <details key={driver.id} className="entry">
                  <summary>
                    <strong>{pick(driver.name)}</strong>
                    <span className="badge" data-tone={importance.tone}>
                      {pick(importance.text)}
                    </span>
                    <span className="change" data-direction={effect.direction}>
                      {pick(effect.text)}
                    </span>
                  </summary>
                  <p>{pick(driver.note)}</p>
                  <SourceLinks sources={driver.sources} />
                </details>
              );
            })}
          </section>
        );
      })}
    </Panel>
  );
}

const EXPECTED_LABELS: Record<
  CatalystScenario["expectedDirection"],
  (typeof DIRECTION_LABELS)["higher"]
> = {
  higher: { text: { ko: "상승 쪽", en: "Points up" }, direction: "up" },
  lower: { text: { ko: "하락 쪽", en: "Points down" }, direction: "down" },
  ambiguous: { text: { ko: "방향 불분명", en: "Direction open" }, direction: "none" }
};

const STATUS_TEXT: Record<CatalystCalibrationStatus, Localized> = {
  heuristic: { ko: "가정값", en: "assumption" },
  backtest: { ko: "과거 자료로 검증", en: "measured and tested" },
  calibrated: { ko: "검증과 검토를 마침", en: "tested and reviewed" }
};

const inScope = (scope: MarketScope, marketId: MarketScope) =>
  scope === marketId || scope === "shared";

function Scenarios() {
  const { t } = useLanguage();
  const { marketId } = useWorkspace();
  const detections = useDetections().filter(({ scenarioId }) =>
    inScope(SCENARIOS_BY_ID.get(scenarioId)!.marketId, marketId)
  );
  const tested = [...SCENARIO_RESULTS.values()].filter(
    (result) => result.observations >= EVENT_STUDY_CONFIG.minObservations
  );
  const passed = tested.filter((result) => result.passes).length;

  return (
    <Panel
      title={t("함께 볼 조건", "Conditions to watch together")}
      note={t(
        "여러 요인이 겹치면 하나일 때보다 가격이 크게 움직일 수 있습니다. 앱이 자료로 확인하는 조건이 두 개 이상 충족되면 알려 줍니다.",
        "Several drivers together can move the price more than one alone. The app tells you when two or more of the conditions it can check are met."
      )}
    >
      <p className="notice">
        {passed === 0
          ? t(
              `과거 사건으로 ${tested.length}개 조합을 시험했지만, 평소보다 가격이 크게 움직였다고 통계로 확인된 조합은 없습니다. 변동 폭은 모두 가정값이며, 확인되지 않았다는 것이 효과가 없다는 뜻은 아닙니다.`,
              `We tested ${tested.length} combinations against past events. For none of them do the statistics show a larger move than usual, so every size given here is an assumption. That does not prove that there is no effect.`
            )
          : t(
              `과거 사건으로 ${tested.length}개 조합을 시험해 ${passed}개에서 평소보다 큰 움직임을 확인했습니다. 나머지의 변동 폭은 가정값입니다.`,
              `We tested ${tested.length} combinations against past events; ${passed} showed larger moves than usual. The sizes of the others are assumptions.`
            )}
      </p>
      <div>
        {detections.map((detection) => (
          <ScenarioEntry
            key={detection.scenarioId}
            scenario={SCENARIOS_BY_ID.get(detection.scenarioId)!}
            detection={detection}
          />
        ))}
      </div>
      {detections.length === 0 ? (
        <p className="soft">
          {t(
            "시세를 받으면 조건을 확인합니다.",
            "Conditions are checked once prices have arrived."
          )}
        </p>
      ) : null}
    </Panel>
  );
}

function ScenarioEntry({
  scenario,
  detection
}: {
  scenario: CatalystScenario;
  detection: ScenarioDetection;
}) {
  const { t, pick, fmt } = useLanguage();
  const { multiplier, status, evidence } = getInteractionMultiplier(scenario);
  const isShared = scenario.marketId === "shared";
  const events = catalystEventLog.filter((event) => event.scenarioId === scenario.id);
  const expected = EXPECTED_LABELS[scenario.expectedDirection];
  const checkable = detection.components.filter((item) => item.state !== "manual").length;

  return (
    <details className="entry">
      <summary>
        <strong>{pick(scenario.name)}</strong>
        <span className="badge" data-tone={detection.active ? "accent" : undefined}>
          {checkable === 0
            ? t("직접 확인", "Check it yourself")
            : detection.metCount === 0 && lacksData(detection)
              ? t("최신 자료 없음", "No current data")
              : t(
                  `${detection.components.length}개 중 ${detection.metCount}개 충족`,
                  `${detection.metCount} of ${detection.components.length} met`
                )}
        </span>
        <span className="change" data-direction={expected.direction}>
          {pick(expected.text)}
        </span>
      </summary>
      <p className="small soft">
        {t("시기", "When")}: {pick(scenario.window)}
      </p>
      <ConditionList components={detection.components} />
      <h4>{t("왜 중요한가", "Why it matters")}</h4>
      <p>{pick(scenario.mechanism)}</p>
      <h4>{t("지난 사례", "What happened before")}</h4>
      <p>{pick(scenario.history)}</p>
      <h4>{t("예상 변동 폭", "Size of the move")}</h4>
      <p>
        {t(
          `보통 두 달 변동의 ${fmt.number(multiplier)}배`,
          `${fmt.number(multiplier)} times an ordinary two-month move`
        )}{" "}
        <span className="badge" data-tone={status === "heuristic" ? undefined : "good"}>
          {pick(STATUS_TEXT[status])}
        </span>
      </p>
      <p className="small">
        {evidence && evidence.observations >= EVENT_STUDY_CONFIG.minObservations
          ? t(
              `과거 ${evidence.observations}개 구간의 평균은 ${fmt.number(evidence.size)}배였습니다${isShared ? "(EU ETS 가격 기준)" : ""}. 무작위로 고른 달들이 변동 크기 순위에서 이만큼 앞설 확률은 ${fmt.number(evidence.placeboP * 100, 0)}%입니다.`,
              `The average of ${evidence.observations} past periods was ${fmt.number(evidence.size)} times${isShared ? ", measured on the EU ETS price" : ""}. The chance that randomly chosen months rank at least as high by size is ${fmt.number(evidence.placeboP * 100, 0)}%.`
            )
          : t(
              "시험할 만큼 과거 사건이 많지 않습니다.",
              "There are too few past events for a test."
            )}
      </p>
      {events.length > 0 ? (
        <details>
          <summary>
            {t(`기록한 사건 ${events.length}건`, plural(events.length, "recorded event"))}
          </summary>
          <EventList events={events} />
        </details>
      ) : null}
      <SourceLinks sources={scenario.references} />
    </details>
  );
}

/** Dated events, the newest first, with the price move of those months. */
function EventList({ events }: { events: CatalystEvent[] }) {
  const { t, pick, fmt } = useLanguage();
  return (
    <ul className="events">
      {[...events]
        .sort((a, b) => b.observedAt.localeCompare(a.observedAt))
        .map((event) => {
          const result = EVENT_RESULTS.get(event.id);
          const from = result && fmt.month(`${result.month}-01`);
          // The study counts a larger move only up to this limit.
          const atLimit = result && Math.abs(result.abnormalMove) >= EVENT_STUDY_CONFIG.maxAbsMove;
          const market = pick(
            MARKET_LABELS[event.marketId === "shared" ? "eu-ets" : event.marketId]
          );
          return (
            <li key={event.id}>
              <time dateTime={event.observedAt}>{fmt.date(event.observedAt)}</time>
              <div>
                <strong>{pick(event.label)}</strong>
                <p>{pick(event.brief)}</p>
                {result ? (
                  <p className="small">
                    {t(
                      `${from}부터 두 달 동안의 ${market} 가격, 직전 추세 대비`,
                      `${market} price over the two months from ${from}, against the earlier trend`
                    )}
                    : <Change value={result.abnormalMove * 100} />
                    {atLimit ? t(" 이상", " or more") : null}{" "}
                    <span className="soft">
                      (
                      {t(
                        `보통 두 달 변동의 ${fmt.number(result.size, 1)}배${atLimit ? " 이상" : ""}`,
                        `${atLimit ? "at least " : ""}${fmt.number(result.size, 1)} times an ordinary two-month move`
                      )}
                      )
                    </span>
                  </p>
                ) : null}
                <SourceLinks sources={event.references} />
              </div>
            </li>
          );
        })}
    </ul>
  );
}

function Timeline() {
  const { t } = useLanguage();
  const { now } = useLiveData();
  const { marketId } = useWorkspace();
  const today = now.toISOString().slice(0, 10);
  const events = catalystEventLog.filter(
    (event) => inScope(event.marketId, marketId) && event.observedAt <= today
  );
  return (
    <Panel
      title={t("제도와 시장 사건", "Policy and market events")}
      note={t(
        "가격 반응이 아니라 날짜와 출처를 기준으로 골랐습니다. 가격 변화에는 같은 시기의 다른 소식도 섞여 있습니다.",
        "Chosen by date and source, not by the price reaction. The moves also contain other news of the same months."
      )}
    >
      <details>
        <summary>{t(`${events.length}건 보기`, `Show ${events.length} events`)}</summary>
        <EventList events={events} />
      </details>
    </Panel>
  );
}

const READINESS_LABELS: Record<MaterialResearchReadiness, Localized> = {
  lab: { ko: "연구 단계", en: "Laboratory" },
  pilot: { ko: "실증 단계", en: "Pilot" },
  "early-deploy": { ko: "초기 보급", en: "Early deployment" },
  scale: { ko: "대규모 보급", en: "At scale" }
};

function Technologies() {
  const { t, pick } = useLanguage();
  const { marketId } = useWorkspace();
  const entries = materialsResearch.filter(
    (entry) => entry.markets.includes(marketId) || entry.markets.includes("shared")
  );
  return (
    <Panel
      title={t("감축 기술", "Abatement technologies")}
      note={t(
        "여러 해에 걸쳐 배출권 수요를 바꿀 수 있는 기술입니다. 가격 판단에는 쓰지 않는 참고 자료입니다.",
        "Technologies that can change the demand for allowances over many years. Background only; no reading in this app uses them."
      )}
    >
      <div>
        {entries.map((entry) => (
          <details key={entry.id} className="entry">
            <summary>
              <strong>{pick(entry.name)}</strong>
              <span className="badge">{pick(READINESS_LABELS[entry.readiness])}</span>
              <span className="small soft">
                {entry.markets.map((scope) => pick(SCOPE_LABELS[scope])).join(", ")}
              </span>
            </summary>
            <dl className="details-list">
              <dt>{t("감축 잠재량", "Potential")}</dt>
              <dd>{pick(entry.abatementPotential)}</dd>
              <dt>{t("비용", "Cost")}</dt>
              <dd>{pick(entry.costPerTon)}</dd>
              <dt>{t("배출권 시장과의 관계", "Relevance for allowances")}</dt>
              <dd>{pick(entry.marketRelevance)}</dd>
              <dt>{t("한계", "Limits")}</dt>
              <dd>{pick(entry.scopeNote)}</dd>
            </dl>
            <SourceLinks sources={entry.references} />
          </details>
        ))}
      </div>
    </Panel>
  );
}
