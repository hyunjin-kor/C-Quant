import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readWindowState, startBounds, trackWindowState } from "../electron/windowState.js";

const DESK = { x: 0, y: 0, width: 1920, height: 1040 };
const SECOND = { x: 1920, y: 0, width: 2560, height: 1400 };

/** Like Electron, it takes the first display when there is none under the window. */
const screenWith = (...areas) => ({
  getPrimaryDisplay: () => ({ workArea: areas[0] }),
  getDisplayMatching: ({ x }) => ({
    workArea: areas.find((area) => x >= area.x && x < area.x + area.width) ?? areas[0]
  })
});

describe("startBounds", () => {
  const onSecond = { x: 2100, y: 120, width: 1280, height: 800, maximized: false };

  it("centres the window on the main display at the first start", () => {
    const bounds = startBounds(null, screenWith(DESK, SECOND));
    expect(bounds).toEqual({ x: 180, y: 40, width: 1560, height: 960 });
  });

  it("puts the window back where it was", () => {
    expect(startBounds(onSecond, screenWith(DESK, SECOND))).toEqual({
      x: 2100,
      y: 120,
      width: 1280,
      height: 800
    });
  });

  it("brings the window back into view when its display is gone", () => {
    const bounds = startBounds(onSecond, screenWith(DESK));
    expect(bounds).toEqual({ x: 640, y: 120, width: 1280, height: 800 });
  });

  it("shrinks a window that is larger than the display", () => {
    const large = { x: 1920, y: 0, width: 2560, height: 1400 };
    expect(startBounds(large, screenWith(DESK))).toEqual(DESK);
  });

  it("keeps the title bar in view on a display below the smallest window size", () => {
    const small = screenWith({ x: 0, y: 25, width: 800, height: 560 });
    const expected = { x: 0, y: 25, width: 980, height: 680 };
    expect(startBounds(null, small)).toEqual(expected);
    expect(startBounds(onSecond, small)).toEqual(expected);
  });
});

describe("saved state", () => {
  const normal = { x: 50, y: 60, width: 1100, height: 700 };
  let folder;
  let filePath;
  let window;

  beforeEach(() => {
    folder = fs.mkdtempSync(path.join(os.tmpdir(), "c-quant-"));
    filePath = path.join(folder, "window-state.json");
    window = Object.assign(new EventEmitter(), {
      getNormalBounds: () => normal,
      isMaximized: () => false,
      isMinimized: () => false
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    fs.rmSync(folder, { recursive: true });
  });

  it("is null before the first one and for a damaged file", () => {
    expect(readWindowState(filePath)).toBeNull();
    for (const damaged of ['{ "x": 1', "null", '{ "x": 1, "y": 2, "width": "wide" }']) {
      fs.writeFileSync(filePath, damaged);
      expect(readWindowState(filePath), damaged).toBeNull();
    }
  });

  it("is saved once the user has stopped moving the window", () => {
    vi.useFakeTimers();
    trackWindowState(window, filePath);
    window.emit("move");
    vi.advanceTimersByTime(200);
    window.emit("resize");
    vi.advanceTimersByTime(200);
    expect(readWindowState(filePath)).toBeNull();
    vi.advanceTimersByTime(200);
    expect(readWindowState(filePath)).toEqual({ ...normal, maximized: false });
  });

  it("holds the size before the window was maximized", () => {
    window.isMaximized = () => true;
    trackWindowState(window, filePath);
    window.emit("close");
    expect(readWindowState(filePath)).toEqual({ ...normal, maximized: true });
  });

  it("remembers a maximized window that was minimized at the end", () => {
    window.isMaximized = () => true;
    trackWindowState(window, filePath);
    window.emit("close");
    Object.assign(window, { isMaximized: () => false, isMinimized: () => true });
    window.emit("close");
    expect(readWindowState(filePath).maximized).toBe(true);
  });

  it("does not keep the window from closing when it cannot be saved", () => {
    const logger = { warn: vi.fn() };
    trackWindowState(window, path.join(folder, "missing", "window-state.json"), logger);
    window.emit("close");
    expect(logger.warn).toHaveBeenCalledOnce();
  });
});
