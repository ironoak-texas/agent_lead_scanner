import { Clock, FileSearch, Globe, Inbox, Pause, Play, Send, Square, Target } from "lucide-react";
import { ActivityLog, Card, PageHeader, PhaseNote, ScoreBadge, StatusPill, relativeTime } from "../components/ui";
import { useAppStore } from "../state/AppStore";
import type { PageId } from "../types";
import { useEffect, useState, type ReactNode } from "react";

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}

function formatDuration(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000)); // engine clock may be a few ms ahead
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

export function Dashboard({ onNavigate }: { onNavigate: (p: PageId) => void }) {
  const { status, start, pause, resume, stop, activity, leads, settings, sessionStartedAt, pagesScanned, engineOnline } =
    useAppStore();
  const now = useNow();
  const enabledSites = settings.sites.filter((s) => s.enabled).length;
  const sent = leads.filter((l) => l.status === "sent").length;
  const topLeads = [...leads].sort((a, b) => b.score - a.score).slice(0, 4);

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        subtitle="Start, pause and stop the job hunter."
        actions={<StatusPill status={status} />}
      />

      {!engineOnline && (
        <PhaseNote label="Engine">Automation engine is starting…</PhaseNote>
      )}
      <PhaseNote label="Dry run">
        The engine walks your enabled sites without opening a browser yet. The visible Playwright browser is the next step.
      </PhaseNote>

      <Card className="control-card">
        <div className="control-row">
          <div>
            <div className="control-title">
              {status === "running" ? "Hunting for leads…" : status === "paused" ? "Paused" : "Ready to hunt"}
            </div>
            <div className="muted">
              {enabledSites} website{enabledSites === 1 ? "" : "s"} enabled · {settings.browserSpeed} speed · min
              score {settings.minScore}
            </div>
          </div>
          <div className="control-buttons">
            {status === "idle" && (
              <button className="btn btn-primary btn-lg" onClick={start} disabled={!engineOnline}>
                <Play size={16} /> Start
              </button>
            )}
            {status === "running" && (
              <button className="btn btn-secondary btn-lg" onClick={pause}>
                <Pause size={16} /> Pause
              </button>
            )}
            {status === "paused" && (
              <button className="btn btn-primary btn-lg" onClick={resume}>
                <Play size={16} /> Resume
              </button>
            )}
            <button className="btn btn-danger btn-lg" onClick={stop} disabled={status === "idle" || status === "stopping"}>
              <Square size={14} /> Stop
            </button>
          </div>
        </div>
      </Card>

      <div className="stat-grid">
        <Stat icon={<Clock size={16} />} label="Session time" value={sessionStartedAt ? formatDuration(now - sessionStartedAt) : "—"} />
        <Stat icon={<FileSearch size={16} />} label="Pages scanned" value={String(pagesScanned)} />
        <Stat icon={<Target size={16} />} label="Leads found" value={String(leads.length)} />
        <Stat icon={<Send size={16} />} label="Sent to Telegram" value={String(sent)} />
      </div>

      <div className="two-col">
        <Card
          title="Live activity"
          icon={<Globe size={15} />}
          actions={
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("browser")}>
              Open browser view
            </button>
          }
        >
          <div className="scroll-area">
            <ActivityLog events={activity.slice(0, 40)} empty="Press Start to begin a session." />
          </div>
        </Card>

        <Card
          title="Top leads"
          icon={<Inbox size={15} />}
          actions={
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("leads")}>
              View all
            </button>
          }
        >
          <ul className="mini-leads">
            {topLeads.map((l) => (
              <li key={l.id}>
                <ScoreBadge score={l.score} />
                <div className="mini-lead-body">
                  <div className="mini-lead-title">{l.title}</div>
                  <div className="muted small">
                    {l.company} · {relativeTime(l.foundAt)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="stat">
      <div className="stat-label">
        {icon}
        {label}
      </div>
      <div className="stat-value">{value}</div>
    </div>
  );
}
