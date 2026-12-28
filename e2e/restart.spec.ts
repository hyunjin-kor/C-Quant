import { expect, test } from "./app";

test.describe("on the first start", () => {
  test.use({ settings: { locale: "en" } });

  test("the welcome appears once and not again after a restart", async ({ start }) => {
    const first = await start();
    const welcome = first.page.getByRole("dialog", { name: "Welcome to C-Quant" });
    await welcome.getByRole("button", { name: "Get started" }).click();
    await expect(welcome).toBeHidden();

    const { page } = await start();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test("the language and the theme survive a restart", async ({ start }) => {
  const first = await start();
  await first.page.getByRole("button", { name: "Settings" }).click();
  const settings = first.page.getByRole("dialog");
  await settings.getByRole("button", { name: "한국어" }).click();
  await settings.getByRole("button", { name: "어둡게" }).click();

  const { page } = await start();
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("alert rules and saved views survive a restart", async ({ start }) => {
  const first = await start();
  const drawer = first.page.getByRole("dialog");
  await first.page.getByRole("button", { name: "Alerts" }).click();
  await drawer.getByRole("button", { name: "Add" }).click();
  await expect(drawer).toContainText("Rule added.");
  await first.page.keyboard.press("Escape");

  await first.page.locator('[data-surface="drivers"]').click();
  await first.page.getByRole("button", { name: "Saved views" }).click();
  await drawer.getByRole("button", { name: "Save this view" }).click();
  await expect(drawer).toContainText("This view is saved.");
  await first.page.keyboard.press("Escape");
  await first.page.locator('[data-surface="overview"]').click();

  const { page } = await start();
  await page.getByRole("button", { name: "Alerts" }).click();
  await expect(page.getByRole("checkbox", { name: "No new K-ETS official price" })).toBeChecked();
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Saved views" }).click();
  await page.getByRole("button", { name: /^K-ETS · Drivers/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Drivers");
});
