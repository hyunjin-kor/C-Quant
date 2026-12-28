import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { setIdentity } from "../electron/identity.js";
import { build } from "../package.json";

/** Takes the place of the folder that holds the real Start menu. */
let appData;

beforeEach(() => {
  appData = fs.mkdtempSync(path.join(os.tmpdir(), "c-quant-"));
});

afterEach(() => {
  vi.unstubAllEnvs();
  fs.rmSync(appData, { recursive: true });
});

/** Like Electron's app, it derives the profile folder from the name when it is first asked. */
class FakeApp extends EventEmitter {
  name = "c-quant";
  id = null;
  profile = null;
  /** False for a second start, while another copy is running. */
  isFirst = true;

  constructor(isPackaged) {
    super();
    this.isPackaged = isPackaged;
  }
  setName(name) {
    this.name = name;
  }
  setAppUserModelId(id) {
    this.id = id;
  }
  setToastActivatorCLSID() {}
  hasSingleInstanceLock() {
    return this.isFirst;
  }
  getPath(name) {
    if (name === "appData") return appData;
    this.profile ??= path.join(appData, this.name);
    return this.profile;
  }
}

function start({ isPackaged = true, portableFile } = {}) {
  vi.stubEnv("PORTABLE_EXECUTABLE_FILE", portableFile);
  const app = new FakeApp(isPackaged);
  setIdentity(app);
  return app;
}
const startInstalled = () => start();
const startPortable = () => start({ portableFile: "D:\\C-Quant-2.0.0-portable.exe" });
const startDevelopment = () => start({ isPackaged: false });

describe("setIdentity", () => {
  it("gives each kind of copy a name and an id of its own", () => {
    const apps = [startInstalled(), startPortable(), startDevelopment()];
    expect(new Set(apps.map(({ name }) => name)).size).toBe(3);
    expect(new Set(apps.map(({ id }) => id)).size).toBe(3);
  });

  it("gives the installed copy the id that the installer writes into the Start menu", () => {
    expect(startInstalled().id).toBe(build.appId);
  });

  it("lets both downloads share one profile, but not development", () => {
    const [installed, portable, development] = [
      startInstalled(),
      startPortable(),
      startDevelopment()
    ].map((app) => app.getPath("userData"));
    expect(portable).toBe(installed);
    expect(development).not.toBe(installed);
  });

  it("removes only the Start menu entry of the portable copy when that copy ends", () => {
    const programs = path.join(appData, "Microsoft/Windows/Start Menu/Programs");
    fs.mkdirSync(programs, { recursive: true });
    const portable = startPortable();
    for (const name of ["C-Quant", portable.name]) {
      fs.writeFileSync(path.join(programs, `${name}.lnk`), "");
    }
    startInstalled().emit("will-quit");
    const secondStart = startPortable();
    secondStart.isFirst = false;
    secondStart.emit("will-quit");
    expect(fs.readdirSync(programs)).toHaveLength(2);
    portable.emit("will-quit");
    expect(fs.readdirSync(programs)).toEqual(["C-Quant.lnk"]);
  });

  it("ends the portable copy without trouble when there is no entry", () => {
    expect(() => startPortable().emit("will-quit")).not.toThrow();
  });
});
