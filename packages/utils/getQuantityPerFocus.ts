// packages/utils/getQuantityPerFocus.ts
import type { SauceLevel, SauceLevelOrNone } from '@albion-type/types';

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
  sauceLevel: SauceLevelOrNone
): number => {
  const base = BASE_QUANTITY[recipeId];
  if (!base) return 0;

  // 🧪 MOCK: Если нет соуса (none), пока считаем, что выход с фокуса в 2 раза больше базы
  if (sauceLevel === 'none') {
    return base * 2;
  }

  const multipliers: Record<SauceLevel, number> = {
    1: 1,      // .1
    2: 2/3,    // .2
    3: 1/3,    // .3
  };

  return Math.round(base * multipliers[sauceLevel]);
};
