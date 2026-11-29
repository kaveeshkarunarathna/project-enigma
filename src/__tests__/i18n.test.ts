import { en } from '@/i18n/locales/en';
import { applyLanguagePreference, i18n, LANGUAGES, resolveLanguage, t, withPluralFallbacks } from '@/i18n';
import { formatClock, formatMonthYear, formatNightDate, formatNumber } from '@/i18n/format';
import { scriptType } from '@/i18n/script';
import { reminderLines } from '@/domain/reminders';
import { describeSummary } from '@/domain/backup';
import { weekMessage } from '@/domain/moonlog';
import type { Translation } from '@/i18n/types';

type Messages = Record<string, Record<string, string>>;
const PLURAL = /_(zero|one|two|few|many|other)$/;
const placeholders = (s: string) => [...s.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();
const base = (key: string) => key.replace(PLURAL, '');

/** Every English key a translation should have, plurals reduced to their base. */
function expectedKeys(): Map<string, string[]> {
  const keys = new Map<string, string[]>();
  for (const [section, entries] of Object.entries(en as unknown as Messages)) {
    for (const [key, value] of Object.entries(entries)) {
      const id = `${section}.${base(key)}`;
      keys.set(id, [...new Set([...(keys.get(id) ?? []), ...placeholders(value)])].sort());
    }
  }
  return keys;
}

afterEach(() => {
  applyLanguagePreference('en');
});

describe('resolving the language', () => {
  it('follows the phone when the setting is "system"', () => {
    expect(resolveLanguage('system', ['fr-CA', 'en-US'])).toBe('fr');
    expect(resolveLanguage(null, ['pt-BR'])).toBe('pt');
    expect(resolveLanguage(undefined, ['de_AT'])).toBe('de');
  });

  it('skips languages it does not speak and falls back to English', () => {
    expect(resolveLanguage('system', ['ja-JP', 'es-MX'])).toBe('es');
    expect(resolveLanguage('system', ['ja-JP'])).toBe('en');
    expect(resolveLanguage('system', [])).toBe('en');
  });

  it('uses a chosen language over the phone, but ignores unknown codes', () => {
    expect(resolveLanguage('de', ['fr-FR'])).toBe('de');
    expect(resolveLanguage('xx', ['fr-FR'])).toBe('fr');
  });
});

describe('the locale files', () => {
  const expected = expectedKeys();

  it('register each language once, with English first', () => {
    const codes = LANGUAGES.map((l) => l.code);
    expect(codes[0]).toBe('en');
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('are listed in app.json, so Android offers them in per-app language settings', () => {
    const app = require('../../app.json') as { expo: { plugins: unknown[] } };
    const entry = app.expo.plugins.find((p) => Array.isArray(p) && p[0] === 'expo-localization') as
      | [string, { supportedLocales: string[] }]
      | undefined;
    expect(entry?.[1].supportedLocales).toEqual(LANGUAGES.map((l) => l.intl));
  });

  for (const lang of LANGUAGES.filter((l) => l.code !== 'en')) {
    describe(lang.englishName, () => {
      const messages = lang.messages as Messages;
      const categories = new Intl.PluralRules(lang.intl).resolvedOptions().pluralCategories;

      it('translates every English key', () => {
        const have = new Set(
          Object.entries(messages).flatMap(([s, entries]) => Object.keys(entries).map((k) => `${s}.${base(k)}`)),
        );
        const missing = [...expected.keys()].filter((k) => !have.has(k));
        expect(missing).toEqual([]);
      });

      it('has no keys English does not have', () => {
        const extra = Object.entries(messages)
          .flatMap(([s, entries]) => Object.keys(entries).map((k) => `${s}.${base(k)}`))
          .filter((k) => !expected.has(k));
        expect(extra).toEqual([]);
      });

      it('keeps the placeholders of each line', () => {
        const wrong: string[] = [];
        for (const [section, entries] of Object.entries(messages)) {
          for (const [key, value] of Object.entries(entries)) {
            const want = (expected.get(`${section}.${base(key)}`) ?? []).filter((p) => p !== 'count');
            const got = placeholders(value).filter((p) => p !== 'count');
            // Every placeholder used must exist in English; English ones may be dropped only for count.
            if ([...new Set(got)].sort().join() !== [...new Set(want)].sort().join()) wrong.push(`${section}.${key}`);
          }
        }
        expect(wrong).toEqual([]);
      });

      it('writes the plural forms the language needs', () => {
        const missing: string[] = [];
        for (const [section, entries] of Object.entries(messages)) {
          for (const key of Object.keys(entries).filter((k) => k.endsWith('_other'))) {
            const stem = key.slice(0, -'_other'.length);
            for (const c of categories) {
              // `many` is filled from `_other` at load time; the rest must be written.
              if (c !== 'many' && !(`${stem}_${c}` in entries)) missing.push(`${section}.${stem}_${c}`);
            }
          }
        }
        expect(missing).toEqual([]);
      });
    });
  }
});

describe('plural fallbacks', () => {
  it('fills a missing plural form from _other, so it never falls back to English', () => {
    const filled = withPluralFallbacks({ card: { pages_one: 'página', pages_other: 'páginas' } } as Translation, 'es') as Messages;
    expect(filled.card.pages_many).toBe('páginas');
  });

  it('shows translated text for every count in every language', () => {
    for (const lang of LANGUAGES) {
      applyLanguagePreference(lang.code);
      for (const n of [0, 1, 2, 5, 21, 1000000]) {
        const line = t('backup.books', { count: n });
        expect(line).toContain(String(n));
        if (lang.code !== 'en') expect(line).not.toMatch(/\bbooks?\b/);
      }
    }
  });
});

describe('switching language', () => {
  it('changes text produced outside React, such as reminders and summaries', () => {
    applyLanguagePreference('es');
    expect(i18n.language).toBe('es');
    expect(reminderLines()[0]).toMatch(/lámpara/);
    expect(describeSummary({ books: 2, nights: 1, sessions: 1, entries: 0, ownPaths: 0, minutes: 30 })).toBe(
      '2 libros, 1 noche de lectura',
    );
    expect(
      weekMessage({ moons: [], fullMoons: 3, nightsRead: 3, target: 4, targetMet: false } as Parameters<
        typeof weekMessage
      >[0]),
    ).toBe('3 de 4 lunas llenas. Falta 1 noche esta semana.');
    applyLanguagePreference('en');
    expect(reminderLines()[0]).toMatch(/lamp/);
  });
});

describe('formatting', () => {
  const night = new Date(2026, 10, 19, 21, 5);

  it('keeps the English house style', () => {
    expect(formatNightDate(night, false)).toBe('Thursday 19 November');
    expect(formatClock(21, 5)).toBe('9:05 PM');
    expect(formatClock(21, 0, true)).toBe('9 PM');
    expect(formatMonthYear(2026, 10)).toBe('November 2026');
    expect(formatNumber(1234)).toBe('1,234');
  });

  it('uses each language’s own dates, clock and digit grouping', () => {
    applyLanguagePreference('de');
    expect(formatNightDate(night, false)).toMatch(/Donnerstag/);
    expect(formatClock(21, 5)).toMatch(/^21:05/);
    expect(formatNumber(1234567)).toBe('1.234.567');
    applyLanguagePreference('fr');
    expect(formatMonthYear(2026, 10)).toMatch(/novembre 2026/);
    applyLanguagePreference('pt');
    expect(formatNightDate(night, true)).toMatch(/novembro/);
  });
});

describe('script styles', () => {
  const label = { fontSize: 11, lineHeight: 16, letterSpacing: 3.3, textTransform: 'uppercase' as const };

  it('leaves Latin type alone', () => {
    expect(scriptType(label, 'latin')).toBe(label);
  });

  it('drops tracking and adds line height for tall scripts', () => {
    expect(scriptType(label, 'tall')).toMatchObject({ letterSpacing: 0, textTransform: 'none', lineHeight: 21 });
  });
});
