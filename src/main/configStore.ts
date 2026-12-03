import { app } from "electron";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { AppConfig } from "@shared/types";
import { DEFAULT_KEYWORD_GROUPS, DEFAULT_SETTINGS } from "@shared/defaults";

/**
 * Non-secret user configuration stored as JSON in the OS app-data folder:
 *   macOS:   ~/Library/Application Support/Marketing Lead Hunter/config.json
 *   Windows: %APPDATA%\Marketing Lead Hunter\config.json
 * Secrets never go here; they use safeStorage (see secrets.ts, later phase).
 */
export class ConfigStore {
  private readonly file = join(app.getPath("userData"), "config.json");
  private data: AppConfig;

  constructor() {
    this.data = this.read();
  }

  get(): AppConfig {
    return structuredClone(this.data);
  }

  set(patch: Partial<AppConfig>): AppConfig {
    this.data = {
      settings: patch.settings ? { ...this.data.settings, ...patch.settings } : this.data.settings,
      keywordGroups: patch.keywordGroups ?? this.data.keywordGroups,
    };
    this.write();
    return this.get();
  }

  private read(): AppConfig {
    const defaults: AppConfig = { settings: DEFAULT_SETTINGS, keywordGroups: DEFAULT_KEYWORD_GROUPS };
    if (!existsSync(this.file)) return defaults;
    try {
      const parsed = JSON.parse(readFileSync(this.file, "utf8")) as Partial<AppConfig>;
      return {
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        keywordGroups: parsed.keywordGroups ?? DEFAULT_KEYWORD_GROUPS,
      };
    } catch (err) {
      console.error("[config] unreadable config, using defaults:", err);
      return defaults;
    }
  }

  /** Atomic write: temp file + rename, so a crash never leaves a half-written config. */
  private write() {
    mkdirSync(dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.data, null, 2), "utf8");
    renameSync(tmp, this.file);
  }
}
