import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vite";

export default defineConfig({
  // The app opens dist/index.html from disk, so the paths in it have to be relative.
  base: "./",
  plugins: [react()],
  // electron/main.js loads the page from this port during development.
  server: { port: 5173, strictPort: true },
  build: {
    // The page only runs in the Chromium that comes with Electron.
    target: "esnext",
    // The licence texts of the packages in the bundle; package.json puts them next to the app.
    license: { fileName: "licenses.md" },
    // The size limits are in scripts/check-bundle-size.mjs.
    chunkSizeWarningLimit: 2000
  }
});
