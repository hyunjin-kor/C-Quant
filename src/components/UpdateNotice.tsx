import { useCallback, useEffect, useState } from "react";
import { errorText, getBridge, type UpdaterStatus } from "../lib/desktopBridge";
import { useLanguage, type Language } from "../lib/language";
import { useToast } from "../lib/toast";

/** The main process looks for updates by itself; the window only asks how far it is. */

const IDLE_MS = 5 * 60 * 1000;
const WORKING_MS = 1000;
const LATER_KEY = "cquant:updateLater";

type UpdateStep = "updaterCheck" | "updaterDownload" | "updaterInstall";

const WORKING_STATE = {
  updaterCheck: "checking",
  updaterDownload: "downloading",
  updaterInstall: "installing"
} as const;

export function useUpdater() {
  const [status, setStatus] = useState<UpdaterStatus>({ state: "idle" });
  // The installer can fail to start, so its step is watched as well.
  const working = Object.values<string>(WORKING_STATE).includes(status.state);

  const read = useCallback(() => {
    getBridge()
      ?.updaterStatus()
      .then(setStatus)
      .catch(() => {});
  }, []);
  useEffect(read, [read]);
  useEffect(() => {
    const timer = setInterval(read, working ? WORKING_MS : IDLE_MS);
    return () => clearInterval(timer);
  }, [read, working]);

  const run = useCallback(async (step: UpdateStep) => {
    setStatus((current) => ({ ...current, state: WORKING_STATE[step] }));
    let next: UpdaterStatus;
    try {
      next = await getBridge()![step]();
    } catch (error) {
      next = { state: "error", error: errorText(error) };
    }
    setStatus(next);
    return next;
  }, []);

  return { status, run };
}

export type Updater = ReturnType<typeof useUpdater>;

export function describeUpdate({ state, version, percent, error }: UpdaterStatus, { t }: Language) {
  switch (state) {
    case "idle":
      return t("아직 확인하지 않았습니다.", "Not checked yet.");
    case "disabled":
      return t(
        "이 실행본은 스스로 업데이트하지 않습니다. 새 버전은 GitHub에서 내려받으세요.",
        "This copy does not update itself. Download new versions from GitHub."
      );
    case "checking":
      return t("새 버전이 있는지 확인하고 있습니다.", "Looking for a new version.");
    case "up-to-date":
      return t("최신 버전입니다.", "This is the latest version.");
    case "available":
      return t(`새 버전(${version})이 나왔습니다.`, `Version ${version} is available.`);
    case "downloading":
      return t(
        `새 버전을 내려받고 있습니다(${percent ?? 0}%).`,
        `Downloading the new version (${percent ?? 0}%).`
      );
    case "downloaded":
      return t(
        `새 버전(${version})을 설치할 준비가 됐습니다.`,
        `Version ${version} is ready to install.`
      );
    case "installing":
      return t("C-Quant를 닫고 새 버전을 설치합니다.", "C-Quant closes and installs the update.");
    case "error":
      return `${t("업데이트를 확인하거나 설치하지 못했습니다", "Could not check for or install an update")}: ${error}`;
  }
}

/** Button for the next step once a new version was found. */
export function UpdateButton({
  status,
  onStep
}: {
  status: UpdaterStatus;
  onStep: (step: UpdateStep) => void;
}) {
  const { t } = useLanguage();
  if (status.state !== "available" && status.state !== "downloaded") return null;
  const found = status.state === "available";
  return (
    <button
      type="button"
      className="button primary small"
      onClick={() => onStep(found ? "updaterDownload" : "updaterInstall")}
    >
      {found ? t("내려받기", "Download") : t("설치하고 다시 시작", "Install and restart")}
    </button>
  );
}

export function UpdateNotice({ updater: { status, run } }: { updater: Updater }) {
  const language = useLanguage();
  const { push } = useToast();
  const [later, setLater] = useState(() => localStorage.getItem(LATER_KEY));
  const { t } = language;

  const downloading = status.state === "downloading";
  const found = status.state === "available" || status.state === "downloaded";
  // "Later" is about one version, and only until the user has downloaded it after all.
  const key = `${status.version} ${status.state}`;
  if (!downloading && (!found || later === key)) return null;

  return (
    <aside className="update-notice" aria-label={t("업데이트", "Update")}>
      <p role="status">{describeUpdate(status, language)}</p>
      <UpdateButton
        status={status}
        onStep={async (step) => {
          const next = await run(step);
          if (next.state === "error")
            push({ tone: "error", title: describeUpdate(next, language) });
        }}
      />
      {found ? (
        <button
          type="button"
          className="button quiet small"
          onClick={() => {
            localStorage.setItem(LATER_KEY, key);
            setLater(key);
          }}
        >
          {t("나중에", "Later")}
        </button>
      ) : null}
    </aside>
  );
}
