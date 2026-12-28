import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createExporters, toCsv } from "../electron/exporters.js";

const ko = (korean) => korean;
const en = (_, english) => english;

describe("toCsv", () => {
  const cell = (value) => toCsv(["name"], [[value]]).replace("name\r\n", "");

  it("puts the column names above the rows", () => {
    expect(toCsv(["date", "price"], [["2026-12-24", 33000]])).toBe(
      "date,price\r\n2026-12-24,33000"
    );
  });

  it("quotes cells with commas, quotes and line breaks", () => {
    expect(cell("Exchange, Seoul")).toBe('"Exchange, Seoul"');
    expect(cell('the "official" price')).toBe('"the ""official"" price"');
    expect(cell("first\nsecond")).toBe('"first\nsecond"');
  });

  it("leaves the cell of a missing value empty", () => {
    expect(toCsv(["open", "high", "low"], [[88.5, null, undefined]])).toBe(
      "open,high,low\r\n88.5,,"
    );
  });

  it("does not let a spreadsheet run a text as a formula", () => {
    expect(cell("=1+1")).toBe("'=1+1");
    expect(cell("+1+1")).toBe("'+1+1");
    expect(cell("-1+1")).toBe("'-1+1");
    expect(cell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(cell("\t=1+1")).toBe("'\t=1+1");
    expect(cell('=HYPERLINK("https://example.com","x")')).toBe(
      `"'=HYPERLINK(""https://example.com"",""x"")"`
    );
  });

  it("leaves numbers with a sign as they are", () => {
    expect([-1.25, "-1.25", "+3", -1e-7].map(cell)).toEqual(["-1.25", "-1.25", "+3", "-1e-7"]);
  });
});

describe("createExporters", () => {
  let folder;
  let filePath;
  const table = { defaultName: "prices.csv", columns: ["출처"], rows: [["한국거래소"]] };

  beforeEach(async () => {
    folder = await fs.mkdtemp(path.join(os.tmpdir(), "c-quant-"));
    filePath = path.join(folder, "chosen");
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await fs.rm(folder, { recursive: true });
  });

  /** The user picks `chosen` in the save dialog. */
  const exporters = (t, chosen = { canceled: false, filePath }) =>
    createExporters({ dialog: { showSaveDialog: async () => chosen }, t });

  it("proposes a name and the type of the file", async () => {
    const showSaveDialog = vi.fn(async () => ({ canceled: true, filePath: "" }));
    await createExporters({ dialog: { showSaveDialog }, t: ko }).exportCsv({}, table);
    const [, { defaultPath, filters }] = showSaveDialog.mock.lastCall;
    expect(defaultPath).toBe("prices.csv");
    expect(filters[0]).toEqual({ name: "CSV 파일", extensions: ["csv"] });
  });

  it("saves Korean text as UTF-8 with the mark that Excel needs", async () => {
    const result = await exporters(ko).exportCsv({}, table);
    expect(result).toEqual({ canceled: false, filePath });
    expect(await fs.readFile(filePath)).toEqual(Buffer.from("\uFEFF출처\r\n한국거래소"));
  });

  it("saves the printed page as PDF", async () => {
    const pdf = Buffer.from("%PDF-1.4");
    const window = { webContents: { printToPDF: async () => pdf } };
    await exporters(en).exportPdf(window, { defaultName: "overview.pdf" });
    expect(await fs.readFile(filePath)).toEqual(pdf);
  });

  it("neither prints nor writes when the user cancels the dialog", async () => {
    const window = { webContents: { printToPDF: vi.fn() } };
    const { exportPdf } = exporters(en, { canceled: true, filePath: "" });
    expect(await exportPdf(window, { defaultName: "overview.pdf" })).toEqual({ canceled: true });
    expect(window.webContents.printToPDF).not.toHaveBeenCalled();
    expect(await fs.readdir(folder)).toEqual([]);
  });

  it("says what to do when the file is open in another program", async () => {
    const busy = Object.assign(new Error("EBUSY: resource busy or locked"), { code: "EBUSY" });
    vi.spyOn(fs, "writeFile").mockRejectedValue(busy);
    await expect(exporters(ko).exportCsv({}, table)).rejects.toThrow(
      "파일이 다른 프로그램에서 열려 있습니다. 닫은 뒤 다시 내보내세요."
    );
    await expect(exporters(en).exportCsv({}, table)).rejects.toThrow(
      "The file is open in another program. Close it and export again."
    );
  });

  it("passes on every other reason why a file cannot be written", async () => {
    const missing = { canceled: false, filePath: path.join(folder, "missing", "prices.csv") };
    await expect(exporters(en, missing).exportCsv({}, table)).rejects.toThrow("ENOENT");
  });
});
