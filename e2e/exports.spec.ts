import fs from "node:fs";
import path from "node:path";
import type { ElectronApplication } from "@playwright/test";
import { expect, test } from "./app";

/** Answers the system dialog that asks for a file name. */
const saveAs = (app: ElectronApplication, file: string) =>
  app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, file);

test("the PDF of a screen has several pages with all of its content", async ({ start }) => {
  const { app, page, profile } = await start();
  const file = path.join(profile, "overview.pdf");
  await saveAs(app, file);
  await page.keyboard.press("ControlOrMeta+K");
  await page.keyboard.type("pdf");
  await page.keyboard.press("Enter");
  await expect(page.locator(".toast")).toContainText("Saved as PDF");

  // The text in the file is compressed, its links from top to bottom are not.
  const content = fs.readFileSync(file, "latin1");
  const saved = [...content.matchAll(/\/URI \((.+?)\)/g)].map(([, url]) => url);
  const links = page.locator("main a:visible");
  const shown = await links.evaluateAll((all) =>
    all.map((link) => (link as HTMLAnchorElement).href)
  );
  expect(saved.sort()).toEqual(shown.sort());
  expect(content.match(/\/Type \/Page\b/g)!.length).toBeGreaterThan(1);
});

test("the CSV file has every figure and starts with a mark that Excel needs", async ({ start }) => {
  const { app, page, profile } = await start();
  const file = path.join(profile, "prices.csv");
  await saveAs(app, file);
  await page.locator('[data-surface="prices"]').click();
  await page.getByRole("button", { name: "Save as CSV" }).click();

  const today = new Date().toISOString().slice(0, 10);
  await expect(() => {
    const lines = fs.readFileSync(file, "utf8").split("\r\n");
    expect(lines[0]).toBe(
      "\uFEFFdate,instrument,price_krw,open,high,low,volume_t,cover_ratio,source"
    );
    expect(lines.at(-1)).toBe(`${today},KAU26,22222,22222,22223,22221,1000,,Korea Exchange (KRX)`);
  }).toPass({ timeout: 5000 });
});
