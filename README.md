# Marketing Lead Hunter

A desktop app that drives a **visible** Playwright browser across job sites, scores
listings against marketing & content keywords, and sends matching leads to Telegram.

**Target platform: macOS (native `.app`).** The MVP is developed on Windows 11 and then
moved to a MacBook for macOS-specific work and packaging. Everything is kept cross-platform.

## Stack

| Layer | Tech |
|---|---|
| Desktop shell | Tauri 2 (Rust) |
| UI | React 19 + TypeScript + Vite |
| Automation backend | Python 3 + Playwright (visible Chromium) — *Phase 2* |
| Notifications | Telegram Bot API — *Phase 4* |
| Secrets | OS keychain (macOS Keychain / Windows Credential Manager) — *Phase 4* |

## Project layout

```
app/                  Tauri + React desktop app
  src/                React UI (pages/, components/, state/, lib/)
  src-tauri/          Rust shell, Tauri config, capabilities, icons
backend/              Python + Playwright engine (Phase 2)
```

## Running in development

Prerequisites: Node 20+, pnpm, Rust (stable), plus the Tauri platform prerequisites
(Windows: VS C++ Build Tools + WebView2; macOS: Xcode Command Line Tools).

```sh
cd app
pnpm install
pnpm tauri dev
```

## Roadmap

- [x] **Phase 1** — Tauri + React app, dark macOS-style UI, navigation, six pages
- [ ] **Phase 2** — Python backend + Playwright visible browser automation
- [ ] **Phase 3** — Keyword engine & relevance scoring, duplicate detection
- [ ] **Phase 4** — Telegram integration, keychain credential storage
- [ ] **Phase 5** — End-to-end Windows MVP testing
- [ ] **Phase 6** — MacBook migration & native `.app` packaging

## Cross-platform rules

- No hardcoded OS paths; use Tauri path APIs (Rust/JS) and `pathlib` + platform dirs (Python).
- No Windows-only libraries. Secrets go through a cross-platform keychain abstraction.
- Line endings are normalized to LF via `.gitattributes`.
- macOS-only window options (`titleBarStyle: Overlay`, `hiddenTitle`) are already set in
  `tauri.conf.json`; they are ignored on Windows.
- Do **not** attempt macOS packaging on Windows.

## Responsible automation

The hunter respects each site's terms, login requirements and rate limits. It never bypasses
CAPTCHAs or access controls. When a site challenges it, the session pauses for the user.
