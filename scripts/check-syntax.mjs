/**
 * Parses the scripts that neither the type checker nor the bundler looks at: the
 * Electron main process and the maintenance scripts. Exits with 1 on a syntax error.
 */
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");

const files = ["electron", "scripts"].flatMap((folder) =>
  readdirSync(path.join(root, folder), { recursive: true })
    .filter((name) => /\.m?js$/.test(name))
    .map((name) => path.join(folder, name))
);

const failed = files.filter((file) => {
  const { status } = spawnSync(process.execPath, ["--check", file], {
    cwd: root,
    stdio: "inherit"
  });
  return status !== 0;
});

console.log(`Checked ${files.length} scripts, ${failed.length} with syntax errors.`);
process.exitCode = failed.length > 0 ? 1 : 0;
