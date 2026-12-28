import { describe, it, expect } from "vitest";
import { catalystEventLog } from "../src/data/catalystEventLog";
import { catalystScenarios } from "../src/data/catalystScenarios";
import { marketProfiles } from "../src/data/markets";
import { materialsResearch } from "../src/data/materialsResearch";
import type { Localized } from "../src/types";

/** Every { ko, en } pair inside a data structure, with the path that leads to it. */
function localizedTexts(value: unknown, path = ""): Array<[string, Localized]> {
  if (!value || typeof value !== "object") return [];
  if ("ko" in value && "en" in value) return [[path, value as Localized]];
  return Object.entries(value).flatMap(([key, child]) => localizedTexts(child, `${path}.${key}`));
}

const HANGUL = /[가-힣]/;

describe.each([
  ["events", catalystEventLog],
  ["scenarios", catalystScenarios],
  ["market profiles", marketProfiles],
  ["technologies", materialsResearch]
])("%s", (_name, data) => {
  const texts = localizedTexts(data);

  it("has Korean text in Korean and English text without Hangul", () => {
    expect(texts.length).toBeGreaterThan(0);
    for (const [path, { ko, en }] of texts) {
      expect(ko, path).toMatch(HANGUL);
      expect(en, path).not.toMatch(HANGUL);
      expect(en.trim(), path).not.toBe("");
    }
  });
});
