import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Sidebar } from "./components/Sidebar";
import { AppStoreProvider } from "./state/AppStore";
import { Dashboard } from "./pages/Dashboard";
import { BrowserAutomation } from "./pages/BrowserAutomation";
import { Keywords } from "./pages/Keywords";
import { LeadFeed } from "./pages/LeadFeed";
import { Telegram } from "./pages/Telegram";
import { Settings } from "./pages/Settings";
import type { PageId } from "./types";
import "./styles/global.css";

interface AppInfo {
  name: string;
  version: string;
  platform: string;
  arch: string;
}

export default function App() {
  const [page, setPage] = useState<PageId>("dashboard");
  const [info, setInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    invoke<AppInfo>("app_info")
      .then((i) => {
        setInfo(i);
        // Lets CSS reserve room for the macOS traffic-light buttons (overlay title bar).
        document.documentElement.dataset.platform = i.platform;
      })
      .catch(() => {
        document.documentElement.dataset.platform = "web";
      });
  }, []);

  return (
    <AppStoreProvider>
      <div className="app">
        <Sidebar page={page} onNavigate={setPage} />
        <main className="content">
          {page === "dashboard" && <Dashboard onNavigate={setPage} />}
          {page === "browser" && <BrowserAutomation />}
          {page === "keywords" && <Keywords />}
          {page === "leads" && <LeadFeed />}
          {page === "telegram" && <Telegram />}
          {page === "settings" && <Settings />}
          {info && (
            <footer className="app-footer muted small">
              v{info.version} · {info.platform}/{info.arch}
            </footer>
          )}
        </main>
      </div>
    </AppStoreProvider>
  );
}
