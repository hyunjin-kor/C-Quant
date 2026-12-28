import { afterEach, describe, expect, it, vi } from "vitest";
import { withCache } from "../electron/cache.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("withCache", () => {
  it("loads a value again only when its lifetime is over", async () => {
    vi.useFakeTimers();
    const loader = vi.fn(async () => `load ${loader.mock.calls.length}`);
    expect(await withCache("lifetime", 1000, loader)).toBe("load 1");
    vi.advanceTimersByTime(999);
    expect(await withCache("lifetime", 1000, loader)).toBe("load 1");
    vi.advanceTimersByTime(1);
    expect(await withCache("lifetime", 1000, loader)).toBe("load 2");
  });

  it("counts the lifetime from the end of a load", async () => {
    vi.useFakeTimers();
    const loader = vi.fn(() => new Promise((resolve) => setTimeout(resolve, 5000, "slow")));
    const first = withCache("slow", 1000, loader);
    await vi.advanceTimersByTimeAsync(5500);
    expect(await first).toBe("slow");
    await withCache("slow", 1000, loader);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("keeps the values of different keys apart", async () => {
    expect(await withCache("one", 1000, async () => 1)).toBe(1);
    expect(await withCache("two", 1000, async () => 2)).toBe(2);
    expect(await withCache("one", 1000, async () => 3)).toBe(1);
  });

  it("lets parallel calls share one load", async () => {
    const loader = vi.fn(async () => "value");
    const calls = [1, 2, 3].map(() => withCache("parallel", 1000, loader));
    expect(await Promise.all(calls)).toEqual(["value", "value", "value"]);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("does not keep a failed load", async () => {
    const loader = vi.fn(async () => {
      if (loader.mock.calls.length === 1) throw new Error("boom");
      return "value";
    });
    await expect(withCache("failure", 1000, loader)).rejects.toThrow("boom");
    expect(await withCache("failure", 1000, loader)).toBe("value");
  });
});
