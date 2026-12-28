"use strict";

/** China: the newest notice on the carbon market from the list of the environment ministry (MEE). */

const { HOUR_MS, withCache, request } = require("./shared");

const LIST_URL = "https://www.mee.gov.cn/ywgz/ydqhbh/wsqtkz/";

function parseLatestNotice(html) {
  for (const [, date, href, title] of html.matchAll(
    /<li[^>]*>\s*<span class="date">([^<]+)<\/span>\s*<a href="([^"]+)"[^>]*>(.*?)<\/a>/g
  )) {
    const text = title.replace(/<[^>]+>/g, "").trim();
    if (/碳市场|碳排放权交易/.test(text)) {
      return { date: date.trim(), title: text, url: new URL(href, LIST_URL).href };
    }
  }
  throw new Error("The ministry's list has no notice on the carbon market.");
}

async function load() {
  const latest = await withCache("mee-notices", HOUR_MS, async () =>
    parseLatestNotice(await (await request(LIST_URL)).text())
  );
  return { latest };
}

module.exports = { source: { id: "mee-notices" }, load, parseLatestNotice };
