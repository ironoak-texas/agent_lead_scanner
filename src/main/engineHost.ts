import { utilityProcess, type UtilityProcess } from "electron";
import { join } from "node:path";
import type { EngineCommand, EngineEvent } from "@shared/ipc";
import type { EngineState } from "@shared/types";

type Listener = (event: EngineEvent) => void;

const IDLE_STATE: Omit<EngineState, "engineOnline"> = {
  status: "idle",
  currentUrl: null,
  currentSource: null,
  pagesScanned: 0,
  sessionStartedAt: null,
};

/**
 * Owns the automation engine utilityProcess: spawns it, restarts it after a crash,
 * relays commands in and events out, and keeps a state snapshot for the UI.
 */
export class EngineHost {
  private child: UtilityProcess | null = null;
  private listeners = new Set<Listener>();
  private state = { ...IDLE_STATE };
  private online = false;
  private shuttingDown = false;
  private restarts = 0;

  start() {
    const entry = join(__dirname, "engine.js");
    const child = utilityProcess.fork(entry, [], {
      serviceName: "Lead Hunter Engine",
      stdio: "pipe",
    });
    this.child = child;

    child.stdout?.on("data", (d: Buffer) => process.stdout.write(`[engine] ${d}`));
    child.stderr?.on("data", (d: Buffer) => process.stderr.write(`[engine] ${d}`));

    child.on("message", (event: EngineEvent) => {
      if (event.type === "ready") {
        this.online = true;
        this.restarts = 0;
      }
      if (event.type === "state") this.state = event.state;
      this.emit(event);
    });

    child.on("exit", (code) => {
      this.online = false;
      this.child = null;
      this.state = { ...IDLE_STATE };
      this.emit({ type: "state", state: this.state });
      if (this.shuttingDown) return;
      this.emit({ type: "error", message: `Engine stopped unexpectedly (code ${code}). Restarting…` });
      // Back off on repeated crashes.
      const delay = Math.min(30_000, 1000 * 2 ** this.restarts++);
      setTimeout(() => !this.shuttingDown && this.start(), delay);
    });
  }

  send(command: EngineCommand) {
    if (!this.child) {
      this.emit({ type: "error", message: "Engine is not running yet." });
      return;
    }
    this.child.postMessage(command);
  }

  getState(): EngineState {
    return { ...this.state, engineOnline: this.online };
  }

  onEvent(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Graceful shutdown: let the engine close its browser, then force-kill if needed. */
  async shutdown(timeoutMs = 4000) {
    this.shuttingDown = true;
    const child = this.child;
    if (!child) return;
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        child.kill();
        resolve();
      }, timeoutMs);
      child.once("exit", () => {
        clearTimeout(timer);
        resolve();
      });
      child.postMessage({ type: "shutdown" } satisfies EngineCommand);
    });
  }

  private emit(event: EngineEvent) {
    for (const l of this.listeners) l(event);
  }
}
