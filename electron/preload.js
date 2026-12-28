"use strict";

/** The functions that the window can call. Their types are in src/lib/desktopBridge.ts. */

const { contextBridge, ipcRenderer } = require("electron");

const call =
  (channel) =>
  (...args) =>
    ipcRenderer.invoke(channel, ...args);

contextBridge.exposeInMainWorld("desktopBridge", {
  notifyRendererReady: call("renderer-ready"),

  refreshConnectedSources: call("refresh-connected-sources"),
  getLiveQuoteHistory: call("get-live-quote-history"),
  institutionalFeedsStatus: call("institutional-feeds-status"),

  getAppSettings: call("get-app-settings"),
  saveAppSettings: call("save-app-settings"),
  getAppInfo: call("get-app-info"),
  openUserDataFolder: call("open-userdata-folder"),
  showNotification: call("show-notification"),

  alertsLoad: call("alerts-load"),
  alertsAdd: call("alerts-add"),
  alertsRemove: call("alerts-remove"),
  alertsSetEnabled: call("alerts-set-enabled"),
  alertsCheckNow: call("alerts-check-now"),

  savedViewsLoad: call("saved-views-load"),
  savedViewsAdd: call("saved-views-add"),
  savedViewsRemove: call("saved-views-remove"),

  updaterStatus: call("updater-status"),
  updaterCheck: call("updater-check"),
  updaterDownload: call("updater-download"),
  updaterInstall: call("updater-install"),

  exportPdf: call("export-pdf"),
  exportCsv: call("export-csv")
});
