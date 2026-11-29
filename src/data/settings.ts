import type { Db } from './db';
import { notifyChanged } from './live';
import { DEFAULT_GOAL_MINUTES, DEFAULT_WEEKLY_TARGET } from '@/domain/moonlog';
import type { SkyColourId } from '@/domain/skyColours';

export type Settings = {
  /** Nightly Moon Log goal in minutes. */
  goalMinutes: number;
  /** Full moons per week that complete the week. */
  weeklyTarget: number;
  scheme: 'night' | 'dawn' | 'system';
  /** The colour of the night. Indigo is free; the others need Plus (see `shownSkyColour`). */
  skyColour: SkyColourId;
  /** Gentle reminder time as `HH:MM`, or null when off. */
  reminderTime: string | null;
  soundOn: boolean;
  onboarded: boolean;
  /** 'system' follows the phone's language; otherwise a language code such as 'si'. */
  language: string;
};

export const DEFAULT_SETTINGS: Settings = {
  goalMinutes: DEFAULT_GOAL_MINUTES,
  weeklyTarget: DEFAULT_WEEKLY_TARGET,
  scheme: 'night',
  skyColour: 'indigo',
  reminderTime: null,
  soundOn: false,
  onboarded: false,
  language: 'system',
};

export async function getSettings(db: Db): Promise<Settings> {
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings', []);
  const stored: Partial<Settings> = {};
  for (const { key, value } of rows) {
    if (key in DEFAULT_SETTINGS) {
      try {
        (stored as Record<string, unknown>)[key] = JSON.parse(value);
      } catch {
        // ignore a corrupt value and fall back to the default
      }
    }
  }
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function setSetting<K extends keyof Settings>(
  db: Db,
  key: K,
  value: Settings[K],
): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, JSON.stringify(value)],
  );
  notifyChanged('settings');
}

/**
 * Internal app state that is not a user setting, such as a running lamp.
 * Stored in the same table under a `_` prefix so it never mixes with settings.
 */
export async function getState<T>(db: Db, key: string): Promise<T | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [
    `_${key}`,
  ]);
  if (!row) return null;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return null;
  }
}

export async function setState(db: Db, key: string, value: unknown): Promise<void> {
  if (value === null || value === undefined) {
    await db.runAsync('DELETE FROM settings WHERE key = ?', [`_${key}`]);
    return;
  }
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [`_${key}`, JSON.stringify(value)],
  );
}
