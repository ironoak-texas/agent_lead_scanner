import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  ActivityEvent,
  AppSettings,
  AutomationStatus,
  KeywordGroup,
  Lead,
  LogLevel,
} from "../types";
import { DEFAULT_KEYWORD_GROUPS, DEFAULT_SETTINGS, SAMPLE_LEADS, uid } from "../lib/defaults";

// Non-secret preferences are persisted in the WebView's localStorage for now.
// Secrets (Telegram token) are NEVER stored here - they go to the OS keychain in Phase 4.
const STORAGE_KEYS = {
  keywords: "mlh.keywordGroups.v1",
  settings: "mlh.settings.v1",
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface AppStore {
  status: AutomationStatus;
  activity: ActivityEvent[];
  leads: Lead[];
  keywordGroups: KeywordGroup[];
  settings: AppSettings;
  currentUrl: string | null;
  sessionStartedAt: number | null;
  pagesScanned: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  log: (level: LogLevel, message: string, source?: string) => void;
  clearActivity: () => void;
  setKeywordGroups: (groups: KeywordGroup[]) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  updateLead: (id: string, patch: Partial<Lead>) => void;
}

const Ctx = createContext<AppStore | null>(null);

const MAX_ACTIVITY = 500;

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AutomationStatus>("idle");
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [leads, setLeads] = useState<Lead[]>(SAMPLE_LEADS);
  const [keywordGroups, setKeywordGroupsState] = useState<KeywordGroup[]>(() =>
    load(STORAGE_KEYS.keywords, DEFAULT_KEYWORD_GROUPS),
  );
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...load<Partial<AppSettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [pagesScanned, setPagesScanned] = useState(0);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.keywords, JSON.stringify(keywordGroups));
  }, [keywordGroups]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  const log = useCallback((level: LogLevel, message: string, source?: string) => {
    setActivity((prev) =>
      [{ id: uid("ev"), timestamp: Date.now(), level, message, source }, ...prev].slice(0, MAX_ACTIVITY),
    );
  }, []);

  // ---- Phase 1 demo automation -------------------------------------------
  // Simulates activity so the UI can be exercised. Replaced by the Python
  // backend + Playwright in Phase 2.
  const timer = useRef<number | null>(null);
  const step = useRef(0);

  const stopTimer = () => {
    if (timer.current !== null) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
  };

  const tick = useCallback(() => {
    const sites = settings.sites.filter((s) => s.enabled);
    if (sites.length === 0) {
      log("warning", "No websites enabled. Enable at least one in Settings.");
      return;
    }
    const site = sites[step.current % sites.length];
    const page = (step.current % settings.maxPagesPerSite) + 1;
    const url = `${site.url}/?page=${page}`;
    setCurrentUrl(url);
    setPagesScanned((n) => n + 1);
    log("info", `[demo] Visiting ${url}`, site.name);
    step.current += 1;
  }, [settings.sites, settings.maxPagesPerSite, log]);

  const startTimer = useCallback(() => {
    stopTimer();
    timer.current = window.setInterval(tick, 2500);
  }, [tick]);

  // Restart the interval when the tick dependencies change mid-run.
  useEffect(() => {
    if (status === "running") startTimer();
    return stopTimer;
  }, [status, startTimer]);

  const start = useCallback(() => {
    step.current = 0;
    setPagesScanned(0);
    setSessionStartedAt(Date.now());
    setStatus("running");
    log("success", "Automation started (demo mode - backend connects in Phase 2)");
  }, [log]);

  const pause = useCallback(() => {
    setStatus("paused");
    log("warning", "Automation paused");
  }, [log]);

  const resume = useCallback(() => {
    setStatus("running");
    log("success", "Automation resumed");
  }, [log]);

  const stop = useCallback(() => {
    stopTimer();
    setStatus("idle");
    setCurrentUrl(null);
    setSessionStartedAt(null);
    log("info", "Automation stopped");
  }, [log]);
  // -------------------------------------------------------------------------

  const value = useMemo<AppStore>(
    () => ({
      status,
      activity,
      leads,
      keywordGroups,
      settings,
      currentUrl,
      sessionStartedAt,
      pagesScanned,
      start,
      pause,
      resume,
      stop,
      log,
      clearActivity: () => setActivity([]),
      setKeywordGroups: setKeywordGroupsState,
      updateSettings: (patch) => setSettings((s) => ({ ...s, ...patch })),
      resetSettings: () => setSettings(DEFAULT_SETTINGS),
      updateLead: (id, patch) =>
        setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l))),
    }),
    [status, activity, leads, keywordGroups, settings, currentUrl, sessionStartedAt, pagesScanned, start, pause, resume, stop, log],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppStore must be used inside AppStoreProvider");
  return ctx;
}
