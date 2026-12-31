// packages/utils/getQuantityPerFocus.ts
import type { SauceLevel } from '@albion-type/types';

const BASE_QUANTITY: Record<string, number> = {
  'beef_stew': 60,
  'avalon_pork_omelette': 60,
  'pie': 60,
  'avalon_sandwich': 60,
  'avalon_omelette': 60,
  'misty_perch': 36,
  'swamp_eel_stew': 36,
};

export const getQuantityPerFocus = (
  recipeId: string,
  sauceLevel: SauceLevel
): number => {
  const base = BASE_QUANTITY[recipeId];
  if (!base) return 0;

  // Множители уровня — допущение (ASSUMPTION), не проверенное в игре.
  // Зафиксировано в спеке openspec/specs/focus-quantity; изменение требует решения владельца.
  const LEVEL_MULTIPLIERS: Record<SauceLevel, number> = {
    0: 2,    // без соуса
    1: 1,    // .1
    2: 2 / 3, // .2
    3: 1 / 3, // .3
  };

  return Math.round(base * LEVEL_MULTIPLIERS[sauceLevel]);
};
