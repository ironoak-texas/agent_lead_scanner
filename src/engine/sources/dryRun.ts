import type { SourceId } from "@shared/types";
import type { ScanContext, ScanResult, SourceAdapter } from "./types";

/**
 * Placeholder adapter: walks the configured pages without opening a browser.
 * Lets the full engine pipeline (state machine, pause/stop, pacing, IPC) be
 * exercised before the Playwright adapters land. Replaced per-site in later steps.
 */
export class DryRunAdapter implements SourceAdapter {
  constructor(readonly id: SourceId) {}

  async scanPage(ctx: ScanContext): Promise<ScanResult> {
    const url = `${ctx.site.url}${ctx.site.url.includes("?") ? "&" : "?"}page=${ctx.pageNumber}`;
    ctx.log("info", `[dry run] Would scan ${url}`);
    return { url, listings: [], hasMore: ctx.pageNumber < ctx.settings.maxPagesPerSite };
  }
}
