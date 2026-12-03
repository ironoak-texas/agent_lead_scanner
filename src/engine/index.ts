// Entry point of the automation engine. Runs inside an Electron utilityProcess,
// fully separate from the UI, and talks to the main process over parentPort.
import type { EngineCommand, EngineEvent } from "@shared/ipc";
import { Engine } from "./engine";

const port = process.parentPort;
if (!port) {
  console.error("Engine must be launched as an Electron utilityProcess.");
  process.exit(1);
}

const emit = (event: EngineEvent) => port.postMessage(event);
const engine = new Engine(emit);

port.on("message", async ({ data }: { data: EngineCommand }) => {
  try {
    switch (data.type) {
      case "start":
        engine.start(data.settings);
        break;
      case "pause":
        engine.pause();
        break;
      case "resume":
        engine.resume();
        break;
      case "stop":
        await engine.stop();
        break;
      case "shutdown":
        await engine.shutdown();
        process.exit(0);
    }
  } catch (err) {
    emit({ type: "error", message: err instanceof Error ? err.message : String(err) });
  }
});

process.on("uncaughtException", (err) => emit({ type: "error", message: `Engine error: ${err.message}` }));
process.on("unhandledRejection", (err) => emit({ type: "error", message: `Engine error: ${String(err)}` }));

emit({ type: "ready" });
