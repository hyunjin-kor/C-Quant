/**
 * Takes the pictures for the documentation. Run "npm run build" first.
 *
 * They show the made-up prices of the tests, because the exchanges do not let others
 * publish their prices.
 *
 *   npm run capture               saves them in docs/images
 *   npm run capture -- <folder>   saves them somewhere else
 */
/* global document, requestAnimationFrame */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { mock } from "node:test";
import { _electron } from "@playwright/test";
import { syntheticPayload } from "../e2e/syntheticPayload.ts";

const root = path.join(import.meta.dirname, "..");
const folder = path.resolve(process.argv[2] ?? path.join(root, "docs", "images"));

const VIEWS = [
  { surface: "overview", theme: "light" },
  { surface: "overview", theme: "dark" },
  { surface: "prices", theme: "light" },
  { surface: "drivers", theme: "light" },
  { surface: "sources", theme: "light" }
].flatMap((view) => ["en", "ko"].map((locale) => ({ ...view, locale })));

// A moment when all sources have a price of the same day, whenever the pictures are taken.
// Around the turn of the year, for example, there are no EU auctions.
const NOW = new Date("2026-12-08T22:00:00Z");
mock.timers.enable({ apis: ["Date"], now: NOW });
const payload = syntheticPayload();
mock.timers.reset();

const profile = mkdtempSync(path.join(os.tmpdir(), "c-quant-capture-"));
const settings = { locale: "en", theme: "system", firstRunCompletedAt: new Date().toISOString() };
writeFileSync(path.join(profile, "settings.json"), JSON.stringify(settings));

const app = await _electron.launch({
  args: [root, `--user-data-dir=${profile}`],
  env: { ...process.env, CQUANT_LOAD_DIST: "1", ELECTRON_RUN_AS_NODE: undefined }
});
try {
  const page = await app.firstWindow();
  await app.evaluate(({ ipcMain, Notification }, prices) => {
    // A notification would add an entry to the Start menu.
    Notification.isSupported = () => false;
    globalThis.fetch = async () => {
      throw new Error("The pictures need no network.");
    };
    ipcMain.removeHandler("refresh-connected-sources");
    ipcMain.handle("refresh-connected-sources", () => prices);
    ipcMain.removeHandler("get-live-quote-history");
    ipcMain.handle(
      "get-live-quote-history",
      (_event, { quoteId }) => prices.liveQuotes.find(({ id }) => id === quoteId).series
    );
  }, payload);
  await page.clock.setFixedTime(NOW);
  // The page may have asked for real prices before the lines above.
  await page.reload();
  await page.setViewportSize({ width: 1440, height: 900 });
  // Neither the real mouse pointer nor a simulated one may leave a trace in the pictures.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setIgnoreMouseEvents(true)
  );
  const press = (button) => page.locator(button).dispatchEvent("click");

  mkdirSync(folder, { recursive: true });
  await page.locator('.updated [aria-busy="false"]').waitFor();
  for (const { surface, theme, locale } of VIEWS) {
    await page.emulateMedia({ colorScheme: theme });
    await press(`button[lang="${locale}"]`);
    await press(`[data-surface="${surface}"]`);
    await page.locator(".chart-placeholder").first().waitFor({ state: "detached" });
    // The charts are drawn again when the fonts have arrived.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const file = path.join(folder, `${surface}-${theme}-${locale}.png`);
    await page.screenshot({ path: file, scale: "css", animations: "disabled" });
  }
  console.log(`Saved ${VIEWS.length} pictures in ${folder}.`);
} finally {
  await app.close();
  rmSync(profile, { recursive: true, maxRetries: 10, retryDelay: 100 });
}
