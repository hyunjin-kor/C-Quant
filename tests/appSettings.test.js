import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createAppSettings } from "../electron/appSettings.js";

const DEFAULTS = {
  theme: "light",
  locale: "",
  reducedMotion: false,
  firstRunCompletedAt: "",
  runInTray: true,
  notificationsEnabled: true,
  trayHintShownAt: ""
};

let folder;
let filePath;

beforeEach(async () => {
  folder = await fs.mkdtemp(path.join(os.tmpdir(), "c-quant-"));
  filePath = path.join(folder, "settings.json");
});

afterEach(() => fs.rm(folder, { recursive: true }));

const open = () => createAppSettings({ filePath });

describe("createAppSettings", () => {
  it("uses the defaults until the file has been read", async () => {
    await fs.writeFile(filePath, JSON.stringify({ theme: "dark" }));
    const settings = open();
    expect(settings.current).toEqual(DEFAULTS);
    await settings.load();
    expect(settings.current).toEqual({ ...DEFAULTS, theme: "dark" });
  });

  it("reads the file of version 1.10 without the settings that are gone", async () => {
    const kept = {
      theme: "system",
      locale: "en",
      reducedMotion: true,
      firstRunCompletedAt: "2026-07-21T01:49:25.000Z",
      runInTray: false,
      notificationsEnabled: false
    };
    const gone = { surface: "command", market: "k-ets", analyticsEnabled: true };
    await fs.writeFile(filePath, JSON.stringify({ ...kept, ...gone }));
    expect(await open().load()).toEqual({ ...kept, trayHintShownAt: "" });
  });

  it("replaces wrong values in the file by the defaults", async () => {
    const wrong = { theme: "neon", locale: "fr", reducedMotion: "yes", runInTray: 0 };
    await fs.writeFile(filePath, JSON.stringify({ ...wrong, notificationsEnabled: false }));
    expect(await open().load()).toEqual({ ...DEFAULTS, notificationsEnabled: false });
  });

  it("saves the valid ones among the changes and keeps the other settings", async () => {
    const settings = open();
    await settings.save({ theme: "dark", locale: "ko" });
    const saved = await settings.save({ theme: "neon", locale: "en", runInTray: null, zoom: 2 });
    expect(saved).toEqual({ ...DEFAULTS, theme: "dark", locale: "en" });
    expect(settings.current).toEqual(saved);
    expect(await open().load()).toEqual(saved);
  });

  it("keeps the stored settings when one is saved before they were read", async () => {
    await fs.writeFile(filePath, JSON.stringify({ locale: "en" }));
    await open().save({ theme: "dark" });
    expect(await open().load()).toEqual({ ...DEFAULTS, locale: "en", theme: "dark" });
  });

  it("keeps two changes that are saved at the same time", async () => {
    const settings = open();
    await Promise.all([settings.save({ theme: "dark" }), settings.save({ reducedMotion: true })]);
    expect(await open().load()).toEqual({ ...DEFAULTS, theme: "dark", reducedMotion: true });
  });

  it("does not put a change into force that could not be saved", async () => {
    const settings = createAppSettings({ filePath: path.join(folder, "missing", "settings.json") });
    await expect(settings.save({ theme: "dark" })).rejects.toThrow("ENOENT");
    expect(settings.current).toEqual(DEFAULTS);
  });
});
