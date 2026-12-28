import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createJsonStore } from "../electron/jsonStore.js";

let folder;
let filePath;
let logger;

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "c-quant-"));
  filePath = path.join(folder, "numbers.json");
  logger = { error: vi.fn() };
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(folder, { recursive: true });
});

/** A list of numbers, read from the file as if the app had just been started. */
const open = () => createJsonStore({ filePath, parse: (stored = []) => [...stored], logger });

describe("createJsonStore", () => {
  it("starts empty without a file", () => {
    expect(open().load()).toEqual([]);
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("has each change on the disk when the call returns", () => {
    const store = open();
    expect(store.update((list) => [...list, 1])).toEqual([1]);
    expect(open().load()).toEqual([1]);
    store.update((list) => [...list, 2]);
    expect(open().load()).toEqual([1, 2]);
  });

  it.each([
    ["is cut off", "[1, 2"],
    ["has other content", '{ "version": 9 }']
  ])("puts a file aside that %s, and says so in the log", (_, damaged) => {
    fs.writeFileSync(filePath, damaged);
    const store = open();
    expect(store.load()).toEqual([]);
    expect(logger.error.mock.lastCall[0]).toContain("numbers.json.corrupt");

    store.update(() => [3]);
    expect(fs.readFileSync(`${filePath}.corrupt`, "utf8")).toBe(damaged);
    expect(open().load()).toEqual([3]);
  });

  it("changes neither the file nor the content when the disk is full", () => {
    const store = open();
    store.update(() => [1]);

    const { writeFileSync } = fs;
    vi.spyOn(fs, "writeFileSync").mockImplementationOnce((file, text) => {
      writeFileSync(file, text.slice(0, 3));
      throw new Error("ENOSPC: no space left on device");
    });
    expect(() => store.update((list) => [...list, 2])).toThrow("no space left");
    expect(store.load()).toEqual([1]);
    expect(open().load()).toEqual([1]);

    store.update((list) => [...list, 3]);
    expect(open().load()).toEqual([1, 3]);
  });

  it("does not take a file that another program has locked for an empty one", () => {
    fs.writeFileSync(filePath, "[1]");
    const locked = Object.assign(new Error("EBUSY: resource busy or locked"), { code: "EBUSY" });
    vi.spyOn(fs, "readFileSync").mockImplementationOnce(() => {
      throw locked;
    });
    const store = open();
    expect(() => store.update((list) => [...list, 2])).toThrow("EBUSY");
    expect(store.update((list) => [...list, 2])).toEqual([1, 2]);
  });

  it("writes nothing when nothing has changed", () => {
    open().update((list) => list);
    expect(fs.readdirSync(folder)).toEqual([]);
  });
});
