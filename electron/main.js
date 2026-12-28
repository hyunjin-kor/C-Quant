"use strict";

/** Starts the app and connects its parts with the functions that the window can call. */

const fs = require("node:fs");
const path = require("node:path");
const {
  app,
  crashReporter,
  dialog,
  ipcMain,
  nativeTheme,
  Notification,
  session,
  shell
} = require("electron");

// Keys for development. It comes first because some modules read them when they are loaded.
const envFile = path.join(__dirname, "..", ".env");
if (!app.isPackaged && fs.existsSync(envFile)) process.loadEnvFile(envFile);

const { createAlerts } = require("./alerts");
const { createAppSettings } = require("./appSettings");
const { canUpdateItself, createUpdater } = require("./autoUpdate");
const { createExporters } = require("./exporters");
const { setIdentity } = require("./identity");
const { institutionalFeedsStatus } = require("./institutionalFeeds");
const { getConnectedSources, getLiveQuoteHistory } = require("./liveSources");
const { createLogger } = require("./logger");
const { setApplicationMenu } = require("./menu");
const { createSavedViews } = require("./savedViews");
const { contentSecurityPolicy, isAppUrl } = require("./security");
const { createTray } = require("./tray");
const { createAppWindow } = require("./window");

setIdentity(app);
const userData = app.getPath("userData");
const logFolder = path.join(userData, "logs");
const iconPath = path.join(
  __dirname,
  "../assets",
  process.platform === "win32" ? "app-icon.ico" : "app-icon.png"
);
/** The page of the app: the built one, or the dev server unless CQUANT_LOAD_DIST=1. */
const page = {
  isDev: !app.isPackaged && process.env.CQUANT_LOAD_DIST !== "1",
  entryPath: path.join(__dirname, "../dist/index.html")
};

const logger = createLogger({
  folder: logFolder,
  isVerbose: !app.isPackaged || process.env.CQUANT_DEBUG === "1"
});
process.on("uncaughtException", (error) => logger.error("Uncaught error:", error));
process.on("unhandledRejection", (reason) => logger.error("Unhandled rejection:", reason));
// The dumps stay in the profile folder.
crashReporter.start({ uploadToServer: false });

const settings = createAppSettings({ filePath: path.join(userData, "settings.json"), logger });

/** The Korean or the English text, whichever fits the language of the app. */
function t(ko, en) {
  const locale = settings.current.locale || app.getLocale().slice(0, 2);
  return locale === "ko" ? ko : en;
}

let isQuitting = false;
let lastProblems = "";
/** Without a reference a notification would lose its click handler. */
const notifications = [];

const appWindow = createAppWindow({
  page,
  preloadPath: path.join(__dirname, "preload.js"),
  iconPath,
  statePath: path.join(userData, "window-state.json"),
  shouldHide: () => !isQuitting && tray.isShown(),
  onHide: explainTray,
  logger,
  t
});
const tray = createTray({ iconPath, t, onOpen: appWindow.show, onQuit: () => app.quit() });
const savedViews = createSavedViews({
  filePath: path.join(userData, "watchlist.json"),
  logger,
  t
});
const alerts = createAlerts({
  filePath: path.join(userData, "alerts.json"),
  loadSources,
  notify,
  canNotify: () => settings.current.notificationsEnabled,
  logger,
  t
});
const exporters = createExporters({ dialog, t });
const updater = createUpdater({
  isEnabled: canUpdateItself({
    isPackaged: app.isPackaged,
    platform: process.platform,
    env: process.env
  }),
  loadUpdater: () => require("electron-updater").autoUpdater,
  logger
});

/** Loads all sources. The log gets a line whenever other ones fail than the last time. */
async function loadSources() {
  const payload = await getConnectedSources();
  const problems = [...payload.cards, ...payload.liveQuotes, payload.fx, payload.chinaNotice]
    .filter(({ error }) => error)
    .map(({ id, error }) => `${id}: ${error}`)
    .join("; ");
  if (problems && problems !== lastProblems) logger.warn("Sources failed:", problems);
  lastProblems = problems;
  return payload;
}

/** Shows a notification, unless the user wants none. Returns whether it was shown. */
function notify({ title, body }) {
  if (!settings.current.notificationsEnabled || !Notification.isSupported()) return false;
  const notification = new Notification({ title, body });
  notification.on("click", appWindow.show);
  notification.on("failed", (_event, error) => logger.warn("A notification failed:", error));
  notification.show();
  notifications.push(notification);
  return true;
}

/** The first time the window is closed, says that the app goes on in the tray. */
async function explainTray() {
  if (settings.current.trayHintShownAt) return;
  const wasShown = notify({
    title: t("C-Quant는 트레이에서 계속 실행됩니다", "C-Quant keeps running in the tray"),
    body: t(
      "알림 규칙을 계속 점검합니다. 설정에서 끌 수 있습니다.",
      "It goes on checking your alert rules. You can switch this off in the settings."
    )
  });
  if (wasShown) await settings.save({ trayHintShownAt: new Date().toISOString() });
}

/** Brings everything outside the page in line with the settings. */
function applySettings() {
  nativeTheme.themeSource = settings.current.theme;
  setApplicationMenu(t);
  tray.update(settings.current.runInTray);
}

const handlers = {
  "renderer-ready": appWindow.markReady,

  "refresh-connected-sources": loadSources,
  "get-live-quote-history": ({ quoteId, range }) => getLiveQuoteHistory(quoteId, range),
  "institutional-feeds-status": () => institutionalFeedsStatus(),

  "get-app-settings": settings.load,
  "save-app-settings": async (changes) => {
    const saved = await settings.save(changes);
    applySettings();
    return saved;
  },
  "get-app-info": () => ({
    version: app.getVersion(),
    electron: process.versions.electron,
    platform: process.platform,
    arch: process.arch
  }),
  "open-userdata-folder": async (subfolder) => {
    const problem = await shell.openPath(subfolder === "logs" ? logFolder : userData);
    if (problem) throw new Error(problem);
  },
  "show-notification": notify,

  "alerts-load": alerts.load,
  "alerts-add": alerts.add,
  "alerts-remove": alerts.remove,
  "alerts-set-enabled": alerts.setEnabled,
  "alerts-check-now": alerts.checkNow,

  "saved-views-load": savedViews.load,
  "saved-views-add": savedViews.add,
  "saved-views-remove": savedViews.remove,

  "updater-status": updater.status,
  "updater-check": updater.check,
  "updater-download": updater.download,
  "updater-install": updater.install,

  "export-pdf": (options) => exporters.exportPdf(appWindow.current(), options),
  "export-csv": (table) => exporters.exportCsv(appWindow.current(), table)
};

function secureSession() {
  const { webRequest } = session.defaultSession;
  const policy = contentSecurityPolicy(page);
  webRequest.onHeadersReceived(({ responseHeaders }, callback) =>
    callback({ responseHeaders: { ...responseHeaders, "Content-Security-Policy": [policy] } })
  );
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false)
  );
}

/**
 * Without the lock another copy is running, which comes to the front, or the profile folder
 * cannot be written. Only the second case needs a message.
 */
function reportUnwritableFolder() {
  // Every start has a file of its own, because several can come here at the same time.
  const probe = path.join(userData, `write-test-${process.pid}`);
  try {
    fs.writeFileSync(probe, "");
  } catch {
    // The language of the system is not known this early.
    dialog.showErrorBox(
      "C-Quant",
      `이 폴더에 쓸 수 없어 시작하지 못했습니다.\nC-Quant cannot start because it cannot write to this folder.\n\n${userData}`
    );
    return;
  }
  try {
    fs.rmSync(probe);
  } catch {
    // A virus scanner can hold the empty file for a moment. It does no harm if it stays.
  }
}

async function start() {
  const { electron } = process.versions;
  logger.info(`C-Quant ${app.getVersion()}, Electron ${electron}, ${process.platform}`);
  await settings
    .load()
    .catch((error) => logger.error("The settings cannot be read; defaults apply:", error));

  secureSession();
  for (const [channel, handler] of Object.entries(handlers)) {
    ipcMain.handle(channel, async (event, ...args) => {
      if (!isAppUrl(event.senderFrame?.url, page)) throw new Error("The caller is not the app.");
      try {
        return await handler(...args);
      } catch (error) {
        logger.error(`"${channel}" failed:`, error);
        throw error;
      }
    });
  }
  applySettings();
  appWindow.show();
  alerts.start();
  updater.start();
}

if (app.requestSingleInstanceLock()) {
  app.on("before-quit", () => {
    isQuitting = true;
  });
  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
  app.on("second-instance", appWindow.show);
  app.on("activate", appWindow.show);
  void app.whenReady().then(start);
} else {
  reportUnwritableFolder();
  app.quit();
}
