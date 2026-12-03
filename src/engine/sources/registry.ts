import type { SourceId } from "@shared/types";
import { DryRunAdapter } from "./dryRun";
import type { SourceAdapter } from "./types";

// Register real adapters here as they are built (indeed, ziprecruiter, linkedin, practice).
const adapters = new Map<SourceId, SourceAdapter>();

export function getAdapter(id: SourceId): SourceAdapter {
  return adapters.get(id) ?? new DryRunAdapter(id);
}
