/**
 * Keeps the built page small. When it has to grow, raise the limit in the same commit.
 * Run "npm run build" first.
 */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

const BUDGETS = [
  { name: "JavaScript", files: /\.js$/, limitKb: 1000 },
  { name: "CSS", files: /\.css$/, limitKb: 80 },
  { name: "Fonts", files: /\.woff2?$/, limitKb: 2400 }
];

const folder = path.join(import.meta.dirname, "..", "dist", "assets");
const assets = readdirSync(folder).map((name) => ({
  name,
  bytes: statSync(path.join(folder, name)).size
}));

for (const { name, files, limitKb } of BUDGETS) {
  const matching = assets.filter((asset) => files.test(asset.name));
  const kb = Math.ceil(matching.reduce((sum, asset) => sum + asset.bytes, 0) / 1024);
  const ok = matching.length > 0 && kb <= limitKb;
  console.log(
    `${ok ? "ok    " : "FAILED"} ${name}: ${kb} KB in ${matching.length} files, limit ${limitKb} KB`
  );
  if (!ok) process.exitCode = 1;
}
