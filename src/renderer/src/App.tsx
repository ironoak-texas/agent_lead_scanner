import { useEffect, useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { AppStoreProvider, useAppStore } from "./state/AppStore";
import { Dashboard } from "./pages/Dashboard";
import { BrowserAutomation } from "./pages/BrowserAutomation";
import { Keywords } from "./pages/Keywords";
import { LeadFeed } from "./pages/LeadFeed";
import { Telegram } from "./pages/Telegram";
import { Settings } from "./pages/Settings";
import type { AppInfo, PageId } from "./types";
import "./styles/global.css";

export default function App() {
  const [info, setInfo] = useState<AppInfo | null>(null);

  useEffect(() => {
    window.api.app.info().then((i) => {
      setInfo(i);
      // Lets CSS adapt to the native title bar (macOS traffic lights / Windows caption buttons).
      document.documentElement.dataset.platform = i.platform;
    });
  }, []);

  return (
    <AppStoreProvider>
      <Shell info={info} />
    </AppStoreProvider>
  );
}

function Shell({ info }: { info: AppInfo | null }) {
  const [page, setPage] = useState<PageId>("dashboard");
  const { ready } = useAppStore();

  return (
    <div className="app">
      <Sidebar page={page} onNavigate={setPage} />
      <main className="content">
        <div className="titlebar-drag" />
        {ready && (
          <>
            {page === "dashboard" && <Dashboard onNavigate={setPage} />}
            {page === "browser" && <BrowserAutomation />}
            {page === "keywords" && <Keywords />}
            {page === "leads" && <LeadFeed />}
            {page === "telegram" && <Telegram />}
            {page === "settings" && <Settings />}
          </>
        )}
        {info && (
          <footer className="app-footer muted small">
            v{info.version} · {info.platform}/{info.arch} · Electron {info.electron}
          </footer>
        )}
      </main>
    </div>
  );
}
