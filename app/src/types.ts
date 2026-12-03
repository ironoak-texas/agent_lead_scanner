// Shared domain types for the frontend.
// These mirror the data the Python backend will produce from Phase 2 onwards.

export type PageId =
  | "dashboard"
  | "browser"
  | "keywords"
  | "leads"
  | "telegram"
  | "settings";

export type AutomationStatus = "idle" | "running" | "paused" | "stopping";

export type LogLevel = "info" | "success" | "warning" | "error";

export interface ActivityEvent {
  id: string;
  timestamp: number;
  level: LogLevel;
  message: string;
  source?: string; // e.g. site name
}

export interface KeywordGroup {
  id: string;
  name: string;
  keywords: Keyword[];
}

export interface Keyword {
  id: string;
  term: string;
  weight: number; // 1-5, contribution to relevance score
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

export interface JobSite {
  id: string;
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
