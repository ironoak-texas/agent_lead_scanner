// End-to-end smoke test: launches the REAL built Electron app (main + preload +
// engine utilityProcess + renderer) with an isolated data folder.
// Run with: pnpm test:e2e   (builds first)
import { test, expect, _electron as electron, type ElectronApplication, type Page } from "@playwright/test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const shotDir = process.env.SCREENSHOT_DIR;
let app: ElectronApplication;
let page: Page;
let userData: string;

const shot = (name: string) => (shotDir ? page.screenshot({ path: join(shotDir, `${name}.png`) }) : undefined);
const nav = (label: string) => page.locator(".nav-item", { hasText: label }).click();
const headerStatus = () => page.locator(".page-header .status-pill");

test.beforeAll(async () => {
  userData = mkdtempSync(join(tmpdir(), "lead-hunter-e2e-"));
  // Some hosts (e.g. editors built on Electron) export ELECTRON_RUN_AS_NODE, which
  // turns Electron into plain Node. Strip it so the real app launches.
  const env = { ...process.env, LEAD_HUNTER_USER_DATA: userData } as Record<string, string>;
  delete env.ELECTRON_RUN_AS_NODE;
  app = await electron.launch({ args: ["."], env });
  page = await app.firstWindow();
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.waitForSelector(".page-header");
});

test.afterAll(async () => {
  await app?.close();
  rmSync(userData, { recursive: true, force: true });
});

test("renderer is sandboxed and only sees window.api", async () => {
  const exposed = await page.evaluate(() => ({
    api: typeof window.api,
    engine: typeof window.api?.engine?.start,
    require: typeof (globalThis as { require?: unknown }).require,
    process: typeof (globalThis as { process?: unknown }).process,
  }));
  expect(exposed).toEqual({ api: "object", engine: "function", require: "undefined", process: "undefined" });
});

test("app info comes from the main process", async () => {
  const info = await page.evaluate(() => window.api.app.info());
  expect(info.name).toBe("Marketing Lead Hunter");
  expect(info.userDataPath).toBe(userData);
  await expect(page.locator(".app-footer")).toContainText("Electron");
});

test("settings persist to config.json via main", async () => {
  await nav("Settings");
  await page.locator(".speed-option", { hasText: "Fast" }).click();
  await page.locator(".field", { hasText: "Pages per website" }).locator("input[type=range]").fill("2");
  await expect(page.locator(".speed-option.active")).toContainText("Fast");
  await shot("6_settings");
  await expect
    .poll(() => JSON.parse(readFileSync(join(userData, "config.json"), "utf8")).settings)
    .toMatchObject({ browserSpeed: "fast", maxPagesPerSite: 2 });
});

test("engine runs a full session: start, pause, resume, complete", async () => {
  await nav("Dashboard");
  const startBtn = page.getByRole("button", { name: "Start" });
  await expect(startBtn).toBeEnabled({ timeout: 10_000 }); // engine online
  await startBtn.click();
  await expect(headerStatus()).toHaveText("Running");
  await expect(page.locator(".activity-log li", { hasText: "[dry run]" }).first()).toBeVisible();
  await shot("1_dashboard_running");

  await page.getByRole("button", { name: "Pause" }).click();
  await expect(headerStatus()).toHaveText("Paused");
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(headerStatus()).toHaveText("Running");

  await expect(page.locator(".activity-log li", { hasText: "Scan complete" })).toBeVisible({ timeout: 20_000 });
  await expect(headerStatus()).toHaveText("Idle");
  await expect(page.locator(".stat", { hasText: "Pages scanned" }).locator(".stat-value")).toHaveText("2");
});

test("stop interrupts a running session", async () => {
  await page.getByRole("button", { name: "Start" }).click();
  await expect(headerStatus()).toHaveText("Running");
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.locator(".activity-log li", { hasText: "Automation stopped" })).toBeVisible();
  await expect(headerStatus()).toHaveText("Idle");
});

test("all pages render", async () => {
  for (const [label, file] of [
    ["Browser", "2_browser"],
    ["Keywords", "3_keywords"],
    ["Lead Feed", "4_leads"],
    ["Telegram", "5_telegram"],
  ] as const) {
    await nav(label);
    await expect(page.locator(".page-header h1")).toBeVisible();
    await page.waitForTimeout(250); // let the page fade-in finish before the screenshot
    await shot(file);
  }
});
