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
import type { ActivityEvent, AppConfig, AppSettings, EngineState, KeywordGroup, Lead } from "../types";
import { DEFAULT_SETTINGS, SAMPLE_LEADS, uid } from "../lib/defaults";

const MAX_ACTIVITY = 500;

const OFFLINE_STATE: EngineState = {
  status: "idle",
  currentUrl: null,
  currentSource: null,
  pagesScanned: 0,
  sessionStartedAt: null,
  engineOnline: false,
};

interface AppStore extends EngineState {
  ready: boolean;
  activity: ActivityEvent[];
  leads: Lead[];
  keywordGroups: KeywordGroup[];
  settings: AppSettings;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  clearActivity: () => void;
  setKeywordGroups: (groups: KeywordGroup[]) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  updateLead: (id: string, patch: Partial<Lead>) => void;
}

const Ctx = createContext<AppStore | null>(null);

/**
 * UI state. The engine (separate process) is the source of truth for automation
 * status; the main process is the source of truth for persisted configuration.
 */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [engine, setEngine] = useState<EngineState>(OFFLINE_STATE);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [leads, setLeads] = useState<Lead[]>(SAMPLE_LEADS);
  const [config, setConfig] = useState<AppConfig>({ settings: DEFAULT_SETTINGS, keywordGroups: [] });
  const configRef = useRef(config);
  configRef.current = config;

  const pushActivity = useCallback((e: ActivityEvent) => {
    setActivity((prev) => [e, ...prev].slice(0, MAX_ACTIVITY));
  }, []);

  // Initial load + engine event subscription.
  useEffect(() => {
    let disposed = false;
    Promise.all([window.api.config.get(), window.api.engine.getState()]).then(([cfg, state]) => {
      if (disposed) return;
      setConfig(cfg);
      setEngine(state);
      setReady(true);
    });

    const off = window.api.engine.onEvent((event) => {
      switch (event.type) {
        case "ready":
          setEngine((s) => ({ ...s, engineOnline: true }));
          break;
        case "state":
          setEngine((s) => ({ ...s, ...event.state }));
          break;
        case "log":
          pushActivity(event.event);
          break;
        case "lead":
          setLeads((ls) => [event.lead, ...ls.filter((l) => l.id !== event.lead.id)]);
          break;
        case "error":
          pushActivity({ id: uid("ev"), timestamp: Date.now(), level: "error", message: event.message });
          break;
      }
    });
    return () => {
      disposed = true;
      off();
    };
  }, [pushActivity]);

  const saveConfig = useCallback((patch: Partial<AppConfig>) => {
    // Optimistic update, then reconcile with what main persisted.
    setConfig((c) => ({
      settings: patch.settings ?? c.settings,
      keywordGroups: patch.keywordGroups ?? c.keywordGroups,
    }));
    window.api.config.set(patch).then(setConfig);
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      ...engine,
      ready,
      activity,
      leads,
      keywordGroups: config.keywordGroups,
      settings: config.settings,
      start: () => void window.api.engine.start(),
      pause: () => void window.api.engine.pause(),
      resume: () => void window.api.engine.resume(),
      stop: () => void window.api.engine.stop(),
      clearActivity: () => setActivity([]),
      setKeywordGroups: (keywordGroups) => saveConfig({ keywordGroups }),
      updateSettings: (patch) => saveConfig({ settings: { ...configRef.current.settings, ...patch } }),
      resetSettings: () => saveConfig({ settings: DEFAULT_SETTINGS }),
      updateLead: (id, patch) => setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l))),
    }),
    [engine, ready, activity, leads, config, saveConfig],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppStore must be used inside AppStoreProvider");
  return ctx;
}
