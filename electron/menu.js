"use strict";

const { app, Menu } = require("electron");

/**
 * Menu of the window; Windows and Linux show it when Alt is pressed. The page itself uses
 * Ctrl+K, Ctrl+F, Ctrl+R and F5, so none of them may appear here.
 */
function setApplicationMenu(t) {
  const isMac = process.platform === "darwin";
  const template = [
    ...(isMac ? [{ role: "appMenu" }] : []),
    {
      label: t("파일", "File"),
      submenu: [
        isMac
          ? { role: "close", label: t("창 닫기", "Close window") }
          : { role: "quit", label: t("종료", "Quit") }
      ]
    },
    {
      label: t("편집", "Edit"),
      submenu: [
        { role: "undo", label: t("실행 취소", "Undo") },
        { role: "redo", label: t("다시 실행", "Redo") },
        { type: "separator" },
        { role: "cut", label: t("잘라내기", "Cut") },
        { role: "copy", label: t("복사", "Copy") },
        { role: "paste", label: t("붙여넣기", "Paste") },
        { role: "selectAll", label: t("모두 선택", "Select all") }
      ]
    },
    {
      label: t("보기", "View"),
      submenu: [
        // The usual "Ctrl and plus" would also need the Shift key.
        { role: "zoomIn", label: t("확대", "Zoom in"), accelerator: "CommandOrControl+=" },
        { role: "zoomOut", label: t("축소", "Zoom out") },
        { role: "resetZoom", label: t("원래 크기", "Actual size") },
        ...(app.isPackaged
          ? []
          : [{ type: "separator" }, { role: "forceReload" }, { role: "toggleDevTools" }])
      ]
    },
    ...(isMac ? [{ role: "windowMenu", label: t("윈도우", "Window") }] : [])
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

module.exports = { setApplicationMenu };
