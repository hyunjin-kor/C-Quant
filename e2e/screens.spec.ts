import { expect, test } from "./app";
import { syntheticPayload } from "./syntheticPayload";

function payloadWithoutKoreanPrice() {
  const payload = syntheticPayload();
  payload.cards[1] = {
    ...payload.cards[1],
    status: "error",
    error: "Made-up failure",
    instrument: "",
    asOf: "",
    price: null,
    changePct: null,
    series: []
  };
  return payload;
}

test("the first screen shows the official price of every market", async ({ start }) => {
  const { page } = await start();
  await expect(page.locator(".market-card .price")).toHaveText([
    "EUR 111.11",
    "KRW 22,222",
    "CNY 33.33"
  ]);
});

test("a source that failed shows no price and says so", async ({ start }) => {
  const { page } = await start(payloadWithoutKoreanPrice());

  const card = page.locator(".market-card", { hasText: "K-ETS" });
  await expect(card).toContainText("Unavailable");
  await expect(card).toContainText("The official price could not be loaded.");
  await expect(card).not.toContainText(/\d/);
  await expect(page.getByRole("rowheader", { name: "K-ETS official price" })).toBeVisible();

  await page.locator('[data-surface="prices"]').click();
  const row = page.getByRole("row", { name: "K-ETS" });
  await expect(row).toContainText("Unavailable");
  await expect(row).not.toContainText(/\d/);
});

test("a price that is late at the start appears by itself soon after", async ({ start }) => {
  const { app, page } = await start(payloadWithoutKoreanPrice());
  await page.clock.install();
  await page.reload();
  const card = page.locator(".market-card", { hasText: "K-ETS" });
  await expect(card).toContainText("Unavailable");

  await app.evaluate(({ ipcMain }, prices) => {
    ipcMain.removeHandler("refresh-connected-sources");
    ipcMain.handle("refresh-connected-sources", () => prices);
  }, syntheticPayload());
  await page.clock.fastForward(30_000);
  await expect(card).toContainText("KRW 22,222");
});

test("a condition without data does not pass for one that is not met", async ({ start }) => {
  const payload = syntheticPayload();
  payload.liveQuotes = payload.liveQuotes.map((quote) => ({
    ...quote,
    status: "error",
    error: "Made-up failure",
    asOf: "",
    price: null,
    changePct: null,
    series: []
  }));
  const { page } = await start(payload);
  await expect(page.getByRole("region", { name: "Conditions met now" })).toContainText(
    /\d conditions could not be checked/
  );
  await page.locator('[data-surface="drivers"]').click();
  await expect(page.locator("summary", { hasText: "Gas and oil rising together" })).toContainText(
    "No current data"
  );
});

/** Heading of each screen and the title of one of its panels, with "*" for the market. */
const SCREENS = {
  ko: {
    overview: ["종합 현황", "* 최근 4주"],
    prices: ["시세 비교", "* 공식 가격"],
    drivers: ["가격 요인", "* 가격 요인"],
    sources: ["데이터 출처", "앱이 읽는 자료"]
  },
  en: {
    overview: ["Overview", "*: the last four weeks"],
    prices: ["Prices", "*: official price"],
    drivers: ["Drivers", "*: price drivers"],
    sources: ["Sources", "What the app reads"]
  }
};

test("every screen has content for every market in both languages", async ({ start }) => {
  const { page, problems } = await start();
  for (const [locale, screens] of Object.entries(SCREENS)) {
    // The switch below the menu is hidden in small windows, the settings are always there.
    await page.getByRole("button", { name: /^(Settings|설정)$/ }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: locale === "ko" ? "한국어" : "English" })
      .click();
    await page.keyboard.press("Escape");
    for (const marketId of ["eu-ets", "k-ets", "cn-ets"]) {
      await page.locator('[data-surface="overview"]').click();
      const market = page.locator(`[data-market="${marketId}"]`);
      await market.click();
      const name = await market.innerText();
      for (const [surface, [heading, title]] of Object.entries(screens)) {
        const where = `${surface}, ${marketId}, ${locale}`;
        await page.locator(`[data-surface="${surface}"]`).click();
        await expect(page.getByRole("heading", { level: 1 }), where).toHaveText(heading);
        const panel = page.getByRole("region", { name: title.replace("*", name), exact: true });
        await expect(panel, where).toBeVisible();
        // Neither a panel that ends after its title nor a chart without prices.
        const gaps = page.locator(".panel-head:last-child, .chart-placeholder");
        await expect(gaps, where).toHaveCount(0);
        // The names of sources can be in another language.
        const text = await page.locator("main").evaluate((main) => {
          const copy = main.cloneNode(true) as HTMLElement;
          copy.querySelectorAll("a").forEach((link) => link.remove());
          return copy.textContent;
        });
        expect(/[가-힣]/.test(text), where).toBe(locale === "ko");
      }
    }
  }
  expect(problems).toEqual([]);
});

test("the command palette opens with Ctrl+K, runs a command and closes with Escape", async ({
  start
}) => {
  const { page } = await start();
  const palette = page.getByRole("dialog", { name: "Command search" });

  await page.keyboard.press("ControlOrMeta+K");
  await expect(palette).toBeVisible();
  await page.keyboard.type("china");
  await page.keyboard.press("Enter");
  await expect(palette).toBeHidden();
  await expect(page.locator('[data-market="cn-ets"]')).toHaveAttribute("aria-pressed", "true");

  await page.keyboard.press("ControlOrMeta+K");
  await expect(palette).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
});

test.describe("with the theme of the system", () => {
  test.use({
    settings: { locale: "en", theme: "system", firstRunCompletedAt: "2026-01-01T00:00:00Z" }
  });

  test("the page follows every change, also while it is being drawn", async ({ start }) => {
    const { page } = await start();
    for (const colorScheme of ["dark", "light", "dark"] as const) {
      // The click draws the page again before Chromium has reported the change.
      await Promise.all([
        page.emulateMedia({ colorScheme }),
        page.evaluate(() =>
          document.querySelector<HTMLElement>(".rail-foot [aria-pressed=false]")!.click()
        )
      ]);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
    }
  });
});
