import type { AppSettings, JobSite, LogLevel, SourceId } from "@shared/types";

/** A listing as scraped from a site, before normalization and scoring. */
export interface RawListing {
  externalId?: string;
  title: string;
  company?: string;
  location?: string;
  url: string;
  description?: string;
  postedText?: string; // e.g. "3 days ago"
  salaryText?: string; // e.g. "$60K - $80K a year"
}

export interface ScanContext {
  site: JobSite;
  pageNumber: number; // 1-based
  settings: AppSettings;
  signal: AbortSignal;
  log: (level: LogLevel, message: string) => void;
}

export interface ScanResult {
  url: string;
  listings: RawListing[];
  hasMore: boolean;
}

/**
 * One adapter per data source. Adapters only know how to talk to their site;
 * matching, scoring, dedup and notifications happen in shared engine code.
 */
export interface SourceAdapter {
  readonly id: SourceId;
  scanPage(ctx: ScanContext): Promise<ScanResult>;
}
