import { afterEach, describe, expect, it, vi } from "vitest";
import { EventEmitter } from "node:events";
import { canUpdateItself, createUpdater } from "../electron/autoUpdate.js";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

/** Behaves like the updater of electron-updater when version 2.1.0 has been released. */
class FakeUpdater extends EventEmitter {
  autoDownload = true;
  requestHeaders = null;
  sentHeaders = null;

  checkForUpdates = vi.fn(async () => {
    this.sentHeaders = { "x-user-staging-id": "4f1c-of-this-copy", ...this.requestHeaders };
    if (this.autoDownload) void this.downloadUpdate();
    return { isUpdateAvailable: true, updateInfo: { version: "2.1.0" } };
  });
  downloadUpdate = vi.fn(async () => {});
  quitAndInstall = vi.fn();
}

function setUp() {
  const source = new FakeUpdater();
  return { source, updater: createUpdater({ isEnabled: true, loadUpdater: () => source }) };
}

describe("canUpdateItself", () => {
  const canUpdate = (copy) =>
    canUpdateItself({ isPackaged: true, platform: "win32", env: {}, ...copy });

  it("is true for a copy that was installed", () => {
    expect(canUpdate({})).toBe(true);
    expect(canUpdate({ platform: "linux" })).toBe(true);
  });

  it("is false for development, the portable file and macOS", () => {
    expect(canUpdate({ isPackaged: false })).toBe(false);
    expect(canUpdate({ env: { PORTABLE_EXECUTABLE_FILE: "D:\\C-Quant.exe" } })).toBe(false);
    expect(canUpdate({ platform: "darwin" })).toBe(false);
  });

  it("is false when the user has switched updates off", () => {
    expect(canUpdate({ env: { CQUANT_DISABLE_UPDATER: "1" } })).toBe(false);
  });
});

describe("createUpdater", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("reports a new version without downloading it", async () => {
    const { source, updater } = setUp();
    expect(updater.status()).toEqual({ state: "idle" });
    const checking = updater.check();
    expect(updater.status()).toEqual({ state: "checking" });
    expect(await checking).toEqual({ state: "available", version: "2.1.0" });
    expect(source.downloadUpdate).not.toHaveBeenCalled();
  });

  it("says when this is the latest version", async () => {
    const { source, updater } = setUp();
    source.checkForUpdates.mockResolvedValue({ isUpdateAvailable: false, updateInfo: {} });
    expect(await updater.check()).toEqual({ state: "up-to-date" });
  });

  it("stops asking when this copy turns out to be one that cannot be updated", async () => {
    const { source, updater } = setUp();
    source.checkForUpdates.mockResolvedValue(null);
    expect(await updater.check()).toEqual({ state: "disabled" });
    expect(await updater.check()).toEqual({ state: "disabled" });
    expect(source.checkForUpdates).toHaveBeenCalledOnce();
  });

  it("downloads nothing before a check has found a new version", async () => {
    const { source, updater } = setUp();
    expect(await updater.download()).toEqual({ state: "idle" });
    expect(source.downloadUpdate).not.toHaveBeenCalled();
  });

  it("shows how far the download is until it has ended", async () => {
    const { source, updater } = setUp();
    await updater.check();
    const downloading = updater.download();
    expect(updater.status()).toEqual({ state: "downloading", version: "2.1.0", percent: 0 });
    source.emit("download-progress", { percent: 41.6 });
    expect(updater.status()).toEqual({ state: "downloading", version: "2.1.0", percent: 42 });

    expect(await downloading).toEqual({ state: "downloaded", version: "2.1.0" });
    source.emit("download-progress", { percent: 100 });
    expect(updater.status()).toEqual({ state: "downloaded", version: "2.1.0" });
  });

  it("installs an update only after it has been downloaded", async () => {
    const { source, updater } = setUp();
    await updater.check();
    expect(updater.install()).toEqual({ state: "available", version: "2.1.0" });
    expect(source.quitAndInstall).not.toHaveBeenCalled();

    await updater.download();
    expect(updater.install()).toEqual({ state: "installing" });
    expect(source.quitAndInstall).toHaveBeenCalledOnce();
  });

  it.each([
    ["at once", (source) => source.emit("error", new Error("EACCES: C:\\update.exe\n at spawn"))],
    [
      "a moment later",
      (source) => setImmediate(() => source.emit("error", new Error("EACCES: C:\\update.exe")))
    ]
  ])("reports %s that the installer does not start", async (_, quitAndInstall) => {
    const { source, updater } = setUp();
    source.quitAndInstall.mockImplementation(() => quitAndInstall(source));
    await updater.check();
    await updater.download();
    updater.install();
    await new Promise(setImmediate);
    expect(updater.status()).toEqual({ state: "error", error: "EACCES: C:\\update.exe" });
    expect(await updater.check()).toMatchObject({ state: "available" });
  });

  it("still knows the new version when the next check fails", async () => {
    const { source, updater } = setUp();
    await updater.check();
    source.checkForUpdates.mockRejectedValueOnce(new Error("net::ERR_INTERNET_DISCONNECTED"));
    // electron-updater reports a failed check in both ways.
    source.checkForUpdates.mockImplementationOnce(async () => {
      source.emit("error", new Error("net::ERR_FAILED"));
      throw new Error("net::ERR_FAILED");
    });
    const found = { state: "available", version: "2.1.0" };
    expect(await updater.check()).toEqual(found);
    expect(await updater.check()).toEqual(found);
    expect(await updater.download()).toMatchObject({ state: "downloaded" });
  });

  it("does not check again while it downloads an update or after it has one", async () => {
    const { source, updater } = setUp();
    await updater.check();
    const downloading = updater.download();
    expect(await updater.check()).toMatchObject({ state: "downloading" });
    await downloading;
    expect(await updater.check()).toEqual({ state: "downloaded", version: "2.1.0" });
    expect(source.checkForUpdates).toHaveBeenCalledOnce();
  });

  it("asks only once for two checks at the same time", async () => {
    const { source, updater } = setUp();
    const results = await Promise.all([updater.check(), updater.check()]);
    expect(results.map(({ state }) => state)).toEqual(["available", "available"]);
    expect(source.checkForUpdates).toHaveBeenCalledOnce();
  });

  it("gives the first line of an error and can check again", async () => {
    const { source, updater } = setUp();
    source.checkForUpdates.mockRejectedValueOnce(new Error("net::ERR_FAILED\n    at Request"));
    expect(await updater.check()).toEqual({ state: "error", error: "net::ERR_FAILED" });
    expect(await updater.check()).toMatchObject({ state: "available" });

    source.downloadUpdate.mockRejectedValueOnce(new Error("sha512 mismatch\nexpected: a"));
    expect(await updater.download()).toEqual({ state: "error", error: "sha512 mismatch" });
  });

  it("sends nothing by which this copy could be recognized", async () => {
    const { source, updater } = setUp();
    await updater.check();
    expect(source.sentHeaders).toEqual({ "x-user-staging-id": "none" });
  });

  it("looks for updates soon after the start and then every six hours", async () => {
    vi.useFakeTimers();
    const { source, updater } = setUp();
    updater.start();
    expect(source.checkForUpdates).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(MINUTE);
    expect(source.checkForUpdates).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(24 * HOUR);
    expect(source.checkForUpdates).toHaveBeenCalledTimes(5);
  });

  it("never looks for updates when it is switched off", async () => {
    vi.useFakeTimers();
    const loadUpdater = vi.fn();
    const updater = createUpdater({ isEnabled: false, loadUpdater });
    updater.start();
    await vi.advanceTimersByTimeAsync(24 * HOUR);
    expect(await updater.check()).toEqual({ state: "disabled" });
    expect(loadUpdater).not.toHaveBeenCalled();
  });
});
