import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createLogger, homeFolderPattern } from "../electron/logger.js";

describe("homeFolderPattern", () => {
  const mask = (home, text) => text.replace(homeFolderPattern(home), "~");

  it.each([
    ["as Windows writes it", "C:\\Users\\Hong Gildong\\app.js", "~\\app.js"],
    ["in another case", "c:\\users\\HONG GILDONG\\app.js", "~\\app.js"],
    ["with slashes", "C:/Users/Hong Gildong/app.js", "~/app.js"],
    ["in JSON", '"C:\\\\Users\\\\Hong Gildong\\\\app.js"', '"~\\\\app.js"'],
    ["in an address", "file:///C:/Users/Hong%20Gildong/app.js", "file:///~/app.js"],
    ["in the short form", "C:\\Users\\HONGGI~1\\app.js", "~\\app.js"]
  ])("matches the home folder %s", (_, text, masked) => {
    expect(mask("C:\\Users\\Hong Gildong", text)).toBe(masked);
  });

  it("matches a Korean name, also in an address", () => {
    const home = "C:\\Users\\홍길동";
    expect(mask(home, "C:\\Users\\홍길동\\app.js")).toBe("~\\app.js");
    expect(mask(home, "file:///C:/Users/%ED%99%8D%EA%B8%B8%EB%8F%99/app.js")).toBe(
      "file:///~/app.js"
    );
  });

  it("matches a name with #, which is encoded in an address", () => {
    const home = "C:\\Users\\gildong#2";
    expect(mask(home, "C:\\Users\\gildong#2\\app.js")).toBe("~\\app.js");
    expect(mask(home, "file:///C:/Users/gildong%232/app.js")).toBe("file:///~/app.js");
  });

  it("matches the home folder of macOS and Linux", () => {
    expect(mask("/Users/gildong", "/Users/gildong/Library")).toBe("~/Library");
    expect(mask("/home/gildong", "/home/gildong/.config")).toBe("~/.config");
  });

  it("leaves other folders as they are", () => {
    const text = "C:\\Program Files\\C-Quant and D:\\Users\\Hong Gildong";
    expect(mask("C:\\Users\\Hong Gildong", text)).toBe(text);
  });
});

describe("createLogger", () => {
  let folder;
  let file;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "c-quant-"));
    file = path.join(folder, "logs", "cquant.log");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    fs.rmSync(folder, { recursive: true });
  });

  const open = (isVerbose = false) => createLogger({ folder: path.dirname(file), isVerbose });

  it("writes one line with time and level per message", () => {
    const logger = open();
    logger.info("C-Quant", "2.0.0");
    logger.warn("The first screen is late.");
    const [first, second] = fs.readFileSync(file, "utf8").split("\n");
    expect(first).toMatch(/^\d{4}-\d\d-\d\dT[\d:.]+Z \[info\] C-Quant 2\.0\.0$/);
    expect(second).toMatch(/ \[warn\] The first screen is late\.$/);
  });

  it("writes debug messages only when it is verbose", () => {
    open(false).debug("quiet");
    open(true).debug("detail");
    const text = fs.readFileSync(file, "utf8");
    expect(text).toContain("[debug] detail");
    expect(text).not.toContain("quiet");
  });

  it("hides the home folder in errors and objects as well", () => {
    vi.spyOn(os, "homedir").mockReturnValue("C:\\Users\\Hong Gildong");
    const page = "C:\\Users\\Hong Gildong\\index.html";
    open().error("Not found:", new Error(`ENOENT: ${page}`), { page });
    const text = fs.readFileSync(file, "utf8");
    expect(text).toContain("ENOENT: ~\\index.html");
    expect(text).not.toContain("Gildong");
  });

  it("keeps the newest five files", () => {
    const logger = open();
    const megabyte = "x".repeat(1024 * 1024);
    for (let number = 1; number <= 7; number += 1) logger.info(`part ${number}`, megabyte);

    const names = fs.readdirSync(path.dirname(file)).sort();
    expect(names).toEqual(["", ".1", ".2", ".3", ".4"].map((suffix) => `cquant.log${suffix}`));
    const parts = names.map((name) => {
      const text = fs.readFileSync(path.join(path.dirname(file), name), "utf8");
      return Number(/part (\d)/.exec(text)[1]);
    });
    expect(parts).toEqual([7, 6, 5, 4, 3]);
  });

  it("does not stop the app when the log cannot be written", () => {
    fs.writeFileSync(path.dirname(file), "a file in the place of the folder");
    expect(() => open().info("still running")).not.toThrow();
  });
});
