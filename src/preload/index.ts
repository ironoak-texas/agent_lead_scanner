import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";
import { IPC, type EngineEvent, type RendererApi } from "@shared/ipc";

// The ONLY surface the UI can use to reach the system. Keep it small and typed.
const api: RendererApi = {
  app: {
    info: () => ipcRenderer.invoke(IPC.appInfo),
    openExternal: (url) => ipcRenderer.invoke(IPC.openExternal, url),
  },
  config: {
    get: () => ipcRenderer.invoke(IPC.configGet),
    set: (patch) => ipcRenderer.invoke(IPC.configSet, patch),
  },
  engine: {
    start: () => ipcRenderer.invoke(IPC.engineCommand, "start"),
    pause: () => ipcRenderer.invoke(IPC.engineCommand, "pause"),
    resume: () => ipcRenderer.invoke(IPC.engineCommand, "resume"),
    stop: () => ipcRenderer.invoke(IPC.engineCommand, "stop"),
    getState: () => ipcRenderer.invoke(IPC.engineState),
    onEvent: (listener) => {
      const handler = (_e: IpcRendererEvent, event: EngineEvent) => listener(event);
      ipcRenderer.on(IPC.engineEvent, handler);
      return () => ipcRenderer.removeListener(IPC.engineEvent, handler);
    },
  },
};

contextBridge.exposeInMainWorld("api", api);
