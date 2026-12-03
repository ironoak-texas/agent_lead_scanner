import { app, BrowserWindow, ipcMain, shell, type BrowserWindowConstructorOptions } from "electron";
import { join } from "node:path";
import { IPC, type EngineUiCommand } from "@shared/ipc";
import type { AppConfig, AppInfo } from "@shared/types";
import { ConfigStore } from "./configStore";
import { EngineHost } from "./engineHost";

const isMac = process.platform === "darwin";
const isWin = process.platform === "win32";
const isDev = !app.isPackaged;

app.setName("Marketing Lead Hunter");

// Tests (and power users) can isolate all app data in a separate folder.
if (process.env.LEAD_HUNTER_USER_DATA) {
  app.setPath("userData", process.env.LEAD_HUNTER_USER_DATA);
}

// One instance only: a second launch focuses the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let mainWindow: BrowserWindow | null = null;
let config: ConfigStore;
const engine = new EngineHost();

function platformWindowOptions(): BrowserWindowConstructorOptions {
  if (isMac) {
    // Native macOS look: inset traffic lights over a translucent sidebar.
    return {
      titleBarStyle: "hiddenInset",
      trafficLightPosition: { x: 18, y: 18 },
      vibrancy: "sidebar",
      visualEffectState: "active",
      backgroundColor: "#00000000",
    };
  }
  if (isWin) {
    // Frameless look with native Windows caption buttons drawn over our UI.
    return {
      titleBarStyle: "hidden",
      titleBarOverlay: { color: "#161618", symbolColor: "#f2f2f7", height: 36 },
      backgroundColor: "#161618",
    };
  }
  return { backgroundColor: "#161618" };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    title: "Marketing Lead Hunter",
    ...platformWindowOptions(),
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  mainWindow.once("ready-to-show", () => mainWindow?.show());

  // Security: the UI never navigates away or opens new Electron windows.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternalSafe(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (e, url) => {
    if (url !== mainWindow?.webContents.getURL()) e.preventDefault();
  });

  if (isDev && process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }

  mainWindow.on("closed", () => (mainWindow = null));
}

function openExternalSafe(url: string) {
  try {
    const { protocol } = new URL(url);
    if (protocol === "http:" || protocol === "https:") return shell.openExternal(url);
  } catch {
    /* invalid URL */
  }
  return Promise.resolve();
}

function registerIpc() {
  ipcMain.handle(IPC.appInfo, (): AppInfo => ({
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
    userDataPath: app.getPath("userData"),
  }));

  ipcMain.handle(IPC.openExternal, (_e, url: string) => openExternalSafe(String(url)));

  ipcMain.handle(IPC.configGet, () => config.get());
  ipcMain.handle(IPC.configSet, (_e, patch: Partial<AppConfig>) => config.set(patch));

  ipcMain.handle(IPC.engineState, () => engine.getState());
  ipcMain.handle(IPC.engineCommand, (_e, command: EngineUiCommand) => {
    switch (command) {
      case "start":
        // Main attaches the authoritative, persisted settings.
        return engine.send({ type: "start", settings: config.get().settings });
      case "pause":
      case "resume":
      case "stop":
        return engine.send({ type: command });
      default:
        throw new Error(`Unknown engine command: ${String(command)}`);
    }
  });

  // Fan engine events out to the UI.
  engine.onEvent((event) => {
    mainWindow?.webContents.send(IPC.engineEvent, event);
  });
}

app.on("second-instance", () => {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
});

app.whenReady().then(() => {
  config = new ConfigStore();
  registerIpc();
  engine.start();
  createWindow();

  // macOS: re-create the window when the dock icon is clicked.
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// macOS apps stay alive with no windows; elsewhere, closing the window quits.
app.on("window-all-closed", () => {
  if (!isMac) app.quit();
});

let quitting = false;
app.on("before-quit", (e) => {
  if (quitting) return;
  e.preventDefault();
  quitting = true;
  engine.shutdown().finally(() => app.quit());
});
