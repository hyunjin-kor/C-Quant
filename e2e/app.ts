/** Starts the built app with a profile of its own, without a network and with made-up prices. */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { _electron, test as base, type ElectronApplication, type Page } from "@playwright/test";
import type { AppSettings } from "../src/lib/desktopBridge";
import type { LivePayload } from "../src/types";
import { syntheticPayload } from "./syntheticPayload";

export { expect } from "@playwright/test";

const env = {
  ...process.env,
  CQUANT_LOAD_DIST: "1",
  CQUANT_DISABLE_UPDATER: "1"
} as Record<string, string>;
// Terminals inside Electron apps set it, and Electron would then start as plain Node.
delete env.ELECTRON_RUN_AS_NODE;

export const startOptions = (profile: string) => ({
  args: [path.join(__dirname, ".."), `--user-data-dir=${profile}`],
  env
});

type Started = {
  app: ElectronApplication;
  page: Page;
  profile: string;
  /** Errors in the page, filled while it runs. */
  problems: string[];
};

export const test = base.extend<{
  /** Settings of the user before the first start. */
  settings: Partial<AppSettings>;
  /** Another call is a restart: it closes the app and starts it with the same profile. */
  start: (payload?: LivePayload) => Promise<Started>;
}>({
  settings: [{ locale: "en", firstRunCompletedAt: "2026-01-01T00:00:00Z" }, { option: true }],

  start: async ({ settings }, provide) => {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), "c-quant-e2e-"));
    fs.writeFileSync(path.join(profile, "settings.json"), JSON.stringify(settings));
    let app: ElectronApplication | undefined;

    await provide(async (payload = syntheticPayload()) => {
      await app?.close();
      app = await _electron.launch(startOptions(profile));
      await app.evaluate(({ dialog, Notification }) => {
        // The first one would add an entry to the Start menu, the second wait for a click.
        Notification.isSupported = () => false;
        dialog.showMessageBox = async () => ({ response: 1, checkboxChecked: false });
        globalThis.fetch = async () => {
          throw new Error("The tests have no network.");
        };
      });

      const page = await app.firstWindow();
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });

      await app.evaluate(({ ipcMain }, prices) => {
        ipcMain.removeHandler("refresh-connected-sources");
        ipcMain.handle("refresh-connected-sources", () => prices);
        ipcMain.removeHandler("get-live-quote-history");
        ipcMain.handle(
          "get-live-quote-history",
          (_event, { quoteId }) => prices.liveQuotes.find(({ id }) => id === quoteId)?.series
        );
      }, payload);
      // The page may have asked for prices before the lines above.
      await page.reload();
      await page.locator('.updated [aria-busy="false"]').waitFor();
      return { app, page, profile, problems };
    });

    await app?.close();
    fs.rmSync(profile, { recursive: true, maxRetries: 10, retryDelay: 100 });
  }
});
