import type { ReactNode } from "react";
import type { ActivityEvent, AutomationStatus } from "../types";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header" data-tauri-drag-region>
      <div data-tauri-drag-region>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function Card({
  title,
  icon,
  actions,
  children,
  className = "",
}: {
  title?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <div className="card-header">
          <div className="card-title">
            {icon}
            {title}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const STATUS_LABEL: Record<AutomationStatus, string> = {
  idle: "Idle",
  running: "Running",
  paused: "Paused",
  stopping: "Stopping",
};

export function StatusPill({ status }: { status: AutomationStatus }) {
  return (
    <span className={`status-pill status-${status}`}>
      <span className="dot" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function ScoreBadge({ score }: { score: number }) {
  const tier = score >= 75 ? "high" : score >= 50 ? "mid" : "low";
  return <span className={`score score-${tier}`}>{score}</span>;
}

export function PhaseNote({ phase, children }: { phase: number; children: ReactNode }) {
  return (
    <div className="phase-note">
      <span className="phase-tag">Phase {phase}</span>
      <span>{children}</span>
    </div>
  );
}

const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function ActivityLog({ events, empty }: { events: ActivityEvent[]; empty?: string }) {
  if (events.length === 0) {
    return <div className="empty">{empty ?? "No activity yet."}</div>;
  }
  return (
    <ul className="activity-log">
      {events.map((e) => (
        <li key={e.id} className={`log-${e.level}`}>
          <span className="log-time">{timeFmt.format(e.timestamp)}</span>
          <span className="log-dot" />
          <span className="log-msg">
            {e.source && <span className="log-source">{e.source}</span>}
            {e.message}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Toggle({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className={`toggle ${checked ? "on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="knob" />
    </button>
  );
}

export function relativeTime(ts: number) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
