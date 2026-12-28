"use strict";

const { Menu, nativeImage, Tray } = require("electron");

function createTray({ iconPath, t, onOpen, onQuit }) {
  const isWindows = process.platform === "win32";
  let tray = null;

  return {
    isShown: () => tray !== null,

    /** Shows the icon with its menu in the current language, or takes it away. */
    update(isWanted) {
      if (!isWanted) {
        tray?.destroy();
        tray = null;
        return;
      }
      if (!tray) {
        // Windows takes the size that fits from the icon file.
        tray = new Tray(
          isWindows ? iconPath : nativeImage.createFromPath(iconPath).resize({ height: 16 })
        );
        tray.setToolTip("C-Quant");
        // On macOS a click opens the menu.
        if (process.platform !== "darwin") tray.on("click", onOpen);
      }
      tray.setContextMenu(
        Menu.buildFromTemplate([
          { label: t("C-Quant 열기", "Open C-Quant"), click: onOpen },
          { type: "separator" },
          { label: t("종료", "Quit"), click: onQuit }
        ])
      );
    }
  };
}

module.exports = { createTray };
