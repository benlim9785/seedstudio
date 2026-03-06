import Database from 'better-sqlite3';
import { Settings, GeneratedContent } from '@/types';

const db = new Database('seed-studio.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    api_key TEXT NOT NULL,
    seedream_50_lite TEXT NOT NULL,
    seedream_45 TEXT NOT NULL,
    seedance_15_pro TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS library (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    url TEXT NOT NULL,
    prompt TEXT NOT NULL,
    model TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
`);

export const dbSettings = {
  get: (): Settings | null => {
    const row = db.prepare('SELECT * FROM settings WHERE id = 1').get() as any;
    if (!row) return null;
    return {
      apiKey: row.api_key,
      models: {
        seedream50Lite: row.seedream_50_lite,
        seedream45: row.seedream_45,
        seedance15Pro: row.seedance_15_pro
      }
    };
  },
  set: (settings: Settings) => {
    db.prepare(`
      INSERT OR REPLACE INTO settings (id, api_key, seedream_50_lite, seedream_45, seedance_15_pro)
      VALUES (1, ?, ?, ?, ?)
    `).run(settings.apiKey, settings.models.seedream50Lite, settings.models.seedream45, settings.models.seedance15Pro);
  }
};

export const dbLibrary = {
  getAll: (): GeneratedContent[] => {
    const rows = db.prepare('SELECT * FROM library ORDER BY created_at DESC').all() as any[];
    return rows.map(row => ({
      id: row.id,
      type: row.type,
      url: row.url,
      prompt: row.prompt,
      model: row.model,
      createdAt: row.created_at
    }));
  },
  add: (content: GeneratedContent) => {
    db.prepare(`
      INSERT INTO library (id, type, url, prompt, model, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(content.id, content.type, content.url, content.prompt, content.model, content.createdAt);
  },
  remove: (id: string) => {
    db.prepare('DELETE FROM library WHERE id = ?').run(id);
  }
};
