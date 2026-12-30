/**
 * Takes the pictures for the README and the user guide, and frames them with readme-art.html.
 * Run "npm run build" first.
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

const PICTURES = [
  { locale: "en", theme: "light" },
  { locale: "en", theme: "dark" },
  { locale: "ko", theme: "light" },
  { locale: "ko", theme: "dark" }
];

const TEXTS = {
  en: {
    tagline: "Official carbon prices of the EU, Korea and China",
    prices: [
      "Official prices",
      "Charts of all three markets, next to listed products such as CO2.L and KRBN"
    ],
    drivers: ["Drivers with their sources", "What moves the price, and the evidence behind it"],
    dates: ["Deadlines", "When allowances have to be surrendered"],
    alerts: ["Alerts", "When a price moves, or stops coming"],
    conditions: ["Conditions to watch", "Checked against the latest data. Not a forecast."],
    sources: ["Sources", "Who publishes the data, how the app gets it, and its date"],
    routes: [
      ["European Energy Exchange", "Auction price, official file"],
      ["Korea Exchange", "Closing price, web page"],
      ["Shanghai Environment and Energy Exchange", "Closing price, web page"]
    ]
  },
  ko: {
    tagline: "EU, 한국, 중국 배출권의 공식 가격",
    prices: ["공식 가격", "세 시장의 차트를 보고 CO2.L, KRBN 같은 상장 상품과 비교합니다"],
    drivers: ["출처가 붙은 가격 요인", "무엇이 가격을 움직이는지, 근거는 무엇인지"],
    dates: ["제출 기한", "시장별로 배출권을 내야 하는 날"],
    alerts: ["알림", "가격이 움직이거나 새 가격이 끊겼을 때"],
    conditions: ["함께 볼 조건", "지금 자료로 확인한 결과이며 전망이 아닙니다"],
    sources: ["데이터 출처", "누가 발표하고 어떻게 가져오는지, 언제 자료인지"],
    routes: [
      ["유럽에너지거래소(EEX)", "공식 파일의 경매 낙찰가"],
      ["한국거래소(KRX)", "공식 웹페이지의 종가"],
      ["상하이환경에너지거래소", "공식 웹페이지의 종합 종가"]
    ]
  }
};

const icon = (shapes) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`;
const FILE = icon('<path d="M14 2H5v20h14V7zM14 2v5h5M9 13h6M9 17h6"/>');
const WEB_PAGE = icon(
  '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M7 14h10"/>'
);

// From the three publishers through the app to the three prices
const LINES = `<div class="lines"><svg viewBox="0 0 1136 252">
  <path d="M180 0V16C180 70 320 94 568 94S956 70 956 16V0M568 0V226"/>
  <path d="M180 226V204C180 150 320 126 568 126S956 150 956 204V226"/>
  ${[180, 568, 956].map((x) => `<path class="head" d="M${x - 14} 220h28l-14 20z"/>`).join("")}
</svg><img src="../assets/app-icon.png"></div>`;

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
  // Neither the real mouse pointer nor a simulated one may leave a trace in the pictures.
  await app.evaluate(({ BrowserWindow }) =>
    BrowserWindow.getAllWindows()[0].setIgnoreMouseEvents(true)
  );
  const press = (button) => page.locator(button).dispatchEvent("click");

  // Two pixels per unit, so that the pictures are sharp on every screen. The screenshots of
  // Playwright always have one in Electron, so these come from the browser itself.
  const open = async (target) => {
    const session = await target.context().newCDPSession(target);
    return {
      resize: async (width, height) => {
        await target.setViewportSize({ width, height });
        const metrics = { width, height, deviceScaleFactor: 2, mobile: false };
        await session.send("Emulation.setDeviceMetricsOverride", metrics);
      },
      picture: async (element) => {
        const clip = { ...(await element.boundingBox()), scale: 1 };
        const { data } = await session.send("Page.captureScreenshot", { format: "png", clip });
        return data;
      },
      clear: () =>
        session.send("Emulation.setDefaultBackgroundColorOverride", {
          color: { r: 0, g: 0, b: 0, a: 0 }
        })
    };
  };
  const { resize, picture } = await open(page);
  const show = async (surface, width) => {
    // Tall enough that no part has to be scrolled into view
    await resize(width, 3800);
    await press(`[data-surface="${surface}"]`);
    await page.locator(".chart-placeholder").first().waitFor({ state: "detached" });
    // The charts are drawn again when the fonts have arrived.
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
  };

  // A window of its own, because the one of the app loads nothing but the app.
  const [art] = await Promise.all([
    app.waitForEvent("window"),
    app.evaluate(
      ({ BrowserWindow }, file) => {
        const options = { show: false, webPreferences: { partition: "readme-art" } };
        void new BrowserWindow(options).loadFile(file);
      },
      path.join(import.meta.dirname, "readme-art.html")
    )
  ]);
  await art.waitForLoadState();
  const canvas = await open(art);
  await canvas.resize(960, 600);
  // Leaves the corners outside the rounded frame transparent
  await canvas.clear();
  const frame = async (name, kind, { theme, locale }, html) => {
    await art.evaluate(
      async ([className, look, lang, content]) => {
        document.documentElement.dataset.theme = look;
        document.documentElement.lang = lang;
        const main = document.querySelector("main");
        main.className = className;
        main.innerHTML = content;
        await Promise.all([...document.images].map((image) => image.decode()));
        await document.fonts.ready;
      },
      [kind, theme, locale, html]
    );
    const data = await canvas.picture(art.locator("main"));
    writeFileSync(path.join(folder, `${name}-${theme}-${locale}.png`), data, "base64");
  };
  const shot = async (element, className = "") =>
    `<div class="shot ${className}"><img src="data:image/png;base64,${await picture(element)}"></div>`;

  mkdirSync(folder, { recursive: true });
  await page.locator('.updated [aria-busy="false"]').waitFor();

  await show("overview", 1440);
  await press(".tools button >> nth=1");
  const drawer = page.getByRole("dialog");
  const [market, condition] = [drawer.locator("select").nth(0), drawer.locator("select").nth(1)];
  const add = drawer.getByRole("button", { name: "Add" });
  await condition.selectOption("price-move");
  await add.click();
  await market.selectOption("eu-ets");
  await add.click();
  await condition.selectOption("freshness");
  await add.click();
  await page.keyboard.press("Escape");

  for (const look of PICTURES) {
    const texts = TEXTS[look.locale];
    const tile = async (name, className, content) => {
      const [title, text] = texts[name];
      await frame(name, `tile ${className}`, look, `<h2>${title}</h2><p>${text}</p>${content}`);
    };
    await page.emulateMedia({ colorScheme: look.theme, reducedMotion: "reduce" });
    await press(`button[lang="${look.locale}"]`);

    await show("overview", 860);
    await frame(
      "banner",
      "banner",
      look,
      `<div><img class="icon" src="../assets/app-icon.png"><h1>C-Quant</h1><p>${texts.tagline}</p></div>` +
        (await shot(page.locator("body")))
    );

    await show("overview", 1440);
    const cards = await page.locator(".market-card").all();
    // Without the frame of the chosen market, the K-ETS
    await cards[1].evaluate((element) => delete element.dataset.selected);
    const sources = texts.routes.map(
      ([publisher, access], index) =>
        `<div class="source">${index === 0 ? FILE : WEB_PAGE}<div><h2>${publisher}</h2><p>${access}</p></div></div>`
    );
    const prices = [];
    for (const card of cards) prices.push(await shot(card));
    await cards[1].evaluate((element) => (element.dataset.selected = ""));
    await frame(
      "flow",
      "flow",
      look,
      `<div class="row">${sources.join("")}</div>${LINES}<div class="row">${prices.join("")}</div>`
    );

    await show("overview", 540);
    await tile("dates", "half", await shot(page.locator(".panel").nth(2)));
    await press(".tools button >> nth=1");
    await tile("alerts", "half warm", await shot(drawer.locator("ul.rows"), "open"));
    await page.keyboard.press("Escape");

    await show("prices", 1100);
    await tile("prices", "", await shot(page.locator(".panel").nth(1)));

    // Only the user guide has this one, and it has no dark pictures.
    if (look.theme === "light") {
      await show("sources", 1100);
      await tile("sources", "", await shot(page.locator(".panel").first()));
    }

    await show("drivers", 540);
    const reserve = page.locator(".driver-family .entry").nth(1);
    await reserve.locator("summary").dispatchEvent("click");
    await tile("drivers", "half", await shot(reserve, "open"));
    await tile("conditions", "half warm", await shot(page.locator(".panel").nth(1)));
  }
  console.log(`Saved the pictures in ${folder}.`);
} finally {
  await app.close();
  rmSync(profile, { recursive: true, maxRetries: 10, retryDelay: 100 });
}
