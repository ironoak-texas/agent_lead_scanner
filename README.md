# Marketing Lead Hunter

A desktop app that drives a **visible** browser across job sites you're signed in to
(Indeed, ZipRecruiter, LinkedIn), matches listings against your search profile
(title keywords, description keywords, date posted, salary), and sends leads to Telegram.

**Platforms:** macOS first, Windows next. One TypeScript codebase.

## Stack

| Layer | Tech |
|---|---|
| Desktop shell | Electron 45 (`electron-vite` for dev/build, `electron-builder` for packaging) |
| UI | React 19 + TypeScript |
| Automation engine | TypeScript in an Electron `utilityProcess` + Playwright (visible Chrome) |
| Storage | JSON config in the OS app-data folder (SQLite for leads in a later step) |
| Secrets | Electron `safeStorage` (macOS Keychain / Windows DPAPI) |
| Tests | Playwright (`_electron` end-to-end), Vitest (unit) |

## Process architecture

```
Renderer (React, sandboxed)  --window.api-->  Main process  --MessagePort-->  Engine (utilityProcess)
                                               config, IPC, windows            Playwright, adapters,
                                                                               matching, scoring
```

- `src/shared/ipc.ts` is the single typed contract for every cross-process message.
- The renderer has no Node access (`contextIsolation`, `sandbox`, strict CSP).
- Heavy automation runs in its own process, so the UI never freezes, and a crash restarts the engine automatically.

## Layout

```
src/
  shared/     IPC contract, domain types, defaults (no Node/DOM imports)
  main/       app lifecycle, window, IPC handlers, engine host, config store
  preload/    contextBridge -> window.api
  engine/     utilityProcess entry, state machine, pacing, sources/ (site adapters)
  renderer/   React UI
tests/e2e/    Playwright tests that launch the real Electron app
```

## Development

Prerequisites: Node 20+ and pnpm. (macOS: Xcode Command Line Tools for packaging.)

```sh
pnpm install
pnpm dev          # run with hot reload
pnpm typecheck
pnpm test:e2e     # build + launch the real app and test it
```

> If `pnpm dev` behaves like plain Node, your shell has `ELECTRON_RUN_AS_NODE` set
> (some editors export it). Unset it first.

### Packaging
```sh
pnpm dist:mac     # run on a Mac -> release/<version>/*.dmg (arm64 + x64)
pnpm dist:win     # run on Windows -> NSIS installer
```

## Roadmap

- [x] UI: six pages, dark native-style design
- [x] Electron shell, typed IPC, engine process with start/pause/resume/stop
- [ ] Persistent visible browser, per-site "Sign in" flow, logged-in detection
- [ ] Indeed adapter, then ZipRecruiter, then LinkedIn
- [ ] Date/salary parsing, rule engine, scoring, dedup
- [ ] Search Profiles UI and real Lead Feed
- [ ] Telegram integration (safeStorage secrets)
- [ ] End-to-end testing, then macOS packaging on the MacBook

## Responsible automation

The hunter respects each site's terms, login requirements and rate limits. It never bypasses
CAPTCHAs or access controls. When a site challenges it, the session pauses for you.
LinkedIn and Indeed restrict automated access; keep pacing on **Careful** and page caps low.
