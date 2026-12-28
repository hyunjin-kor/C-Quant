import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createSavedViews, MAX_VIEWS } from "../electron/savedViews.js";

let folder;
let filePath;

beforeEach(async () => {
  folder = await fs.mkdtemp(path.join(os.tmpdir(), "c-quant-"));
  filePath = path.join(folder, "watchlist.json");
});

afterEach(() => fs.rm(folder, { recursive: true }));

const open = (t = (_, english) => english) => createSavedViews({ filePath, t });
const store = (items) => fs.writeFile(filePath, JSON.stringify({ version: 1, items }));
const view = (id, more) => ({
  id,
  marketId: "k-ets",
  surface: "overview",
  createdAt: "2026-12-24T09:00:00.000Z",
  ...more
});

describe("createSavedViews", () => {
  it("reads the views of version 1.10, which had a label", async () => {
    const pinned = view("a", { surface: "desk", quoteId: "krbn-proxy" });
    await store([{ ...pinned, label: "K-ETS desk" }]);
    expect(await open().load()).toEqual([pinned]);
  });

  it("leaves out entries that name no market or no screen", async () => {
    await store([view("a", { marketId: "" }), view("b", { surface: undefined }), view("c")]);
    expect(await open().load()).toEqual([view("c")]);
  });

  it("refuses to add a view that names no market", async () => {
    await expect(open().add(view("a", { marketId: "" }))).rejects.toThrow("not valid");
  });

  it("puts a new view last and replaces the one with the same id", async () => {
    const views = open();
    await views.add(view("a"));
    await views.add(view("b"));
    const changed = view("a", { surface: "prices", quoteId: "krbn-proxy" });
    expect(await views.add(changed)).toEqual([view("b"), changed]);
    expect(await open().load()).toEqual([view("b"), changed]);
  });

  it("deletes the view with the given id", async () => {
    await store([view("a"), view("b")]);
    expect(await open().remove("a")).toEqual([view("b")]);
    expect(await open().load()).toEqual([view("b")]);
  });

  it("reports that the list is full instead of dropping a view", async () => {
    const full = Array.from({ length: MAX_VIEWS }, (_, i) => view(`view-${i}`));
    await store(full);
    const views = open();
    await expect(views.add(view("new"))).rejects.toThrow("You can save up to 64 views.");
    await expect(open((korean) => korean).add(view("new"))).rejects.toThrow(
      "화면은 64개까지 저장할 수 있습니다."
    );
    expect(await open().load()).toEqual(full);

    const changed = view("view-0", { surface: "prices" });
    expect(await views.add(changed)).toEqual([...full.slice(1), changed]);
  });
});
