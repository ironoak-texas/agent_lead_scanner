import { useState } from "react";
import { Eye, EyeOff, KeyRound, MessageSquare, Send, ShieldCheck } from "lucide-react";
import { Card, PageHeader, PhaseNote, Toggle } from "../components/ui";
import { useAppStore } from "../state/AppStore";

export function Telegram() {
  const { settings, updateSettings, leads } = useAppStore();
  // Held in memory only. The Telegram step stores these encrypted with Electron
  // safeStorage (macOS Keychain / Windows DPAPI) in the main process.
  const [token, setToken] = useState("");
  const [chatId, setChatId] = useState("");
  const [showToken, setShowToken] = useState(false);

  const sample = leads[0];

  return (
    <div className="page">
      <PageHeader title="Telegram" subtitle="Configure your bot and test message delivery." />

      <PhaseNote label="Coming soon">
        Saving credentials and sending test messages arrive with the Telegram step. Tokens are encrypted with the
        system keychain - never stored in plain files, logs or source code.
      </PhaseNote>

      <div className="two-col">
        <Card title="Bot connection" icon={<KeyRound size={15} />}>
          <div className="form">
            <label className="field">
              <span>Bot token</span>
              <div className="input-with-btn">
                <input
                  className="input mono"
                  type={showToken ? "text" : "password"}
                  placeholder="123456789:ABCdef…"
                  autoComplete="off"
                  spellCheck={false}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
                <button className="icon-btn" onClick={() => setShowToken((v) => !v)} aria-label="Toggle visibility">
                  {showToken ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              <small className="muted">Create a bot with @BotFather and paste its token here.</small>
            </label>

            <label className="field">
              <span>Chat ID</span>
              <input
                className="input mono"
                placeholder="e.g. 123456789"
                value={chatId}
                onChange={(e) => setChatId(e.target.value)}
              />
              <small className="muted">Your user or group chat ID that should receive leads.</small>
            </label>

            <label className="field">
              <span>
                Minimum match score <strong>{settings.minScore}</strong>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={settings.minScore}
                onChange={(e) => updateSettings({ minScore: +e.target.value })}
              />
              <small className="muted">Only leads at or above this score are sent.</small>
            </label>

            <div className="field-row">
              <div>
                <div>Send leads automatically</div>
                <small className="muted">Otherwise send manually from the Lead Feed.</small>
              </div>
              <Toggle
                checked={settings.autoSendToTelegram}
                onChange={(v) => updateSettings({ autoSendToTelegram: v })}
              />
            </div>

            <div className="button-row">
              <button className="btn btn-primary" disabled title="Coming soon">
                <ShieldCheck size={14} /> Save securely
              </button>
              <button className="btn btn-secondary" disabled title="Coming soon">
                <Send size={14} /> Send test message
              </button>
            </div>
          </div>
        </Card>

        <Card title="Message preview" icon={<MessageSquare size={15} />}>
          <div className="tg-preview">
            <div className="tg-bubble">
              <div className="tg-head">🎯 New marketing lead · score {sample?.score ?? 0}</div>
              <div>
                <strong>{sample?.title ?? "Job title"}</strong>
              </div>
              <div>🏢 {sample?.company ?? "Company"}</div>
              <div>📍 {sample?.location ?? "Location"}</div>
              <div>🔑 {(sample?.matchedKeywords ?? []).join(", ")}</div>
              <div className="tg-link">🔗 Apply: {sample?.url ?? "https://…"}</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
