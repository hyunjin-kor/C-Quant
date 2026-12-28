import { useEffect, useState, type FormEvent } from "react";
import { describeCheck, describePeriod, describeRule } from "../lib/alertRules";
import { getBridge, type AlertRule, type NewAlertRule } from "../lib/desktopBridge";
import { MARKET_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { MARKETS, useWorkspace } from "../lib/workspace";
import type { MarketId } from "../types";
import { Drawer, useDrawerMessage } from "./Drawer";
import { Icon } from "./Icon";

export function AlertsDrawer({ onClose }: { onClose: () => void }) {
  const language = useLanguage();
  const { t, fmt } = language;
  const { setPanel } = useWorkspace();
  const { message, attempt } = useDrawerMessage();
  const [rules, setRules] = useState<AlertRule[] | null>(null);
  const [notifies, setNotifies] = useState(true);

  useEffect(() => {
    void attempt(async () => {
      const bridge = getBridge()!;
      setRules(await bridge.alertsLoad());
      setNotifies((await bridge.getAppSettings()).notificationsEnabled);
    });
  }, [attempt]);

  const add = (rule: NewAlertRule) =>
    attempt(async () => {
      const text = describeRule(rule, language);
      if (rules?.some((existing) => describeRule(existing, language) === text)) {
        return t("이미 있는 규칙입니다.", "This rule exists already.");
      }
      setRules(await getBridge()!.alertsAdd(rule));
      return t("규칙을 추가했습니다.", "Rule added.");
    });

  const remove = (id: string) =>
    attempt(async () => {
      setRules(await getBridge()!.alertsRemove(id));
      return t("규칙을 삭제했습니다.", "Rule deleted.");
    });

  const setEnabled = (id: string, enabled: boolean) =>
    attempt(async () => setRules(await getBridge()!.alertsSetEnabled(id, enabled)));

  const checkNow = () =>
    attempt(async () => {
      const bridge = getBridge()!;
      const result = await bridge.alertsCheckNow();
      setRules(await bridge.alertsLoad());
      return describeCheck(result, language);
    });

  return (
    <Drawer title={t("알림", "Alerts")} message={message} onClose={onClose}>
      {notifies ? null : (
        <p className="notice" data-tone="warn">
          {t(
            "알림 표시가 꺼져 있어 조건에 맞아도 알리지 않습니다.",
            "Notifications are switched off, so no alert will be shown."
          )}{" "}
          <button type="button" className="link" onClick={() => setPanel("settings")}>
            {t("설정 열기", "Open settings")}
          </button>
        </p>
      )}
      <section>
        <h3>{t("이럴 때 알립니다", "Notify me when")}</h3>
        {rules?.length === 0 ? (
          <p className="soft">{t("아직 규칙이 없습니다.", "There are no rules yet.")}</p>
        ) : null}
        <ul className="rows">
          {rules?.map((rule) => (
            <li key={rule.id}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={rule.enabled}
                  onChange={(event) => void setEnabled(rule.id, event.target.checked)}
                />
                <span>
                  {describeRule(rule, language)}
                  <small>
                    {rule.lastFiredAt
                      ? `${t("마지막 알림", "Last alert")}: ${fmt.dateTime(rule.lastFiredAt)}`
                      : t("아직 알린 적 없음", "No alert so far")}
                  </small>
                </span>
              </label>
              <button
                type="button"
                className="button quiet small"
                aria-label={`${t("삭제", "Delete")}: ${describeRule(rule, language)}`}
                onClick={() => void remove(rule.id)}
              >
                <Icon name="cross" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="button" onClick={() => void checkNow()}>
          {t("지금 점검", "Check now")}
        </button>
      </section>
      <NewRuleForm onAdd={add} />
      <p className="small soft">
        {t(
          "규칙은 공식 가격만 봅니다. C-Quant가 실행 중이면 창을 닫아 트레이에 있을 때도 5분마다 점검합니다.",
          "Rules look at official prices only. They are checked every five minutes while C-Quant is running, also in the tray."
        )}
      </p>
    </Drawer>
  );
}

const WEEKDAYS = [3, 5, 10];
const PERCENT = [3, 5, 10];
const SESSIONS = [1, 5, 20];

function NewRuleForm({ onAdd }: { onAdd: (rule: NewAlertRule) => void }) {
  const language = useLanguage();
  const { t, pick } = language;
  const [marketId, setMarketId] = useState<MarketId>(useWorkspace().marketId);
  const [kind, setKind] = useState<AlertRule["kind"]>("freshness");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const chosen = new FormData(event.currentTarget);
    const common = { id: crypto.randomUUID(), marketId };
    onAdd(
      kind === "freshness"
        ? { ...common, kind, maxWeekdays: Number(chosen.get("weekdays")) }
        : {
            ...common,
            kind,
            thresholdPct: Number(chosen.get("percent")),
            sessions: Number(chosen.get("sessions"))
          }
    );
  };

  return (
    <form className="rule-form" onSubmit={submit}>
      <h3>{t("규칙 추가", "Add a rule")}</h3>
      <label className="field">
        <span>{t("시장", "Market")}</span>
        <select value={marketId} onChange={(event) => setMarketId(event.target.value as MarketId)}>
          {MARKETS.map((id) => (
            <option key={id} value={id}>
              {pick(MARKET_LABELS[id])}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>{t("조건", "Condition")}</span>
        <select value={kind} onChange={(event) => setKind(event.target.value as AlertRule["kind"])}>
          <option value="freshness">{t("새 가격이 없을 때", "No new price")}</option>
          <option value="price-move">{t("가격이 움직일 때", "Price move")}</option>
        </select>
      </label>
      {kind === "freshness" ? (
        <label className="field">
          <span>{t("기간", "Period")}</span>
          {/* The Chinese exchange closes for more than a week twice a year. */}
          <select key={marketId} name="weekdays" defaultValue={marketId === "cn-ets" ? 10 : 5}>
            {WEEKDAYS.map((days) => (
              <option key={days} value={days}>
                {t(`평일 ${days}일 넘게`, `over ${days} weekdays`)}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <label className="field">
            <span>{t("변화", "Move")}</span>
            <select name="percent" defaultValue={5}>
              {PERCENT.map((percent) => (
                <option key={percent} value={percent}>
                  {t(`${percent}% 이상`, `${percent}% or more`)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t("기간", "Period")}</span>
            <select name="sessions" defaultValue={5}>
              {SESSIONS.map((sessions) => (
                <option key={sessions} value={sessions}>
                  {describePeriod(marketId, sessions, language)}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <button type="submit" className="button">
        {t("추가", "Add")}
      </button>
    </form>
  );
}
