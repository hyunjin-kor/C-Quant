import type { ComponentDetection, ComponentState } from "../lib/catalystTriggerDetector";
import { plural } from "../lib/format";
import { useLanguage, type Language } from "../lib/language";
import type { ComponentCheck, Localized } from "../types";

const STATE_LABELS: Record<ComponentState, { text: Localized; tone?: "accent" | "warn" }> = {
  met: { text: { ko: "충족", en: "Met" }, tone: "accent" },
  "not-met": { text: { ko: "미충족", en: "Not met" } },
  "no-data": { text: { ko: "최신 자료 없음", en: "No current data" }, tone: "warn" },
  manual: { text: { ko: "직접 확인", en: "Check it yourself" } }
};

/** The value that was compared with the threshold, in words. */
function observedText(check: ComponentCheck, observed: number, { t, fmt }: Language): string {
  switch (check.kind) {
    case "surrender-window":
      return t(`기한까지 ${observed}일`, `${plural(observed, "day")} to the deadline`);
    case "auction-cover":
      return t(
        `최근 ${check.auctions}회 평균 ${fmt.number(observed)}배`,
        `average of the last ${check.auctions} auctions: ${fmt.number(observed)}`
      );
    case "fx-percentile":
      return t(
        `최근 ${check.days}거래일의 ${Math.floor(observed)}%보다 높음`,
        `higher than on ${Math.floor(observed)}% of the last ${check.days} trading days`
      );
    case "quote-move":
      return t(
        `${check.days}일 동안 ${fmt.percent(observed, 1)}`,
        `${fmt.percent(observed, 1)} in ${check.days} days`
      );
    case "price-vs-average":
      return t(
        `${check.days}일 평균의 ${fmt.number(observed)}배`,
        `${fmt.number(observed)} times the ${check.days}-day average`
      );
  }
}

/** Conditions of a scenario with their present state. */
export function ConditionList({ components }: { components: ComponentDetection[] }) {
  const language = useLanguage();
  const { pick } = language;
  return (
    <ul className="conditions">
      {components.map(({ component, state, observed }) => (
        <li key={component.condition.en}>
          <span className="badge" data-tone={STATE_LABELS[state].tone}>
            {pick(STATE_LABELS[state].text)}
          </span>
          <span>
            <strong>{pick(component.name)}</strong>: {pick(component.condition)}
            {component.check && observed !== null ? (
              <small>{observedText(component.check, observed, language)}</small>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
