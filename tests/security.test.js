import { describe, expect, it } from "vitest";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { contentSecurityPolicy, isAppUrl, toWebUrl } from "../electron/security.js";

describe("isAppUrl", () => {
  const entryPath = path.resolve("dist/index.html");
  const entryUrl = pathToFileURL(entryPath).href;
  const devUrl = "http://localhost:5173/index.html";
  const packaged = { isDev: false, entryPath };
  const development = { isDev: true, entryPath };

  it("trusts only the built page in the packaged app", () => {
    expect(isAppUrl(entryUrl, packaged)).toBe(true);
    expect(isAppUrl(`${entryUrl}?a=1#prices`, packaged)).toBe(true);
    expect(isAppUrl(new URL("other.html", entryUrl).href, packaged)).toBe(false);
    expect(isAppUrl("https://example.com/dist/index.html", packaged)).toBe(false);
  });

  it("does not trust a page of the dev server in the packaged app", () => {
    expect(isAppUrl(devUrl, packaged)).toBe(false);
  });

  it("trusts only the dev server during development", () => {
    expect(isAppUrl(devUrl, development)).toBe(true);
    expect(isAppUrl("http://localhost:5174/index.html", development)).toBe(false);
    expect(isAppUrl("http://localhost.example.com:5173/", development)).toBe(false);
    expect(isAppUrl(entryUrl, development)).toBe(false);
  });

  it("does not trust a sender without a valid address", () => {
    for (const url of [undefined, "", "about:blank", "index.html"]) {
      expect(isAppUrl(url, packaged), url).toBe(false);
      expect(isAppUrl(url, development), url).toBe(false);
    }
  });

  it.runIf(process.platform === "win32")(
    "knows the page by either case of the drive letter",
    () => {
      const lowerCase = { isDev: false, entryPath: "c:\\C-Quant\\dist\\index.html" };
      expect(isAppUrl("file:///C:/C-Quant/dist/index.html", lowerCase)).toBe(true);
      expect(isAppUrl("file:///D:/C-Quant/dist/index.html", lowerCase)).toBe(false);
    }
  );
});

describe("toWebUrl", () => {
  it("accepts the address of a web page", () => {
    expect(toWebUrl("https://www.eex.com/en/")).toBe("https://www.eex.com/en/");
    expect(toWebUrl("http://example.com")).toBe("http://example.com/");
  });

  it.each([
    "file:///C:/Windows/System32/calc.exe",
    "ms-settings:notifications",
    "mailto:someone@example.com",
    "javascript:alert(1)",
    "www.eex.com"
  ])("refuses %s", (link) => {
    expect(() => toWebUrl(link)).toThrow();
  });
});

describe("contentSecurityPolicy", () => {
  const directives = (options) =>
    Object.fromEntries(
      contentSecurityPolicy(options)
        .split("; ")
        .map((directive) => directive.split(" "))
        .map(([name, ...sources]) => [name, sources])
    );

  it("names no outside host in the packaged app", () => {
    const sources = Object.values(directives({ isDev: false })).flat();
    expect(sources.filter((source) => !/^('[a-z-]+'|data:)$/.test(source))).toEqual([]);
  });

  it("allows only script files of the app itself in the packaged app", () => {
    const policy = directives({ isDev: false });
    expect(policy["script-src"] ?? policy["default-src"]).toEqual(["'self'"]);
  });

  it("allows the inline script and the web socket of Vite during development", () => {
    const policy = directives({ isDev: true });
    expect(policy["script-src"]).toContain("'unsafe-inline'");
    expect(policy["connect-src"]).toContain("ws://localhost:5173");
  });
});
