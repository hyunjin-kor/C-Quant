/**
 * Finds text that a wrong encoding has damaged, which happens easily when a tool on
 * Korean Windows reads UTF-8 as CP949. Prints every damaged line and exits with 1.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");

// In CP949, the first two bytes of a Hangul syllable in UTF-8 are one of these Hanja.
// Other Chinese characters may stand next to Hangul, for example in names of sources.
const cp949 = new TextDecoder("euc-kr");
let hanja = "占";
for (let first = 0xea; first <= 0xed; first++) {
  for (let second = 0xa1; second <= 0xbf; second++) {
    hanja += cp949.decode(Uint8Array.of(first, second));
  }
}

const SIGNS = [
  ["byte order mark", /^\uFEFF/],
  ["replacement character", /\uFFFD/],
  ["Hanja in Hangul", new RegExp(`[가-힣][${hanja}]|[${hanja}][가-힣]`)],
  ["question mark in Hangul", /[가-힣]\?[가-힣]/],
  ["UTF-8 shown as Latin-1", /[\u0080-\u009F]|[ÂÃâêëìí][\u00A0-\u00BF€‚ƒ„…†‡ˆ‰Š‹Œ‘’“”•–—˜™š›œžŸ]/]
];

const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const problems = [];

const files = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  {
    cwd: root,
    encoding: "utf8"
  }
)
  .split("\0")
  .filter((file) => file && !/\.(png|ico)$/.test(file) && existsSync(path.join(root, file)));

for (const file of files) {
  let text;
  try {
    text = utf8.decode(readFileSync(path.join(root, file)));
  } catch {
    problems.push(`${file}: not UTF-8`);
    continue;
  }
  text.split("\n").forEach((line, index) => {
    for (const [name, sign] of SIGNS) {
      if (sign.test(line))
        problems.push(`${file}:${index + 1}: ${name}: ${line.trim().slice(0, 100)}`);
    }
  });
}

problems.forEach((problem) => console.error(problem));
console.log(`Checked ${files.length} files, ${problems.length} problems.`);
process.exitCode = problems.length > 0 ? 1 : 0;
