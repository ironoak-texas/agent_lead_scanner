// Domain types shared by the renderer (UI), main process and automation engine.
// Keep this file free of Node / DOM / Electron imports so every process can use it.

export type PageId = "dashboard" | "browser" | "keywords" | "leads" | "telegram" | "settings";

export type AutomationStatus = "idle" | "running" | "paused" | "stopping";

export type LogLevel = "info" | "success" | "warning" | "error";

export interface ActivityEvent {
  id: string;
  timestamp: number;
  level: LogLevel;
  message: string;
  source?: string; // e.g. site name
}

export interface Keyword {
  id: string;
  term: string;
  weight: number; // 1-5, contribution to relevance score
}

export interface KeywordGroup {
  id: string;
  name: string;
  keywords: Keyword[];
}

export type LeadStatus = "new" | "sent" | "ignored";

export interface Lead {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  source: string;
  matchedKeywords: string[];
  score: number; // 0-100
  foundAt: number;
  status: LeadStatus;
}

export type BrowserSpeed = "careful" | "normal" | "fast";

/** Identifies which adapter in the engine handles a site. */
export type SourceId = "indeed" | "ziprecruiter" | "linkedin" | "practice";

export interface JobSite {
  id: SourceId;
  name: string;
  url: string;
  enabled: boolean;
  requiresLogin: boolean;
  note?: string;
}

export interface AppSettings {
  browserSpeed: BrowserSpeed;
  maxPagesPerSite: number;
  scanIntervalMinutes: number;
  autoSendToTelegram: boolean;
  minScore: number;
  excludeTerms: string[];
  sites: JobSite[];
}

/** Everything the user configures that is NOT secret. Persisted by the main process. */
export interface AppConfig {
  settings: AppSettings;
  keywordGroups: KeywordGroup[];
}

export interface AppInfo {
  name: string;
  version: string;
  platform: string; // "darwin" | "win32" | "linux"
  arch: string;
  electron: string;
  chrome: string;
  node: string;
  userDataPath: string;
}

/** Snapshot of the engine, so a freshly loaded UI can catch up. */
export interface EngineState {
  status: AutomationStatus;
  currentUrl: string | null;
  currentSource: string | null;
  pagesScanned: number;
  sessionStartedAt: number | null;
  engineOnline: boolean;
}
