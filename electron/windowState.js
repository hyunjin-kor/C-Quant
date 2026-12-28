"use strict";

/** Place and size of the window, kept in <userData>/window-state.json. */

const fs = require("node:fs");

const MIN_WIDTH = 980;
const MIN_HEIGHT = 680;
const SAVE_DELAY_MS = 250;

/** When the limits exclude each other, the lower one wins. */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** Moves and shrinks bounds into the work area of a display. */
function fitInto({ x, y, width, height }, area) {
  const fittedWidth = clamp(width, MIN_WIDTH, area.width);
  const fittedHeight = clamp(height, MIN_HEIGHT, area.height);
  return {
    x: clamp(x, area.x, area.x + area.width - fittedWidth),
    y: clamp(y, area.y, area.y + area.height - fittedHeight),
    width: fittedWidth,
    height: fittedHeight
  };
}

function centredIn(area) {
  const width = clamp(area.width - 80, MIN_WIDTH, 1560);
  const height = clamp(area.height - 80, MIN_HEIGHT, 980);
  return {
    x: Math.round(area.x + (area.width - width) / 2),
    y: Math.round(area.y + (area.height - height) / 2),
    width,
    height
  };
}

/** The saved state, or null before the first one and for a damaged file. */
function readWindowState(filePath) {
  try {
    const { x, y, width, height, maximized } = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return [x, y, width, height].every(Number.isInteger)
      ? { x, y, width, height, maximized }
      : null;
  } catch {
    return null;
  }
}

/** Bounds for a new window: the saved ones, or centred ones, inside a display that exists. */
function startBounds(saved, screen) {
  const { workArea } = saved ? screen.getDisplayMatching(saved) : screen.getPrimaryDisplay();
  return fitInto(saved ?? centredIn(workArea), workArea);
}

function saveWindowState(window, filePath, logger) {
  // A minimized window does not tell whether it was maximized before.
  if (window.isMinimized()) return;
  const state = { ...window.getNormalBounds(), maximized: window.isMaximized() };
  try {
    fs.writeFileSync(filePath, JSON.stringify(state));
  } catch (error) {
    logger.warn("The place of the window was not saved:", error);
  }
}

/** Saves the state shortly after every change and when the window closes. */
function trackWindowState(window, filePath, logger) {
  let timer = null;
  const saveSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(saveWindowState, SAVE_DELAY_MS, window, filePath, logger);
  };
  window.on("resize", saveSoon);
  window.on("move", saveSoon);
  window.on("close", () => {
    clearTimeout(timer);
    saveWindowState(window, filePath, logger);
  });
}

module.exports = { MIN_WIDTH, MIN_HEIGHT, readWindowState, startBounds, trackWindowState };
