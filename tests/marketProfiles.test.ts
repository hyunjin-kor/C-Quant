import { describe, expect, it } from "vitest";
import { marketProfiles } from "../src/data/markets";

describe.each(Object.entries(marketProfiles))("%s", (_marketId, { facts, drivers }) => {
  it("has facts and drivers, each driver id once", () => {
    expect(facts.length).toBeGreaterThan(0);
    const ids = drivers.map((driver) => driver.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("backs every statement with a dated https source", () => {
    const sources = [
      ...facts.map(({ text, source }) => ({ name: text.en, sources: [source] })),
      ...drivers.map(({ id, sources: links }) => ({ name: id, sources: links }))
    ];
    for (const { name, sources: links } of sources) {
      expect(links.length, name).toBeGreaterThan(0);
      for (const { url, accessed } of links) {
        expect(url, name).toMatch(/^https:\/\//);
        expect(accessed, name).toMatch(/^\d{4}-\d\d-\d\d$/);
      }
    }
  });
});
