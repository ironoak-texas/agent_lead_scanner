import {
  Activity,
  Globe,
  Inbox,
  LayoutDashboard,
  Send,
  Settings as SettingsIcon,
  Tags,
  type LucideIcon,
} from "lucide-react";
import type { PageId } from "../types";
import { useAppStore } from "../state/AppStore";
import { StatusPill } from "./ui";

const NAV: { id: PageId; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "browser", label: "Browser", icon: Globe },
  { id: "keywords", label: "Keywords", icon: Tags },
  { id: "leads", label: "Lead Feed", icon: Inbox },
  { id: "telegram", label: "Telegram", icon: Send },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export function Sidebar({ page, onNavigate }: { page: PageId; onNavigate: (p: PageId) => void }) {
  const { status, leads } = useAppStore();
  const newLeads = leads.filter((l) => l.status === "new").length;

  return (
    <aside className="sidebar">
      <div className="sidebar-drag" data-tauri-drag-region />
      <div className="brand" data-tauri-drag-region>
        <div className="brand-mark">
          <Activity size={16} strokeWidth={2.5} />
        </div>
        <div>
          <div className="brand-name">Lead Hunter</div>
          <div className="brand-sub">Marketing &amp; Content</div>
        </div>
      </div>

      <nav className="nav">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${page === id ? "active" : ""}`}
            onClick={() => onNavigate(id)}
          >
            <Icon size={16} />
            <span>{label}</span>
            {id === "leads" && newLeads > 0 && <span className="nav-badge">{newLeads}</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <StatusPill status={status} />
      </div>
    </aside>
  );
}
