import type { Locale } from '@/i18n-config';
import type { GameGuideSlug } from '@/lib/game-guides';
import { DE_GAME_CONTENT } from './de';
import { ES_GAME_CONTENT } from './es';
import { FR_GAME_CONTENT } from './fr';
import { IT_GAME_CONTENT } from './it';
import { RU_GAME_CONTENT } from './ru';
import type { GameInsight, GameProfileText, LocalizedGameContent } from './types';

export type { GameInsight, GameProfileText, LocalizedGameContent } from './types';

const CONTENT: Record<Exclude<Locale, 'en'>, LocalizedGameContent> = {
  it: IT_GAME_CONTENT,
  fr: FR_GAME_CONTENT,
  de: DE_GAME_CONTENT,
  es: ES_GAME_CONTENT,
  ru: RU_GAME_CONTENT,
};

function getContent(locale: Locale): LocalizedGameContent | null {
  return locale === 'en' ? null : CONTENT[locale] ?? null;
}

export function getLocalizedGameInsight(locale: Locale, slug: GameGuideSlug): GameInsight | null {
  return getContent(locale)?.insights[slug] ?? null;
}

export function getLocalizedGameProfileText(locale: Locale, slug: GameGuideSlug): GameProfileText | null {
  return getContent(locale)?.profiles[slug] ?? null;
}

export function getLocalizedGameFocus(locale: Locale, slug: GameGuideSlug): string | null {
  if (slug === 'cyberpunk-2077') return null;
  return getContent(locale)?.focus[slug] ?? null;
}

/** Translates the plain-English phrases used in requirement tables; hardware names stay as published. */
export function localizeRequirementText(locale: Locale, value: string): string {
  const phrases = getContent(locale)?.requirementPhrases;
  if (!phrases) return value;
  if (phrases[value]) return phrases[value];
  const orEquivalent = phrases[' or equivalent'];
  return orEquivalent ? value.replaceAll(' or equivalent', orEquivalent) : value;
}
