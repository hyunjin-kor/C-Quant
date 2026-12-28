"use strict";

/**
 * Log of the main process: <userData>/logs/cquant.log and up to four older files.
 *
 * The home folder is written as "~", so that a log can be shared without the user's name.
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { inspect } = require("node:util");

const MAX_BYTES = 1024 * 1024;
const OLDER_FILES = 4;

/**
 * Matches a home folder in every spelling: any case, slashes in both directions, doubled
 * backslashes from JSON, URL encoding, and the short Windows form (C:\Users\LONGNA~1).
 */
function homeFolderPattern(home) {
  const folders = home.split(/[\\/]/);
  const user = folders.pop();
  const spellings = (name) => [name, encodeURI(name).replaceAll("#", "%23")].map(RegExp.escape);
  return new RegExp(
    [
      ...folders.map((name) => `(?:${spellings(name).join("|")})`),
      `(?:${[...spellings(user), "[^\\\\/]{1,6}~\\d"].join("|")})`
    ].join("[\\\\/]+"),
    "gi"
  );
}

const toText = (part) =>
  typeof part === "string" ? part : inspect(part, { breakLength: Infinity });

function createLogger({ folder, isVerbose }) {
  const filePath = path.join(folder, "cquant.log");
  const homeFolder = homeFolderPattern(os.homedir());

  function rotate() {
    for (let age = OLDER_FILES - 1; age >= 0; age -= 1) {
      const file = age === 0 ? filePath : `${filePath}.${age}`;
      if (fs.existsSync(file)) fs.renameSync(file, `${filePath}.${age + 1}`);
    }
  }

  function write(level, parts) {
    const text = parts.map(toText).join(" ").replace(homeFolder, "~");
    const line = `${new Date().toISOString()} [${level}] ${text}`;
    if (level === "warn" || level === "error") console.error(line);
    try {
      fs.mkdirSync(folder, { recursive: true });
      if (fs.existsSync(filePath) && fs.statSync(filePath).size > MAX_BYTES) rotate();
      fs.appendFileSync(filePath, `${line}\n`);
    } catch (error) {
      // The app must go on without a log, for example when the disk is full.
      console.error("The log file cannot be written:", error.message);
    }
  }

  return {
    debug: (...parts) => {
      if (isVerbose) write("debug", parts);
    },
    info: (...parts) => write("info", parts),
    warn: (...parts) => write("warn", parts),
    error: (...parts) => write("error", parts)
  };
}

module.exports = { createLogger, homeFolderPattern };
