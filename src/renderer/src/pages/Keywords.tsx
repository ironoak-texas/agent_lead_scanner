import { useState } from "react";
import { Plus, RotateCcw, Tags, X } from "lucide-react";
import { Card, PageHeader } from "../components/ui";
import { useAppStore } from "../state/AppStore";
import { DEFAULT_KEYWORD_GROUPS, uid } from "../lib/defaults";
import type { KeywordGroup } from "../types";

export function Keywords() {
  const { keywordGroups, setKeywordGroups, settings, updateSettings } = useAppStore();
  const [newGroup, setNewGroup] = useState("");
  const [excludeInput, setExcludeInput] = useState("");

  const total = keywordGroups.reduce((n, g) => n + g.keywords.length, 0);

  const updateGroup = (id: string, fn: (g: KeywordGroup) => KeywordGroup) =>
    setKeywordGroups(keywordGroups.map((g) => (g.id === id ? fn(g) : g)));

  const addGroup = () => {
    const name = newGroup.trim();
    if (!name) return;
    setKeywordGroups([...keywordGroups, { id: uid("grp"), name, keywords: [] }]);
    setNewGroup("");
  };

  const addExclude = () => {
    const term = excludeInput.trim().toLowerCase();
    if (!term || settings.excludeTerms.includes(term)) return;
    updateSettings({ excludeTerms: [...settings.excludeTerms, term] });
    setExcludeInput("");
  };

  return (
    <div className="page">
      <PageHeader
        title="Keywords"
        subtitle={`${total} keywords across ${keywordGroups.length} categories. Weights (1–5) drive the relevance score.`}
        actions={
          <button
            className="btn btn-ghost"
            onClick={() => {
              if (confirm("Reset all keyword categories to defaults?")) setKeywordGroups(DEFAULT_KEYWORD_GROUPS);
            }}
          >
            <RotateCcw size={14} /> Reset defaults
          </button>
        }
      />

      <div className="keyword-grid">
        {keywordGroups.map((g) => (
          <KeywordGroupCard
            key={g.id}
            group={g}
            onChange={(fn) => updateGroup(g.id, fn)}
            onDelete={() => setKeywordGroups(keywordGroups.filter((x) => x.id !== g.id))}
          />
        ))}

        <Card className="add-group-card">
          <div className="muted small">New category</div>
          <div className="input-row">
            <input
              className="input"
              placeholder="e.g. Brand Marketing"
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addGroup()}
            />
            <button className="btn btn-secondary" onClick={addGroup}>
              <Plus size={14} /> Add
            </button>
          </div>
        </Card>
      </div>

      <Card title="Exclude terms" icon={<X size={15} />}>
        <p className="muted small">Listings containing any of these words are skipped entirely.</p>
        <div className="chips">
          {settings.excludeTerms.map((t) => (
            <span key={t} className="chip chip-danger">
              {t}
              <button
                aria-label={`Remove ${t}`}
                onClick={() => updateSettings({ excludeTerms: settings.excludeTerms.filter((x) => x !== t) })}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
        <div className="input-row">
          <input
            className="input"
            placeholder="Add exclude term…"
            value={excludeInput}
            onChange={(e) => setExcludeInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addExclude()}
          />
          <button className="btn btn-secondary" onClick={addExclude}>
            <Plus size={14} /> Add
          </button>
        </div>
      </Card>
    </div>
  );
}

function KeywordGroupCard({
  group,
  onChange,
  onDelete,
}: {
  group: KeywordGroup;
  onChange: (fn: (g: KeywordGroup) => KeywordGroup) => void;
  onDelete: () => void;
}) {
  const [term, setTerm] = useState("");

  const add = () => {
    const t = term.trim().toLowerCase();
    if (!t || group.keywords.some((k) => k.term === t)) return;
    onChange((g) => ({ ...g, keywords: [...g.keywords, { id: uid("kw"), term: t, weight: 3 }] }));
    setTerm("");
  };

  return (
    <Card
      title={group.name}
      icon={<Tags size={14} />}
      actions={
        <button className="icon-btn" aria-label="Delete category" onClick={onDelete}>
          <X size={14} />
        </button>
      }
    >
      <ul className="keyword-list">
        {group.keywords.map((k) => (
          <li key={k.id}>
            <span className="kw-term">{k.term}</span>
            <div className="weight">
              {[1, 2, 3, 4, 5].map((w) => (
                <button
                  key={w}
                  className={`weight-dot ${w <= k.weight ? "on" : ""}`}
                  aria-label={`Weight ${w}`}
                  onClick={() =>
                    onChange((g) => ({
                      ...g,
                      keywords: g.keywords.map((x) => (x.id === k.id ? { ...x, weight: w } : x)),
                    }))
                  }
                />
              ))}
            </div>
            <button
              className="icon-btn"
              aria-label={`Remove ${k.term}`}
              onClick={() => onChange((g) => ({ ...g, keywords: g.keywords.filter((x) => x.id !== k.id) }))}
            >
              <X size={12} />
            </button>
          </li>
        ))}
        {group.keywords.length === 0 && <li className="muted small">No keywords yet.</li>}
      </ul>
      <div className="input-row">
        <input
          className="input input-sm"
          placeholder="Add keyword…"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="btn btn-secondary btn-sm" onClick={add}>
          <Plus size={13} />
        </button>
      </div>
    </Card>
  );
}
