import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  // The windows would take the keyboard focus from each other.
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["github"]] : "list"
});
