import { useMemo, useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Building2, EyeOff, ExternalLink, MapPin, Search, Send } from "lucide-react";
import { Card, PageHeader, PhaseNote, ScoreBadge, relativeTime } from "../components/ui";
import { useAppStore } from "../state/AppStore";
import type { LeadStatus } from "../types";

type Filter = "all" | LeadStatus;

export function LeadFeed() {
  const { leads, updateLead } = useAppStore();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [minScore, setMinScore] = useState(0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => filter === "all" || l.status === filter)
      .filter((l) => l.score >= minScore)
      .filter(
        (l) =>
          !q ||
          [l.title, l.company, l.location, l.description, ...l.matchedKeywords].some((s) =>
            s.toLowerCase().includes(q),
          ),
      )
      .sort((a, b) => b.foundAt - a.foundAt);
  }, [leads, query, filter, minScore]);

  const open = async (url: string) => {
    try {
      await openUrl(url);
    } catch {
      window.open(url, "_blank");
    }
  };

  return (
    <div className="page">
      <PageHeader title="Lead Feed" subtitle="Opportunities found by the hunter, newest first." />

      <PhaseNote phase={3}>These are sample leads. Real, scored listings appear once the keyword engine runs.</PhaseNote>

      <div className="toolbar">
        <div className="search">
          <Search size={14} />
          <input placeholder="Search title, company, keyword…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="segmented">
          {(["all", "new", "sent", "ignored"] as Filter[]).map((f) => (
            <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <label className="range-label">
          Min score <strong>{minScore}</strong>
          <input type="range" min={0} max={100} step={5} value={minScore} onChange={(e) => setMinScore(+e.target.value)} />
        </label>
      </div>

      {visible.length === 0 ? (
        <Card>
          <div className="empty">No leads match these filters.</div>
        </Card>
      ) : (
        <div className="lead-list">
          {visible.map((l) => (
            <Card key={l.id} className={`lead-card lead-${l.status}`}>
              <div className="lead-top">
                <ScoreBadge score={l.score} />
                <div className="lead-main">
                  <div className="lead-title">{l.title}</div>
                  <div className="lead-meta muted small">
                    <span>
                      <Building2 size={12} /> {l.company}
                    </span>
                    <span>
                      <MapPin size={12} /> {l.location}
                    </span>
                    <span>{l.source}</span>
                    <span>{relativeTime(l.foundAt)}</span>
                  </div>
                </div>
                <span className={`chip status-chip-${l.status}`}>{l.status}</span>
              </div>
              <p className="lead-desc">{l.description}</p>
              <div className="lead-bottom">
                <div className="chips">
                  {l.matchedKeywords.map((k) => (
                    <span key={k} className="chip chip-accent">
                      {k}
                    </span>
                  ))}
                </div>
                <div className="lead-actions">
                  {l.status !== "ignored" && (
                    <button className="btn btn-ghost btn-sm" onClick={() => updateLead(l.id, { status: "ignored" })}>
                      <EyeOff size={13} /> Ignore
                    </button>
                  )}
                  <button className="btn btn-ghost btn-sm" disabled title="Available in Phase 4">
                    <Send size={13} /> Send
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => open(l.url)}>
                    <ExternalLink size={13} /> Open
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
