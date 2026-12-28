"use strict";

/** User settings in <userData>/settings.json; the type is AppSettings in desktopBridge.ts. */

const { createJsonStore } = require("./jsonStore");

const DEFAULTS = {
  theme: "light",
  locale: "",
  reducedMotion: false,
  firstRunCompletedAt: "",
  runInTray: true,
  notificationsEnabled: true,
  // Not for the window: when the user was told that the app stays in the tray.
  trayHintShownAt: ""
};
const CHOICES = { theme: ["light", "dark", "system"], locale: ["", "ko", "en"] };

const isValid = (name, value) =>
  CHOICES[name] ? CHOICES[name].includes(value) : typeof value === typeof DEFAULTS[name];

/** All settings: the valid ones among `values`, the others from `fallback`. */
function pickSettings(values = {}, fallback = DEFAULTS) {
  return Object.fromEntries(
    Object.keys(DEFAULTS).map((name) => [
      name,
      isValid(name, values[name]) ? values[name] : fallback[name]
    ])
  );
}

function createAppSettings({ filePath, logger }) {
  const store = createJsonStore({ filePath, parse: (stored) => pickSettings(stored), logger });
  let current = pickSettings();

  return {
    /** The values in force, without waiting; the defaults until `load` has finished. */
    get current() {
      return current;
    },
    async load() {
      current = await store.load();
      return current;
    },
    async save(changes) {
      current = await store.update((settings) => pickSettings(changes, settings));
      return current;
    }
  };
}

module.exports = { createAppSettings };
