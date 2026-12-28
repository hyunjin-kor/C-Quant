import { useEffect, useState } from "react";
import { shortcutText } from "../lib/commandPalette";
import { getBridge } from "../lib/desktopBridge";
import { useLanguage } from "../lib/language";
import { Dialog } from "./Drawer";
import { LanguageChoice } from "./SettingsDrawer";

/** Welcome on the first start. */
export function FirstRun() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getBridge()
      ?.getAppSettings()
      .then(({ firstRunCompletedAt }) => {
        if (!cancelled) setOpen(!firstRunCompletedAt);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!open) return null;

  const finish = () => {
    setOpen(false);
    getBridge()
      ?.saveAppSettings({ firstRunCompletedAt: new Date().toISOString() })
      .catch(() => {});
  };

  return (
    // A stray click next to the dialog must not end the introduction for good.
    <Dialog
      className="welcome"
      aria-labelledby="welcome-title"
      closedby="closerequest"
      onClose={finish}
    >
      <h1 id="welcome-title">{t("C-Quant에 오신 것을 환영합니다", "Welcome to C-Quant")}</h1>
      <LanguageChoice />
      <p>
        {t(
          "EU ETS, K-ETS, 중국 전국 ETS의 공식 가격을 출처, 기준일과 함께 보여 주고, 가격에 영향을 주는 요인을 정리한 앱입니다.",
          "C-Quant shows the official prices of the EU ETS, the K-ETS and the China national ETS with their source and date, and explains what moves them."
        )}
      </p>
      <ul>
        <li>
          {t(
            "조회용 앱입니다. 주문을 내지 않으며 투자 조언도 하지 않습니다.",
            "It is for viewing only. It places no orders and gives no investment advice."
          )}
        </li>
        <li>
          {t(
            "창을 닫아도 트레이에서 계속 실행되고, 직접 만든 규칙에 따라 알림을 보냅니다. 둘 다 설정에서 끌 수 있습니다.",
            "It keeps running in the tray when you close the window and can notify you by rules that you set. You can switch off both in the settings."
          )}
        </li>
        <li>
          {t(
            `${shortcutText("K")}를 누르면 화면과 기능을 바로 찾을 수 있습니다.`,
            `Press ${shortcutText("K")} to find any screen or command.`
          )}
        </li>
      </ul>
      <button
        type="button"
        className="button primary"
        // The dialog gives the first focus to the element with this attribute, which React
        // does not write for autoFocus.
        ref={(button) => button?.setAttribute("autofocus", "")}
        onClick={finish}
      >
        {t("시작하기", "Get started")}
      </button>
    </Dialog>
  );
}
