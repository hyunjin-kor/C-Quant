"use strict";

/** Which pages and links are trusted, and the Content-Security-Policy of the window. */

const path = require("node:path");
const { fileURLToPath } = require("node:url");

const DEV_SERVER_ORIGIN = "http://localhost:5173";

/** The page of the app: the dev server in development, otherwise the file `entryPath`. */
function isAppUrl(url, { isDev, entryPath }) {
  try {
    const { origin, protocol } = new URL(url);
    if (isDev) return origin === DEV_SERVER_ORIGIN;
    // On Windows path.relative ignores case, as the file system does.
    return protocol === "file:" && path.relative(entryPath, fileURLToPath(url)) === "";
  } catch {
    return false;
  }
}

/** The address of a web page. Other links could start programs, so they are refused. */
function toWebUrl(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`Only web pages can be opened, not ${url.protocol} links.`);
  }
  return url.href;
}

/** The page asks no other host for anything; the main process loads all data. */
function contentSecurityPolicy({ isDev }) {
  return [
    "default-src 'self'",
    // The chart library writes a style element of its own.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    // Vite starts its hot reload with an inline script and a web socket.
    ...(isDev
      ? [
          "script-src 'self' 'unsafe-inline'",
          `connect-src 'self' ${DEV_SERVER_ORIGIN.replace("http", "ws")}`
        ]
      : [])
  ].join("; ");
}

module.exports = { DEV_SERVER_ORIGIN, contentSecurityPolicy, isAppUrl, toWebUrl };
