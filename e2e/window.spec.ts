import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { ElectronApplication } from "@playwright/test";
import { expect, startOptions, test } from "./app";

const isShown = (app: ElectronApplication) =>
  app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isVisible());

const close = (app: ElectronApplication) =>
  app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].close());

test("the app goes on in the tray, and a second start shows its window again", async ({
  start
}) => {
  const { app, profile } = await start();
  expect(await isShown(app)).toBe(true);
  await close(app);
  await expect.poll(() => isShown(app)).toBe(false);

  const program = await app.evaluate(() => process.execPath);
  const { args, env } = startOptions(profile);
  // The second one leaves the work to the first and ends at once.
  await promisify(execFile)(program, args, { env, timeout: 20_000 });
  await expect.poll(() => isShown(app)).toBe(true);
});

test("without the tray, closing the window ends the app", async ({ start }) => {
  const { app, page } = await start();
  await page.getByRole("button", { name: "Settings" }).click();
  const tray = page.getByRole("checkbox", { name: "Keep running in the tray when closed" });
  await tray.click();
  await expect(tray).not.toBeChecked();

  const ended = app.waitForEvent("close");
  await close(app);
  await ended;
});

test("a page that crashed is loaded again", async ({ start }) => {
  const { app } = await start();
  await app.evaluate(({ BrowserWindow }) => {
    const { webContents } = BrowserWindow.getAllWindows()[0];
    const loaded = new Promise<void>((resolve) => webContents.once("did-finish-load", resolve));
    webContents.forcefullyCrashRenderer();
    return loaded;
  });
  // Playwright does not follow a page to its new process.
  const readPage = () =>
    app.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows()[0].webContents.executeJavaScript("document.body.innerText")
    );
  await expect.poll(readPage).toContain("KRW 22,222");
});
