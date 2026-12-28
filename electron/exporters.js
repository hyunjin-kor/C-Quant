"use strict";

/** Saves the window as PDF and tables as CSV, at a place the user chooses. */

const fs = require("node:fs/promises");

function toCell(value) {
  let text = String(value ?? "");
  // A spreadsheet runs text that begins like this as a formula; signed numbers are fine.
  if (/^[=+\-@\t\r]/.test(text) && !Number.isFinite(Number(text))) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

const toCsv = (columns, rows) =>
  [columns, ...rows].map((cells) => cells.map(toCell).join(",")).join("\r\n");

function createExporters({ dialog, t }) {
  async function saveAs(window, { defaultName, name, extension }, render) {
    const { canceled, filePath } = await dialog.showSaveDialog(window, {
      // Without a folder the system opens the one that was used last.
      defaultPath: defaultName,
      filters: [
        { name, extensions: [extension] },
        { name: t("모든 파일", "All files"), extensions: ["*"] }
      ]
    });
    if (canceled) return { canceled };
    const content = await render();
    try {
      await fs.writeFile(filePath, content);
    } catch (error) {
      if (error.code !== "EBUSY") throw error;
      throw new Error(
        t(
          "파일이 다른 프로그램에서 열려 있습니다. 닫은 뒤 다시 내보내세요.",
          "The file is open in another program. Close it and export again."
        ),
        { cause: error }
      );
    }
    return { canceled, filePath };
  }

  return {
    exportCsv: (window, { defaultName, columns, rows }) =>
      saveAs(
        window,
        { defaultName, name: t("CSV 파일", "CSV file"), extension: "csv" },
        // Excel shows Korean text correctly only after a byte order mark.
        () => `\uFEFF${toCsv(columns, rows)}`
      ),
    exportPdf: (window, { defaultName }) =>
      saveAs(window, { defaultName, name: t("PDF 문서", "PDF document"), extension: "pdf" }, () =>
        // At full size the page would fall back to the layout for narrow windows.
        window.webContents.printToPDF({
          pageSize: "A4",
          landscape: true,
          printBackground: true,
          scale: 0.65
        })
      )
  };
}

module.exports = { createExporters, toCsv };
