"use strict";

/**
 * One JSON file with user data.
 *
 * The file is read once. A change is on the disk before the call returns, so that it is
 * not lost when the app quits right after it. The old version stays in place until the
 * new one is complete.
 */

const fs = require("node:fs");
const path = require("node:path");

/** `parse` turns the stored JSON, or undefined for a missing file, into the content. */
function createJsonStore({ filePath, parse, logger }) {
  let content;

  function read() {
    let text;
    try {
      text = fs.readFileSync(filePath, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") return parse(undefined);
      throw error;
    }
    try {
      return parse(JSON.parse(text));
    } catch (error) {
      fs.renameSync(filePath, `${filePath}.corrupt`);
      const name = path.basename(filePath);
      logger.error(`${name} is damaged. It was renamed to ${name}.corrupt.`, error);
      return parse(undefined);
    }
  }

  function load() {
    content ??= read();
    return content;
  }

  /** Stores what `change` returns, unless that is the content it was given. */
  function update(change) {
    const next = change(load());
    if (next !== content) {
      const temporaryPath = `${filePath}.tmp`;
      fs.writeFileSync(temporaryPath, JSON.stringify(next, null, 2), { flush: true });
      fs.renameSync(temporaryPath, filePath);
      content = next;
    }
    return content;
  }

  return { load, update };
}

module.exports = { createJsonStore };
