// packages/utils/__tests__/getQuantityPerFocus.test.ts
// Числа и сценарии — из openspec/changes/unify-sauce-levels/specs/focus-quantity/spec.md
import { describe, it, expect } from 'vitest';
import { getQuantityPerFocus } from '@albion-type/utils';
import type { SauceLevel } from '@albion-type/types';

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

/** Ожидаемый выход для уровней соуса 0, 1, 2, 3 */
const EXPECTED_QUANTITY: Record<RecipeId, Record<SauceLevel, number>> = {
  beef_stew: { 0: 120, 1: 60, 2: 40, 3: 20 },
  avalon_pork_omelette: { 0: 120, 1: 60, 2: 40, 3: 20 },
  pie: { 0: 120, 1: 60, 2: 40, 3: 20 },
  avalon_sandwich: { 0: 120, 1: 60, 2: 40, 3: 20 },
  avalon_omelette: { 0: 120, 1: 60, 2: 40, 3: 20 },
  misty_perch: { 0: 72, 1: 36, 2: 24, 3: 12 },
  swamp_eel_stew: { 0: 72, 1: 36, 2: 24, 3: 12 },
};

const SAUCE_LEVELS: SauceLevel[] = [0, 1, 2, 3];

describe('getQuantityPerFocus', () => {
  describe('известные рецепты и уровни соуса', () => {
    for (const level of SAUCE_LEVELS) {
      it.each(ALL_RECIPES)(`считает уровень ${level}: %s`, (recipeId) => {
        expect(getQuantityPerFocus(recipeId, level)).toBe(
          EXPECTED_QUANTITY[recipeId][level]
        );
      });
    }
  });

  describe('базовые значения', () => {
    it('уровень 0 (без соуса) — удвоенная база', () => {
      expect(getQuantityPerFocus('beef_stew', 0)).toBe(120);
    });

    it('возвращает базовое значение для уровня 1', () => {
      expect(getQuantityPerFocus('beef_stew', 1)).toBe(60);
    });

    it('возвращает 66% для уровня 2', () => {
      expect(getQuantityPerFocus('beef_stew', 2)).toBe(40); // 60 * 2/3 = 40
    });

    it('возвращает 33% для уровня 3', () => {
      expect(getQuantityPerFocus('beef_stew', 3)).toBe(20); // 60 * 1/3 = 20
    });

    it('учитывает рыбные рецепты с базой 36', () => {
      expect(getQuantityPerFocus('misty_perch', 1)).toBe(36);
      expect(getQuantityPerFocus('misty_perch', 2)).toBe(24); // 36 * 2/3 = 24
      expect(getQuantityPerFocus('misty_perch', 3)).toBe(12); // 36 * 1/3 = 12
    });

    it('удваивает базу 36 для уровня 0', () => {
      expect(getQuantityPerFocus('misty_perch', 0)).toBe(72);
      expect(getQuantityPerFocus('swamp_eel_stew', 0)).toBe(72);
    });
  });

  describe('неизвестный рецепт', () => {
    it('возвращает 0 для неизвестного рецепта', () => {
      expect(getQuantityPerFocus('unknown_recipe', 1)).toBe(0);
    });

    it('возвращает 0 на любом уровне соуса', () => {
      for (const level of SAUCE_LEVELS) {
        expect(getQuantityPerFocus('unknown_recipe', level)).toBe(0);
      }
    });

    it('возвращает 0 для пустого id рецепта', () => {
      expect(getQuantityPerFocus('', 1)).toBe(0);
      expect(getQuantityPerFocus('', 0)).toBe(0);
    });

    it('не находит рецепт при другом регистре id', () => {
      expect(getQuantityPerFocus('Beef_Stew', 1)).toBe(0);
      expect(getQuantityPerFocus('BEEF_STEW', 0)).toBe(0);
    });
  });

  describe('некорректные входные данные', () => {
    // Тип SauceLevel допускает только 0–3, поэтому такие значения можно
    // передать только в обход типов. Фиксируем текущее поведение: множитель
    // для неизвестного уровня не найден, результат — NaN.
    it('возвращает NaN для уровней вне диапазона 0–3', () => {
      const invalidLevels = [-1, 4, 1.5] as unknown as SauceLevel[];

      for (const level of invalidLevels) {
        expect(getQuantityPerFocus('beef_stew', level)).toBeNaN();
      }
    });
  });

  describe('свойства результата', () => {
    // В текущих данных все произведения кратны 3, поэтому Math.round не
    // меняет результат и отдельный дробный кейс проверить нельзя.
    it('возвращает целые числа для всех известных рецептов и уровней', () => {
      for (const recipeId of ALL_RECIPES) {
        for (const level of SAUCE_LEVELS) {
          expect(Number.isInteger(getQuantityPerFocus(recipeId, level))).toBe(true);
        }
      }
    });

    it('уменьшается с ростом уровня соуса: 0 > 1 > 2 > 3', () => {
      const [l0, l1, l2, l3] = SAUCE_LEVELS.map((level) =>
        getQuantityPerFocus('beef_stew', level)
      );

      expect(l0).toBeGreaterThan(l1);
      expect(l1).toBeGreaterThan(l2);
      expect(l2).toBeGreaterThan(l3);
    });
  });
});
