"use strict";

/**
 * Updates from the GitHub releases, through electron-updater. The app looks for a new
 * version by itself, but downloads one only when the user asks for it. The type of the
 * status is UpdaterStatus in desktopBridge.ts.
 */

const FIRST_CHECK_MS = 10 * 1000;
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

/**
 * The portable file has no installer that could replace it, and macOS only updates
 * signed apps.
 */
const canUpdateItself = ({ isPackaged, platform, env }) =>
  isPackaged &&
  platform !== "darwin" &&
  !env.PORTABLE_EXECUTABLE_FILE &&
  env.CQUANT_DISABLE_UPDATER !== "1";

/** `loadUpdater` returns the `autoUpdater` of electron-updater. */
function createUpdater({ isEnabled, loadUpdater, logger }) {
  let status = { state: isEnabled ? "idle" : "disabled" };
  let checking = null;
  let updater = null;

  if (isEnabled) {
    updater = loadUpdater();
    updater.autoDownload = false;
    updater.logger = logger;
    // electron-updater would send a random number that stays the same for this copy.
    updater.requestHeaders = { "x-user-staging-id": "none" };
    updater.on("download-progress", ({ percent }) => {
      if (status.state === "downloading") status = { ...status, percent: Math.round(percent) };
    });
    // The other steps report their errors themselves; the start of the installer does not.
    updater.on("error", (error) => {
      if (status.state === "installing") fail(error);
    });
  }

  function fail(error) {
    // The other lines are for the log, which electron-updater has already written.
    status = { state: "error", error: error.message.split("\n")[0] };
    return status;
  }

  async function lookForUpdate() {
    const before = status;
    status = { state: "checking" };
    try {
      const result = await updater.checkForUpdates();
      // Without a result this copy was not installed in a way that can be updated.
      if (!result) status = { state: "disabled" };
      else if (!result.isUpdateAvailable) status = { state: "up-to-date" };
      else status = { state: "available", version: result.updateInfo.version };
    } catch (error) {
      // A version that was found earlier is still there.
      if (before.state === "available") status = before;
      else fail(error);
    }
    return status;
  }

  async function check() {
    // A new check would forget the file that has been or is being downloaded.
    const isBusy = ["downloading", "downloaded", "installing"].includes(status.state);
    if (isBusy || status.state === "disabled") return status;
    checking ??= lookForUpdate().finally(() => {
      checking = null;
    });
    return checking;
  }

  async function download() {
    if (status.state !== "available") return status;
    const { version } = status;
    status = { state: "downloading", version, percent: 0 };
    try {
      await updater.downloadUpdate();
      status = { state: "downloaded", version };
      return status;
    } catch (error) {
      return fail(error);
    }
  }

  function install() {
    if (status.state !== "downloaded") return status;
    status = { state: "installing" };
    updater.quitAndInstall();
    return status;
  }

  return {
    status: () => status,
    check,
    download,
    install,
    start() {
      if (!isEnabled) return;
      setTimeout(() => {
        void check();
        setInterval(check, CHECK_INTERVAL_MS);
      }, FIRST_CHECK_MS);
    }
  };
}

module.exports = { canUpdateItself, createUpdater };
