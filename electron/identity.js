"use strict";

/**
 * The name under which this copy of the app is known to the system.
 *
 * Windows shows notifications only for programs in the Start menu, and Electron adds a
 * missing entry under the name of the app. A copy that was not installed therefore needs a
 * name of its own; it would otherwise turn the entry of an installed C-Quant into its own.
 */

const fs = require("node:fs");
const path = require("node:path");

/** Has to run before anything asks for the profile folder. */
function setIdentity(app) {
  if (!app.isPackaged) {
    // The name also gives development a profile of its own, next to the installed app.
    app.setName("C-Quant Dev");
    app.setAppUserModelId("com.cquant.desktop.dev");
    return;
  }
  if (!process.env.PORTABLE_EXECUTABLE_FILE) {
    // The installer writes the same id, "appId" in package.json, into its entry.
    app.setAppUserModelId("com.cquant.desktop");
    return;
  }

  // Both downloads share one profile, whose folder follows the name until it is first read.
  app.getPath("userData");
  const name = "C-Quant Portable";
  app.setName(name);
  app.setAppUserModelId("com.cquant.desktop.portable");
  app.setToastActivatorCLSID("{BAE4FF97-65EC-4341-BA23-9BAE9143ECC2}");
  app.on("will-quit", () => {
    // A second start only brings the first copy to the front, which still needs its entry.
    if (!app.hasSingleInstanceLock()) return;
    // The entry leads to an unpacked copy that is deleted when the app ends.
    const programs = path.join(app.getPath("appData"), "Microsoft/Windows/Start Menu/Programs");
    fs.rmSync(path.join(programs, `${name}.lnk`), { force: true });
  });
}

module.exports = { setIdentity };
