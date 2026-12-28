import { useEffect, useState, type ReactNode } from "react";
import {
  getBridge,
  type AppInfo,
  type AppLocale,
  type AppSettings,
  type ThemePreference
} from "../lib/desktopBridge";
import { useLanguage } from "../lib/language";
import { useTheme } from "../lib/theme";
import { Drawer, useDrawerMessage } from "./Drawer";
import { ExternalLink } from "./ui";
import { describeUpdate, UpdateButton, type Updater } from "./UpdateNotice";

const RELEASES_URL = "https://github.com/hyunjin-kor/C-Quant/releases";

export const versionText = ({ version, electron, platform, arch }: AppInfo) =>
  `C-Quant ${version} (Electron ${electron}, ${platform}-${arch})`;

function Choice<Value extends string>({
  label,
  options,
  value,
  onChange
}: {
  label: string;
  options: Array<{ value: Value; text: string }>;
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <div className="choice">
      <span aria-hidden="true">{label}</span>
      <div className="segmented" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
}

export function LanguageChoice() {
  const { locale, setPreferences } = useTheme();
  return (
    <Choice<AppLocale>
      // In both languages, for a reader who does not know the current one.
      label="언어 · Language"
      options={[
        { value: "ko", text: "한국어" },
        { value: "en", text: "English" }
      ]}
      value={locale}
      onChange={(value) => setPreferences({ locale: value })}
    />
  );
}

function Check({
  checked,
  onChange,
  children
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  );
}

export function SettingsDrawer({
  updater: { status, run },
  onClose
}: {
  updater: Updater;
  onClose: () => void;
}) {
  const language = useLanguage();
  const { t } = language;
  const { theme, reducedMotion, setPreferences } = useTheme();
  const { message, attempt } = useDrawerMessage();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [info, setInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    void attempt(async () => {
      const bridge = getBridge()!;
      setSettings(await bridge.getAppSettings());
      setInfo(await bridge.getAppInfo());
    });
  }, [attempt]);

  const save = (changes: Partial<AppSettings>) =>
    void attempt(async () => setSettings(await getBridge()!.saveAppSettings(changes)));
  const openFolder = (folder: "" | "logs") =>
    void attempt(() => getBridge()!.openUserDataFolder(folder));

  return (
    <Drawer title={t("설정", "Settings")} message={message} onClose={onClose}>
      <section>
        <h3>{t("화면", "Display")}</h3>
        <Choice<ThemePreference>
          label={t("테마", "Theme")}
          options={[
            { value: "light", text: t("밝게", "Light") },
            { value: "dark", text: t("어둡게", "Dark") },
            { value: "system", text: t("시스템", "System") }
          ]}
          value={theme}
          onChange={(value) => setPreferences({ theme: value })}
        />
        <LanguageChoice />
        <Check
          checked={reducedMotion}
          onChange={(checked) => setPreferences({ reducedMotion: checked })}
        >
          {t("화면 움직임 줄이기", "Reduce motion")}
        </Check>
      </section>
      {settings ? (
        <section>
          <h3>{t("실행과 알림", "Background and notifications")}</h3>
          <Check checked={settings.runInTray} onChange={(checked) => save({ runInTray: checked })}>
            {t("창을 닫아도 트레이에서 계속 실행", "Keep running in the tray when closed")}
          </Check>
          <Check
            checked={settings.notificationsEnabled}
            onChange={(checked) => save({ notificationsEnabled: checked })}
          >
            {t("알림 표시", "Show notifications")}
          </Check>
        </section>
      ) : null}
      <section>
        <h3>{t("업데이트", "Updates")}</h3>
        <p role="status">{describeUpdate(status, language)}</p>
        {status.state === "disabled" ? (
          <p>
            <ExternalLink href={RELEASES_URL}>{t("내려받기 페이지", "Download page")}</ExternalLink>
          </p>
        ) : null}
        <UpdateButton status={status} onStep={(step) => void run(step)} />
        {["idle", "checking", "up-to-date", "error"].includes(status.state) ? (
          <button type="button" className="button small" onClick={() => void run("updaterCheck")}>
            {t("지금 확인", "Check now")}
          </button>
        ) : null}
      </section>
      <section>
        <h3>{t("앱 정보", "About")}</h3>
        {info ? <p className="version">{versionText(info)}</p> : null}
        <div className="actions">
          <button type="button" className="button small" onClick={() => openFolder("")}>
            {t("데이터 폴더", "Data folder")}
          </button>
          <button type="button" className="button small" onClick={() => openFolder("logs")}>
            {t("로그 폴더", "Log folder")}
          </button>
        </div>
        <p className="small soft">
          {t(
            "사용 기록이나 오류 보고를 보내지 않습니다. 데이터 출처와, 업데이트 확인을 위해 GitHub에만 접속합니다.",
            "No usage data and no crash reports are sent. The app contacts only the data sources and, to look for updates, GitHub."
          )}
        </p>
      </section>
    </Drawer>
  );
}
