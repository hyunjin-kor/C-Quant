import { once } from "node:events";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test } from "./app";

test("the page can neither ask another host nor leave the app", async ({ start }) => {
  const requests: string[] = [];
  const server = http.createServer(({ url }, response) => {
    requests.push(url!);
    response.setHeader("Access-Control-Allow-Origin", "*").end("Another page");
  });
  await once(server.listen(0, "127.0.0.1"), "listening");
  const host = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const { page } = await start();
  await page.evaluate(async (host) => {
    const image = new Image();
    image.src = `${host}/image`;
    await Promise.allSettled([image.decode(), fetch(`${host}/data`)]);
    location.href = `${host}/page`;
  }, host);
  await expect(page.waitForURL(`${host}/page`, { timeout: 1000 })).rejects.toThrow("Timeout");

  // Shows that the server would have noticed the others.
  await fetch(`${host}/test`);
  expect(requests).toEqual(["/test"]);
  server.close();
});

test("web links open in the browser, and other links do not open", async ({ start }) => {
  const { app, page } = await start();
  const opened = await app.evaluateHandle(({ shell }) => {
    const urls: string[] = [];
    shell.openExternal = async (url) => {
      urls.push(url);
    };
    return urls;
  });

  await page.evaluate(() => {
    window.open("file:///C:/Windows/System32/calc.exe");
    window.open("ms-settings:");
  });
  await page.locator('[data-surface="sources"]').click();
  await page.getByRole("link", { name: "ICAP - ETS Map" }).click();
  await expect.poll(() => opened.jsonValue()).toEqual(["https://icapcarbonaction.com/en/ets"]);
  expect(app.windows()).toHaveLength(1);
});
