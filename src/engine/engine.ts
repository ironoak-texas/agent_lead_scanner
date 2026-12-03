import type { EngineEvent } from "@shared/ipc";
import type { AppSettings, AutomationStatus, EngineState, LogLevel } from "@shared/types";
import { pageDelay, sleep } from "./pacing";
import { getAdapter } from "./sources/registry";

type EngineSnapshot = Omit<EngineState, "engineOnline">;

class StopSignal extends Error {}

let seq = 0;
const eventId = () => `ev_${Date.now().toString(36)}_${(seq++).toString(36)}`;

/**
 * The automation state machine:
 *   idle --start--> running --pause--> paused --resume--> running
 *   running|paused --stop--> stopping --> idle
 * All heavy work happens here, isolated from the UI in a utilityProcess.
 */
export class Engine {
  private state: EngineSnapshot = {
    status: "idle",
    currentUrl: null,
    currentSource: null,
    pagesScanned: 0,
    sessionStartedAt: null,
  };
  private abort: AbortController | null = null;
  private resumeGate: { promise: Promise<void>; release: () => void } | null = null;
  private runPromise: Promise<void> | null = null;

  constructor(private readonly emit: (event: EngineEvent) => void) {}

  start(settings: AppSettings) {
    if (this.state.status !== "idle") {
      this.log("warning", `Ignored start: engine is ${this.state.status}`);
      return;
    }
    this.abort = new AbortController();
    this.update({ status: "running", pagesScanned: 0, sessionStartedAt: Date.now(), currentUrl: null, currentSource: null });
    this.log("success", "Automation started");
    this.runPromise = this.run(settings, this.abort.signal)
      .catch((err) => {
        if (!(err instanceof StopSignal)) this.log("error", `Run failed: ${errorMessage(err)}`);
      })
      .finally(() => this.finish());
  }

  pause() {
    if (this.state.status !== "running") return;
    let release!: () => void;
    const promise = new Promise<void>((r) => (release = r));
    this.resumeGate = { promise, release };
    this.update({ status: "paused" });
    this.log("warning", "Automation paused");
  }

  resume() {
    if (this.state.status !== "paused") return;
    this.openGate();
    this.update({ status: "running" });
    this.log("success", "Automation resumed");
  }

  async stop() {
    if (this.state.status === "idle" || this.state.status === "stopping") return;
    this.update({ status: "stopping" });
    this.abort?.abort();
    this.openGate();
    await this.runPromise;
  }

  async shutdown() {
    await this.stop();
  }

  // ---------------------------------------------------------------------------

  private async run(settings: AppSettings, signal: AbortSignal) {
    const sites = settings.sites.filter((s) => s.enabled);
    if (sites.length === 0) {
      this.log("warning", "No websites enabled. Turn one on in Settings.");
      return;
    }

    for (const site of sites) {
      const adapter = getAdapter(site.id);
      this.update({ currentSource: site.name });
      this.log("info", "Starting site", site.name);

      for (let pageNumber = 1; pageNumber <= settings.maxPagesPerSite; pageNumber++) {
        await this.checkpoint(signal);
        const result = await adapter.scanPage({
          site,
          pageNumber,
          settings,
          signal,
          log: (level, message) => this.log(level, message, site.name),
        });
        this.update({ currentUrl: result.url, pagesScanned: this.state.pagesScanned + 1 });
        if (result.listings.length) this.log("info", `Found ${result.listings.length} listings`, site.name);
        if (!result.hasMore) break;
        await sleep(pageDelay(settings.browserSpeed), signal);
      }
    }
    this.log("success", `Scan complete: ${this.state.pagesScanned} pages across ${sites.length} site(s)`);
  }

  /** Called between steps: throws on stop, waits while paused. */
  private async checkpoint(signal: AbortSignal) {
    if (signal.aborted) throw new StopSignal();
    if (this.resumeGate) await this.resumeGate.promise;
    if (signal.aborted) throw new StopSignal();
  }

  private finish() {
    const wasStopped = this.state.status === "stopping";
    this.openGate();
    this.abort = null;
    this.runPromise = null;
    this.update({ status: "idle", currentUrl: null, currentSource: null, sessionStartedAt: null });
    if (wasStopped) this.log("info", "Automation stopped");
  }

  private openGate() {
    this.resumeGate?.release();
    this.resumeGate = null;
  }

  private update(patch: Partial<EngineSnapshot>) {
    this.state = { ...this.state, ...patch };
    this.emit({ type: "state", state: this.state });
  }

  private log(level: LogLevel, message: string, source?: string) {
    this.emit({ type: "log", event: { id: eventId(), timestamp: Date.now(), level, message, source } });
  }

  get status(): AutomationStatus {
    return this.state.status;
  }
}

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : String(err);
}
