import { useEffect, useRef } from "react";
import appIcon from "../assets/app-icon.png";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Icon } from "./components/Icon";
import { Overlays } from "./components/Overlays";
import { shortcutText, useCommandPalette } from "./lib/commandPalette";
import { getBridge } from "./lib/desktopBridge";
import { MARKET_LABELS, SURFACE_LABELS } from "./lib/labels";
import { useLanguage } from "./lib/language";
import { useLiveData } from "./lib/liveData";
import { useScenarioWatch } from "./lib/scenarioWatch";
import { useTheme } from "./lib/theme";
import { MARKETS, SURFACES, useWorkspace, type SurfaceId } from "./lib/workspace";
import { Drivers } from "./surfaces/Drivers";
import { Overview } from "./surfaces/Overview";
import { Prices } from "./surfaces/Prices";
import { Sources } from "./surfaces/Sources";

const SCREENS: Record<SurfaceId, () => React.JSX.Element> = {
  overview: Overview,
  prices: Prices,
  drivers: Drivers,
  sources: Sources
};

export default function App() {
  const { t } = useLanguage();
  const { surface, marketId } = useWorkspace();
  const main = useRef<HTMLElement>(null);
  const Screen = SCREENS[surface];
  useScenarioWatch();

  useEffect(() => {
    getBridge()?.notifyRendererReady();
  }, []);
  useEffect(() => {
    main.current?.scrollTo({ top: 0 });
  }, [surface]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#workspace-main">
        {t("본문으로 건너뛰기", "Skip to content")}
      </a>
      <Rail />
      <div className="workspace">
        <Header />
        <main id="workspace-main" ref={main} tabIndex={-1}>
          <ErrorBoundary resetKey={`${surface}:${marketId}`}>
            <Screen />
          </ErrorBoundary>
        </main>
      </div>
      <Overlays />
    </div>
  );
}

function Rail() {
  const { t, pick, locale } = useLanguage();
  const { setPreferences } = useTheme();
  const { surface, navigate, setPanel } = useWorkspace();
  const { open } = useCommandPalette();
  const tools = [
    { icon: "search", label: t("기능 검색", "Commands"), keys: shortcutText("K"), run: open },
    { icon: "alerts", label: t("알림", "Alerts"), run: () => setPanel("alerts") },
    { icon: "saved", label: t("저장한 화면", "Saved views"), run: () => setPanel("saved-views") },
    { icon: "settings", label: t("설정", "Settings"), run: () => setPanel("settings") }
  ] as const;

  return (
    <div className="rail">
      <div className="brand">
        <img src={appIcon} alt="" width="36" height="36" />
        <div>
          <strong>C-Quant</strong>
          <span>{t("탄소배출권 시장 모니터링", "Carbon market monitor")}</span>
        </div>
      </div>
      <nav aria-label={t("화면", "Screens")}>
        {SURFACES.map((id) => (
          <button
            key={id}
            type="button"
            data-surface={id}
            aria-current={id === surface ? "page" : undefined}
            onClick={() => navigate({ surface: id })}
          >
            <Icon name={id} />
            <span>{pick(SURFACE_LABELS[id])}</span>
          </button>
        ))}
      </nav>
      <div className="tools">
        {tools.map(({ icon, label, run, ...rest }) => (
          <button key={icon} type="button" onClick={run} title={label}>
            <Icon name={icon} />
            <span>{label}</span>
            {"keys" in rest ? <kbd>{rest.keys}</kbd> : null}
          </button>
        ))}
      </div>
      <div className="rail-foot">
        <div className="segmented" role="group" aria-label={t("언어", "Language")}>
          <button
            type="button"
            lang="ko"
            aria-pressed={locale === "ko"}
            onClick={() => setPreferences({ locale: "ko" })}
          >
            한국어
          </button>
          <button
            type="button"
            lang="en"
            aria-pressed={locale === "en"}
            onClick={() => setPreferences({ locale: "en" })}
          >
            English
          </button>
        </div>
        <p>
          {t(
            "조회·분석용 앱이며 주문이나 거래를 중개하지 않습니다.",
            "For information only. The app takes no orders and brokers no trades."
          )}
        </p>
      </div>
    </div>
  );
}

function Header() {
  const { t, pick, fmt } = useLanguage();
  const { surface, marketId, navigate } = useWorkspace();
  const { payload, loading, error, refresh } = useLiveData();
  return (
    <header className="topbar">
      <h1>{pick(SURFACE_LABELS[surface])}</h1>
      {surface === "sources" ? null : (
        <div className="segmented" role="group" aria-label={t("시장", "Market")}>
          {MARKETS.map((id) => (
            <button
              key={id}
              type="button"
              data-market={id}
              aria-pressed={id === marketId}
              onClick={() => navigate({ marketId: id })}
            >
              {pick(MARKET_LABELS[id])}
            </button>
          ))}
        </div>
      )}
      <div className="updated">
        <span role="status">
          {loading
            ? t("불러오는 중…", "Loading…")
            : payload
              ? t(
                  `${fmt.dateTime(payload.fetchedAt)} 확인`,
                  `Checked ${fmt.dateTime(payload.fetchedAt)}`
                )
              : null}
        </span>
        <button
          type="button"
          className="button"
          // A disabled button would lose the keyboard focus; a second press does no harm.
          aria-disabled={loading}
          aria-busy={loading}
          onClick={() => void refresh()}
        >
          <Icon name="refresh" />
          {t("새로고침", "Refresh")}
        </button>
      </div>
      {error ? (
        <p className="notice" data-tone="bad" role="alert">
          {payload
            ? t(
                "자료를 새로 받지 못해 마지막으로 받은 값을 보여 줍니다.",
                "The data could not be refreshed; the last values received are shown."
              )
            : t("자료를 받지 못했습니다.", "The data could not be loaded.")}{" "}
          <span className="small">{error}</span>
        </p>
      ) : null}
    </header>
  );
}
