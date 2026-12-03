// Typed contract for every message that crosses a process boundary.
//   renderer <-> main     : Electron IPC (ipcRenderer.invoke / webContents.send)
//   main     <-> engine   : utilityProcess MessagePort
// Adding a capability = add it here first, then implement on both sides.

import type { ActivityEvent, AppConfig, AppInfo, AppSettings, EngineState, Lead } from "./types";

/** IPC channel names (renderer <-> main). */
export const IPC = {
  appInfo: "app:info",
  openExternal: "app:open-external",
  configGet: "config:get",
  configSet: "config:set",
  engineCommand: "engine:command",
  engineState: "engine:state",
  engineEvent: "engine:event",
} as const;

/** Commands main sends to the engine. */
export type EngineCommand =
  | { type: "start"; settings: AppSettings }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "stop" }
  | { type: "shutdown" };

/** Events the engine emits; main forwards them to the renderer. */
export type EngineEvent =
  | { type: "ready" }
  | { type: "state"; state: Omit<EngineState, "engineOnline"> }
  | { type: "log"; event: ActivityEvent }
  | { type: "lead"; lead: Lead }
  | { type: "error"; message: string };

/** The API exposed to the renderer as `window.api` by the preload script. */
export interface RendererApi {
  app: {
    info(): Promise<AppInfo>;
    /** Opens http(s) URLs in the user's default browser. */
    openExternal(url: string): Promise<void>;
  };
  config: {
    get(): Promise<AppConfig>;
    set(patch: Partial<AppConfig>): Promise<AppConfig>;
  };
  engine: {
    start(): Promise<void>;
    pause(): Promise<void>;
    resume(): Promise<void>;
    stop(): Promise<void>;
    getState(): Promise<EngineState>;
    /** Subscribe to engine events. Returns an unsubscribe function. */
    onEvent(listener: (event: EngineEvent) => void): () => void;
  };
}

/** Renderer-originated engine commands (settings are attached by main). */
export type EngineUiCommand = "start" | "pause" | "resume" | "stop";
