/**
 * Translations of the curated writing: the nightly reflection questions and
 * the curated reading paths. English in `../prompts.ts` and `../paths.ts` is
 * the source; these are drafts that a native speaker should read before
 * launch (see docs/LOCALIZATION.md).
 *
 * A path translation names the seed `version` it was written for. When a
 * path's English changes and its version is bumped, an out-of-date
 * translation is not shown (the English is), and the curated test fails until
 * the translation catches up.
 */
export type CuratedPathTranslation = {
  version: number;
  title: string;
  subtitle: string;
  description: string;
  /** One note per book, in the same order as the English path. */
  notes: string[];
};

export type CuratedTranslation = {
  /** Prompt id → question. */
  prompts: Record<string, string>;
  /** Curated path id → its words. */
  paths: Record<string, CuratedPathTranslation>;
};
