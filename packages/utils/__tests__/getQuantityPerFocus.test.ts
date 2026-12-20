import { describe, it, expect } from 'vitest';
import { getQuantityPerFocus } from '@albion-type/utils';
import type { SauceLevel, SauceLevelOrNone } from '@albion-type/types';

/** Все рецепты, для которых задан базовый выход с фокуса */
const ALL_RECIPES = [
  'beef_stew',
  'avalon_pork_omelette',
  'pie',
  'avalon_sandwich',
  'avalon_omelette',
  'misty_perch',
  'swamp_eel_stew',
] as const;

type RecipeId = (typeof ALL_RECIPES)[number];

/** Ожидаемый выход для уровней соуса .1, .2, .3 */
const EXPECTED_QUANTITY: Record<RecipeId, Record<SauceLevel, number>> = {
  beef_stew: { 1: 60, 2: 40, 3: 20 },
  avalon_pork_omelette: { 1: 60, 2: 40, 3: 20 },
  pie: { 1: 60, 2: 40, 3: 20 },
  avalon_sandwich: { 1: 60, 2: 40, 3: 20 },
  avalon_omelette: { 1: 60, 2: 40, 3: 20 },
  misty_perch: { 1: 36, 2: 24, 3: 12 },
  swamp_eel_stew: { 1: 36, 2: 24, 3: 12 },
};

/** Ожидаемый выход без соуса (none): удвоенная база */
const EXPECTED_QUANTITY_NONE: Record<RecipeId, number> = {
  beef_stew: 120,
  avalon_pork_omelette: 120,
  pie: 120,
  avalon_sandwich: 120,
  avalon_omelette: 120,
  misty_perch: 72,
  swamp_eel_stew: 72,
};

const SAUCE_LEVELS: SauceLevel[] = [1, 2, 3];

describe('getQuantityPerFocus', () => {
  describe('известные рецепты и уровни соуса', () => {
    for (const level of SAUCE_LEVELS) {
      it.each(ALL_RECIPES)(`считает .${level}: %s`, (recipeId) => {
        expect(getQuantityPerFocus(recipeId, level)).toBe(
          EXPECTED_QUANTITY[recipeId][level]
        );
      });
    }

    it.each(ALL_RECIPES)('применяет удвоенную базу для none: %s', (recipeId) => {
      expect(getQuantityPerFocus(recipeId, 'none')).toBe(
        EXPECTED_QUANTITY_NONE[recipeId]
      );
    });
  });

  describe('базовые значения', () => {
    it('возвращает базовое значение для .1', () => {
      expect(getQuantityPerFocus('beef_stew', 1)).toBe(60);
    });

    it('возвращает 66% для .2', () => {
      expect(getQuantityPerFocus('beef_stew', 2)).toBe(40); // 60 * 2/3 = 40
    });

    it('возвращает 33% для .3', () => {
      expect(getQuantityPerFocus('beef_stew', 3)).toBe(20); // 60 * 1/3 = 20
    });

    it('учитывает рыбные рецепты с базой 36', () => {
      expect(getQuantityPerFocus('misty_perch', 1)).toBe(36);
      expect(getQuantityPerFocus('misty_perch', 2)).toBe(24); // 36 * 2/3 = 24
      expect(getQuantityPerFocus('misty_perch', 3)).toBe(12); // 36 * 1/3 = 12
    });

    it('возвращает удвоенное базовое значение для none (временный мок)', () => {
      expect(getQuantityPerFocus('beef_stew', 'none')).toBe(120); // 60 * 2
    });

    it('удваивает и базу 36 для none', () => {
      expect(getQuantityPerFocus('misty_perch', 'none')).toBe(72);
      expect(getQuantityPerFocus('swamp_eel_stew', 'none')).toBe(72);
    });
  });

  describe('неизвестный рецепт', () => {
    it('возвращает 0 для неизвестного рецепта', () => {
      expect(getQuantityPerFocus('unknown_recipe', 1)).toBe(0);
    });

    it('возвращает 0 на любом уровне соуса, включая none', () => {
      const levels: SauceLevelOrNone[] = [1, 2, 3, 'none'];

      for (const level of levels) {
        expect(getQuantityPerFocus('unknown_recipe', level)).toBe(0);
      }
    });

    it('возвращает 0 для пустого id рецепта', () => {
      expect(getQuantityPerFocus('', 1)).toBe(0);
      expect(getQuantityPerFocus('', 'none')).toBe(0);
    });

    it('не находит рецепт при другом регистре id', () => {
      expect(getQuantityPerFocus('Beef_Stew', 1)).toBe(0);
      expect(getQuantityPerFocus('BEEF_STEW', 'none')).toBe(0);
    });
  });

  describe('некорректные входные данные', () => {
    // Тип SauceLevel допускает только 1 | 2 | 3, поэтому такие значения можно
    // передать только в обход типов. Фиксируем текущее поведение: множитель
    // для неизвестного уровня не найден, результат — NaN.
    it('возвращает NaN для уровней вне диапазона 1–3', () => {
      const invalidLevels = [-1, 0, 4, 1.5] as unknown as SauceLevelOrNone[];

      for (const level of invalidLevels) {
        expect(getQuantityPerFocus('beef_stew', level)).toBeNaN();
      }
    });

    it('возвращает NaN для неизвестного строкового уровня соуса', () => {
      expect(getQuantityPerFocus('beef_stew', 'None' as SauceLevelOrNone)).toBeNaN();
      expect(getQuantityPerFocus('beef_stew', '' as SauceLevelOrNone)).toBeNaN();
    });
  });

  describe('свойства результата', () => {
    // В текущих данных все произведения кратны 3, поэтому Math.round не
    // меняет результат и отдельный дробный кейс проверить нельзя.
    it('возвращает целые числа для всех известных рецептов и уровней', () => {
      const levels: SauceLevelOrNone[] = [1, 2, 3, 'none'];

      for (const recipeId of ALL_RECIPES) {
        for (const level of levels) {
          expect(Number.isInteger(getQuantityPerFocus(recipeId, level))).toBe(true);
        }
      }
    });

    it('уменьшается с ростом уровня соуса: none > .1 > .2 > .3', () => {
      const levels: SauceLevelOrNone[] = ['none', 1, 2, 3];

      for (const recipeId of ALL_RECIPES) {
        const [none, level1, level2, level3] = levels.map((level) =>
          getQuantityPerFocus(recipeId, level)
        );

        expect(none).toBeGreaterThan(level1);
        expect(level1).toBeGreaterThan(level2);
        expect(level2).toBeGreaterThan(level3);
      }
    });
  });
});
