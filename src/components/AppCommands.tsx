import { useEffect } from "react";
import { describeCheck } from "../lib/alertRules";
import { isShortcut, shortcutText, useRegisterCommands, type Command } from "../lib/commandPalette";
import { getBridge, type ThemePreference } from "../lib/desktopBridge";
import { MARKET_LABELS, SURFACE_LABELS } from "../lib/labels";
import { useLanguage } from "../lib/language";
import { useLiveData } from "../lib/liveData";
import { useTheme } from "../lib/theme";
import { useToast } from "../lib/toast";
import { MARKETS, SURFACES, useWorkspace } from "../lib/workspace";
import type { Localized } from "../types";
import { saveView } from "./SavedViewsDrawer";
import { versionText } from "./SettingsDrawer";
import type { Updater } from "./UpdateNotice";

const THEMES: Array<{ id: ThemePreference; name: Localized }> = [
  { id: "light", name: { ko: "테마: 밝게", en: "Theme: light" } },
  { id: "dark", name: { ko: "테마: 어둡게", en: "Theme: dark" } },
  { id: "system", name: { ko: "테마: 시스템 설정 따르기", en: "Theme: follow the system" } }
];

/** Commands and keyboard shortcuts that work on every screen. */
export function AppCommands({ updater, onFind }: { updater: Updater; onFind: () => void }) {
  const language = useLanguage();
  const { t, locale } = language;
  const { reducedMotion, setPreferences } = useTheme();
  const { surface, marketId, quoteId, navigate, setPanel } = useWorkspace();
  const { refresh } = useLiveData();
  const { push } = useToast();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "F5" || isShortcut(event, "R")) {
        event.preventDefault();
        void refresh();
      } else if (isShortcut(event, "F")) {
        event.preventDefault();
        // The screen cannot be reached behind a modal dialog.
        if (!document.querySelector("dialog[open]")) onFind();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [refresh, onFind]);

  const command = (group: string, { ko, en }: Localized, run: Command["run"]): Command => ({
    id: en,
    group,
    title: t(ko, en),
    keywords: t(en, ko),
    run
  });

  const screens = t("화면", "Screens");
  const markets = t("시장", "Markets");
  const open = t("열기", "Open");
  const actions = t("실행", "Actions");
  const display = t("표시", "Display");
  const app = t("앱", "App");

  useRegisterCommands([
    ...SURFACES.map((id) => command(screens, SURFACE_LABELS[id], () => navigate({ surface: id }))),
    ...MARKETS.map((id) =>
      command(markets, MARKET_LABELS[id], () =>
        // The Sources screen is the same for all markets.
        navigate({ marketId: id, surface: surface === "sources" ? "overview" : surface })
      )
    ),

    command(open, { ko: "저장한 화면", en: "Saved views" }, () => setPanel("saved-views")),
    command(open, { ko: "알림", en: "Alerts" }, () => setPanel("alerts")),
    command(open, { ko: "설정", en: "Settings" }, () => setPanel("settings")),

    command(
      actions,
      {
        ko: `데이터 새로고침 (${shortcutText("R")})`,
        en: `Refresh data (${shortcutText("R")})`
      },
      refresh
    ),
    command(
      actions,
      {
        ko: `이 화면에서 찾기 (${shortcutText("F")})`,
        en: `Find on this screen (${shortcutText("F")})`
      },
      onFind
    ),
    command(actions, { ko: "현재 화면 저장", en: "Save this view" }, async () => {
      const { text } = await saveView({ surface, marketId, quoteId }, language);
      push({ tone: "success", title: text });
    }),
    command(actions, { ko: "이 화면을 PDF로 저장", en: "Save this screen as PDF" }, async () => {
      const day = new Date().toLocaleDateString("sv");
      const { canceled, filePath } = await getBridge()!.exportPdf({
        defaultName: `c-quant-${surface}-${marketId}-${day}.pdf`
      });
      if (canceled) return;
      push({
        tone: "success",
        title: t("PDF로 저장했습니다", "Saved as PDF"),
        description: filePath
      });
    }),
    command(actions, { ko: "알림 지금 점검", en: "Check alerts now" }, async () => {
      const result = await getBridge()!.alertsCheckNow();
      push({
        tone: result.failedMarkets.length > 0 ? "warning" : "success",
        title: describeCheck(result, language)
      });
    }),

    ...THEMES.map(({ id, name }) => command(display, name, () => setPreferences({ theme: id }))),
    command(display, { ko: "영어로 전환 (English)", en: "Switch to Korean (한국어)" }, () =>
      setPreferences({ locale: locale === "ko" ? "en" : "ko" })
    ),
    command(
      display,
      reducedMotion
        ? { ko: "화면 움직임 켜기", en: "Turn motion on" }
        : { ko: "화면 움직임 줄이기", en: "Reduce motion" },
      () => setPreferences({ reducedMotion: !reducedMotion })
    ),

    command(app, { ko: "업데이트 확인", en: "Check for updates" }, async () => {
      // The drawer shows the progress and the result.
      setPanel("settings");
      await updater.run("updaterCheck");
    }),
    command(app, { ko: "데이터 폴더 열기", en: "Open the data folder" }, () =>
      getBridge()!.openUserDataFolder("")
    ),
    command(app, { ko: "로그 폴더 열기", en: "Open the log folder" }, () =>
      getBridge()!.openUserDataFolder("logs")
    ),
    command(app, { ko: "버전 정보", en: "Version" }, async () =>
      push({ tone: "info", title: versionText(await getBridge()!.getAppInfo()) })
    )
  ]);

  return null;
}
