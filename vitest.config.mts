import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.{ts,tsx,js}"],
    coverage: {
      include: ["src/**/*.{ts,tsx}", "electron/**/*.js"],
      reporter: ["text", "html"]
    }
  }
});
