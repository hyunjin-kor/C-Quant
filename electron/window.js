"use strict";

/** The window of the app: how it opens and closes, and what happens when its page fails. */

const { app, BrowserWindow, dialog, nativeTheme, screen, shell } = require("electron");
const { DEV_SERVER_ORIGIN, isAppUrl, toWebUrl } = require("./security");
const {
  MIN_HEIGHT,
  MIN_WIDTH,
  readWindowState,
  startBounds,
  trackWindowState
} = require("./windowState");

/** The window opens without its first screen after LATE_MS and gives up after FAILED_MS. */
const LATE_MS = 10 * 1000;
const FAILED_MS = 60 * 1000;
/** A page that crashes twice within this time will not recover by loading it again. */
const CRASH_LOOP_MS = 60 * 1000;
const ERR_ABORTED = -3;

/**
 * `page` says where the page comes from, see isAppUrl. `shouldHide` decides whether the
 * window is only hidden when the user closes it, and `onHide` runs when it was.
 */
function createAppWindow({
  page,
  preloadPath,
  iconPath,
  statePath,
  shouldHide,
  onHide,
  logger,
  t
}) {
  let window = null;
  let wasShown = false;
  let startMaximized = false;
  let startTimers = [];
  let lastCrash = 0;

  function load() {
    stopStartTimers();
    startTimers = [
      setTimeout(() => {
        logger.warn("The first screen is late.");
        show();
      }, LATE_MS),
      setTimeout(() => offerReload("The first screen did not appear."), FAILED_MS)
    ];
    const loading = page.isDev
      ? window.loadURL(DEV_SERVER_ORIGIN)
      : window.loadFile(page.entryPath);
    // A failure arrives as "did-fail-load" as well, and closing the window early is none.
    loading.catch(() => {});
  }

  function stopStartTimers() {
    startTimers.forEach(clearTimeout);
  }

  function open() {
    const saved = readWindowState(statePath);
    startMaximized = Boolean(saved?.maximized);
    wasShown = false;
    window = new BrowserWindow({
      ...startBounds(saved, screen),
      minWidth: MIN_WIDTH,
      minHeight: MIN_HEIGHT,
      title: "C-Quant",
      icon: iconPath,
      show: false,
      backgroundColor: nativeTheme.shouldUseDarkColors ? "#0b0e14" : "#f5f6f8",
      autoHideMenuBar: true,
      webPreferences: {
        preload: preloadPath,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        // Chromium would download dictionaries for it.
        spellcheck: false
      }
    });
    trackWindowState(window, statePath, logger);
    window.on("close", (event) => {
      if (!shouldHide()) return;
      event.preventDefault();
      window.hide();
      onHide();
    });
    window.on("closed", () => {
      stopStartTimers();
      window = null;
    });
    window.on("unresponsive", () => logger.warn("The page does not respond."));
    guardPage(window.webContents);
    load();
  }

  function guardPage(contents) {
    const openLink = async (url) => shell.openExternal(toWebUrl(url));
    contents.setWindowOpenHandler(({ url }) => {
      void openLink(url);
      return { action: "deny" };
    });
    contents.on("will-navigate", (event) => {
      if (!isAppUrl(event.url, page)) event.preventDefault();
    });
    contents.on("console-message", ({ level, message, sourceId, lineNumber }) => {
      if (level === "error") logger.error(`[page] ${message} (${sourceId}:${lineNumber})`);
    });
    contents.on("did-fail-load", (_event, code, description, _url, isMainFrame) => {
      if (isMainFrame && code !== ERR_ABORTED) void offerReload(`${description} (${code})`);
    });
    contents.on("render-process-gone", (_event, { reason, exitCode }) => {
      logger.error(`The process of the page ended: ${reason} (${exitCode}).`);
      const isLoop = Date.now() - lastCrash < CRASH_LOOP_MS;
      lastCrash = Date.now();
      if (isLoop) void offerReload(reason);
      else load();
    });
  }

  /** The page cannot go on by itself: the user tries again or quits. */
  async function offerReload(reason) {
    stopStartTimers();
    logger.error("The page failed:", reason);
    show();
    const { response } = await dialog.showMessageBox(window, {
      type: "error",
      message: t("C-Quant 화면을 표시하지 못했습니다.", "C-Quant could not display its screen."),
      detail: reason,
      buttons: [t("다시 시도", "Try again"), t("종료", "Quit")],
      cancelId: 1
    });
    if (response === 0) load();
    else app.quit();
  }

  /** Brings the window to the front, and opens it if there is none. */
  function show() {
    if (!window) {
      open();
      return;
    }
    if (startMaximized) window.maximize();
    startMaximized = false;
    wasShown = true;
    if (window.isMinimized()) window.restore();
    window.show();
  }

  /** The page has its first screen. A hidden window whose page was loaded again stays hidden. */
  function markReady() {
    stopStartTimers();
    if (!wasShown) show();
  }

  return { show, markReady, current: () => window };
}

module.exports = { createAppWindow };
