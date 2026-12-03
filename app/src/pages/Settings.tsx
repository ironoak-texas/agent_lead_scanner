import { Gauge, Globe, Info, RotateCcw, Timer } from "lucide-react";
import { Card, PageHeader, Toggle } from "../components/ui";
import { useAppStore } from "../state/AppStore";
import type { BrowserSpeed } from "../types";

const SPEEDS: { id: BrowserSpeed; label: string; hint: string }[] = [
  { id: "careful", label: "Careful", hint: "Slow, human-like pacing. Gentlest on websites." },
  { id: "normal", label: "Normal", hint: "Balanced pacing." },
  { id: "fast", label: "Fast", hint: "Shorter delays. Still respects rate limits." },
];

export function Settings() {
  const { settings, updateSettings, resetSettings, status } = useAppStore();
  const locked = status !== "idle";

  const toggleSite = (id: string, enabled: boolean) =>
    updateSettings({ sites: settings.sites.map((s) => (s.id === id ? { ...s, enabled } : s)) });

  return (
    <div className="page">
      <PageHeader
        title="Settings"
        subtitle="Browser speed, website selection and automation preferences."
        actions={
          <button className="btn btn-ghost" onClick={resetSettings} disabled={locked}>
            <RotateCcw size={14} /> Reset
          </button>
        }
      />

      {locked && (
        <div className="phase-note">
          <Info size={14} /> Stop the hunter to change settings.
        </div>
      )}

      <Card title="Websites" icon={<Globe size={15} />}>
        <ul className="site-list">
          {settings.sites.map((s) => (
            <li key={s.id}>
              <div className="site-info">
                <div>
                  {s.name} {s.requiresLogin && <span className="chip">login required</span>}
                </div>
                <div className="muted small mono">{s.url}</div>
                {s.note && <div className="muted small">{s.note}</div>}
              </div>
              <Toggle checked={s.enabled} onChange={(v) => toggleSite(s.id, v)} disabled={locked} />
            </li>
          ))}
        </ul>
        <p className="muted small">
          The hunter respects each site's terms, login requirements and rate limits. It never bypasses CAPTCHAs or
          access controls - if a site challenges it, the session pauses so you can decide what to do.
        </p>
      </Card>

      <div className="two-col">
        <Card title="Browser speed" icon={<Gauge size={15} />}>
          <div className="speed-options">
            {SPEEDS.map((sp) => (
              <button
                key={sp.id}
                className={`speed-option ${settings.browserSpeed === sp.id ? "active" : ""}`}
                onClick={() => updateSettings({ browserSpeed: sp.id })}
                disabled={locked}
              >
                <div className="speed-label">{sp.label}</div>
                <div className="muted small">{sp.hint}</div>
              </button>
            ))}
          </div>
          <div className="field-row">
            <div>
              <div>Visible browser</div>
              <small className="muted">The browser always runs in a visible window.</small>
            </div>
            <Toggle checked onChange={() => {}} disabled />
          </div>
        </Card>

        <Card title="Automation" icon={<Timer size={15} />}>
          <div className="form">
            <label className="field">
              <span>
                Pages per website <strong>{settings.maxPagesPerSite}</strong>
              </span>
              <input
                type="range"
                min={1}
                max={10}
                value={settings.maxPagesPerSite}
                disabled={locked}
                onChange={(e) => updateSettings({ maxPagesPerSite: +e.target.value })}
              />
            </label>
            <label className="field">
              <span>
                Repeat scan every <strong>{settings.scanIntervalMinutes} min</strong>
              </span>
              <input
                type="range"
                min={15}
                max={240}
                step={15}
                value={settings.scanIntervalMinutes}
                disabled={locked}
                onChange={(e) => updateSettings({ scanIntervalMinutes: +e.target.value })}
              />
            </label>
          </div>
        </Card>
      </div>
    </div>
  );
}
