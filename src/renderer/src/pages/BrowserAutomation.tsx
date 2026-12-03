import { ExternalLink, Gauge, Globe, Lock, MonitorPlay, Trash2 } from "lucide-react";
import { ActivityLog, Card, PageHeader, PhaseNote, StatusPill } from "../components/ui";
import { useAppStore } from "../state/AppStore";

export function BrowserAutomation() {
  const { status, currentUrl, activity, clearActivity, settings, pagesScanned } = useAppStore();
  const enabled = settings.sites.filter((s) => s.enabled);

  return (
    <div className="page">
      <PageHeader
        title="Browser Automation"
        subtitle="Watch the browser search websites live."
        actions={<StatusPill status={status} />}
      />

      <PhaseNote label="Next step">
        A real, visible Chromium window controlled by Playwright opens beside this app. This panel mirrors what
        it is doing.
      </PhaseNote>

      <Card title="Current browser session" icon={<MonitorPlay size={15} />}>
        <div className="browser-chrome">
          <div className="browser-bar">
            <span className="tl tl-r" />
            <span className="tl tl-y" />
            <span className="tl tl-g" />
            <div className="url-field">
              <Lock size={12} />
              <span className="mono">{currentUrl ?? "about:blank"}</span>
            </div>
          </div>
          <div className="browser-body">
            {status === "idle" ? (
              <div className="browser-placeholder">
                <Globe size={36} strokeWidth={1.25} />
                <div>No browser session running</div>
                <div className="muted small">Start the hunter from the Dashboard to open a visible browser.</div>
              </div>
            ) : (
              <div className="browser-placeholder">
                <div className={`pulse ${status === "paused" ? "paused" : ""}`} />
                <div>{status === "paused" ? "Session paused" : "Browser is working in a separate window"}</div>
                <div className="muted small mono">{currentUrl}</div>
              </div>
            )}
          </div>
        </div>
        <div className="browser-meta">
          <span>
            <Gauge size={13} /> Speed: <strong>{settings.browserSpeed}</strong>
          </span>
          <span>Pages scanned: <strong>{pagesScanned}</strong></span>
          <span>Mode: <strong>Visible (headed)</strong></span>
        </div>
      </Card>

      <div className="two-col">
        <Card
          title="Automation log"
          actions={
            <button className="btn btn-ghost btn-sm" onClick={clearActivity}>
              <Trash2 size={13} /> Clear
            </button>
          }
        >
          <div className="scroll-area tall">
            <ActivityLog events={activity} empty="Log entries appear here while the browser runs." />
          </div>
        </Card>

        <Card title="Scan queue">
          {enabled.length === 0 ? (
            <div className="empty">No websites enabled. Turn some on in Settings.</div>
          ) : (
            <ul className="site-queue">
              {enabled.map((s) => {
                const active = currentUrl?.startsWith(s.url);
                return (
                  <li key={s.id} className={active ? "active" : ""}>
                    <span className="site-dot" />
                    <div>
                      <div>{s.name}</div>
                      <div className="muted small mono">{s.url}</div>
                    </div>
                    {s.requiresLogin && <span className="chip">login</span>}
                    <ExternalLink size={13} className="muted" />
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
