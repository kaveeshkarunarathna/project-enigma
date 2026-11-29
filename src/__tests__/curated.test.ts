import { CURATED_PATHS } from '@/content/paths';
import { getPrompt, PROMPTS } from '@/content/prompts';
import { localizePath, promptText } from '@/content/localized';
import { CURATED_TRANSLATIONS, curatedPathIn } from '@/content/translations';
import { getPath, listPaths, syncCuratedPaths } from '@/data/paths';
import { applyLanguagePreference, LANGUAGES } from '@/i18n';
import { createTestDb } from './testDb';

const translated = LANGUAGES.filter((l) => l.code !== 'en').map((l) => l.code);

afterEach(() => {
  applyLanguagePreference('en');
});

describe('curated writing translations', () => {
  it('exist for every language the app speaks, and no others', () => {
    expect(Object.keys(CURATED_TRANSLATIONS).sort()).toEqual([...translated].sort());
  });

  it.each(translated)('%s has every reflection question, and only those', (code) => {
    const prompts = CURATED_TRANSLATIONS[code].prompts;
    expect(Object.keys(prompts).sort()).toEqual(PROMPTS.map((p) => p.id).sort());
    for (const [id, text] of Object.entries(prompts)) {
      expect(text.trim()).not.toBe('');
      expect(text).not.toBe(getPrompt(id)!.text);
      expect(text).not.toMatch(/!/); // calm voice: no exclamation marks
    }
  });

  it.each(translated)('%s has every curated path, written for its current version', (code) => {
    const paths = CURATED_TRANSLATIONS[code].paths;
    expect(Object.keys(paths).sort()).toEqual(CURATED_PATHS.map((p) => p.id).sort());
    for (const seed of CURATED_PATHS) {
      const tr = paths[seed.id];
      expect({ id: seed.id, version: tr.version }).toEqual({ id: seed.id, version: seed.version });
      expect(tr.notes).toHaveLength(seed.books.length);
      for (const s of [tr.title, tr.subtitle, tr.description, ...tr.notes]) {
        expect(s.trim()).not.toBe('');
        expect(s).not.toMatch(/!/);
      }
    }
  });
});

describe('showing curated writing', () => {
  it('shows a question in the current language, English by default', () => {
    const prompt = PROMPTS[0];
    expect(promptText(prompt)).toBe(prompt.text);
    applyLanguagePreference('de');
    expect(promptText(prompt)).toBe(CURATED_TRANSLATIONS.de.prompts[prompt.id]);
  });

  it('falls back to English when a translation is for an older version of a path', () => {
    const seed = CURATED_PATHS[0];
    expect(curatedPathIn(seed.id, 'fr', seed.version)).not.toBeNull();
    expect(curatedPathIn(seed.id, 'fr', seed.version + 1)).toBeNull();
    expect(curatedPathIn(seed.id, 'en', seed.version)).toBeNull();
  });

  it('never translates a path the reader made', () => {
    applyLanguagePreference('es');
    const mine = {
      id: 'stoics',
      source: 'user',
      title: 'My stoics',
      subtitle: null,
      description: null,
      curatedVersion: null,
    };
    expect(localizePath(mine)).toBe(mine);
  });

  it('reads curated paths in the current language, keeping English in the database', async () => {
    const db = await createTestDb();
    await syncCuratedPaths(db, CURATED_PATHS);
    const seed = CURATED_PATHS.find((p) => p.id === 'stoics')!;

    applyLanguagePreference('pt');
    const path = await getPath(db, 'stoics');
    const pt = CURATED_TRANSLATIONS.pt.paths.stoics;
    expect(path?.title).toBe(pt.title);
    expect(path?.description).toBe(pt.description);
    expect(path?.books.map((b) => b.note)).toEqual(pt.notes);
    // Book titles and authors stay as they are: they name real editions.
    expect(path?.books.map((b) => b.title)).toEqual(seed.books.map((b) => b.title));
    expect((await listPaths(db, 'curated')).find((p) => p.id === 'stoics')?.title).toBe(pt.title);

    const row = await db.getFirstAsync<{ title: string }>('SELECT title FROM paths WHERE id = ?', ['stoics']);
    expect(row?.title).toBe(seed.title);

    applyLanguagePreference('en');
    expect((await getPath(db, 'stoics'))?.title).toBe(seed.title);
  });
});
