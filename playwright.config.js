// playwright.config.js
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120000,
  use: {
    headless: false,
    channel: "chrome",         // ✅ IMPORTANT
    viewport: { width: 1280, height: 720 },
    screenshot: "off",
    video: "off",
  },
});