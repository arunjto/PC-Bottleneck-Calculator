import type { GameGuideSlug } from '@/lib/game-guides';

/** Game-specific planning notes shown in the snapshot and workload sections. */
export type GameInsight = {
  positioning: string;
  cpuNote: string;
  gpuNote: string;
  memoryNote: string;
  testScene: string;
  upgradeNote: string;
};

/** Game-specific text for the decision guide (model → fix, test → upgrade). */
export type GameProfileText = {
  model: string;
  test: string;
  fix: string;
  upgrade: string;
};

/** Everything that makes one locale's game guides differ from each other. */
export type LocalizedGameContent = {
  /** One sentence added to the quick answer of the templated guides (not Cyberpunk 2077). */
  focus: Record<Exclude<GameGuideSlug, 'cyberpunk-2077'>, string>;
  insights: Record<GameGuideSlug, GameInsight>;
  profiles: Record<GameGuideSlug, GameProfileText>;
  /** Translations for the few plain-English phrases in the requirement tables. */
  requirementPhrases: Record<string, string>;
};
