// packages/utils/__tests__/calculateCost.test.ts

import {describe, it, expect} from 'vitest';
import {calculateCost} from '../calculateCost';
import {Recipe} from "@albion-type/types/recipe.types";

describe('calculateCost', () => {

  describe('Базовый расчет', () => {
    it('считает стоимость ингредиентов без возврата', () => {
      const recipe: Recipe = {
        id: 'beef_stew',
        name: 'Beef Stew',
        tier: 8,
        portions: 10,
        ingredients: [
          {id: 'raw_beef', quantity: 72},
          {id: 'bread', quantity: 36},
          {id: 'pumpkin', quantity: 36},
        ],
      };
      const prices = {raw_beef: 100, bread: 50, pumpkin: 75};
      const returnRate = 0;

      const cost = calculateCost(recipe, prices, 'none', returnRate);
      expect(cost).toBe(1170);
    });

    it('применяет возврат ко всем ингредиентам (кроме энергии)', () => {
      const recipe: Recipe = {
        id: 'avalon_pork_omelette',
        name: 'Avalonian Pork Omelette',
        tier: 7,
        portions: 10,
        ingredients: [
          {id: 'cows_milk', quantity: 36, isRefundable: true},
          {id: 'raw_pork', quantity: 72, isRefundable: true},
          {id: 'goose_eggs', quantity: 18, isRefundable: true},
          {id: 'avalonian_energy', quantity: 90, isRefundable: false},
        ],
      };
      const prices = {
        cows_milk: 10,
        raw_pork: 20,
        goose_eggs: 15,
        avalonian_energy: 100,
      };
      const returnRate = 0.5;

      const cost = calculateCost(recipe, prices, 'none', returnRate);
      expect(cost).toBe(1004);
    });
  });

  describe('Соусы и сложные расчеты', () => {
    it('учитывает стоимость соуса и применяет к нему возврат', () => {
      const recipe: Recipe = {
        id: 'avalon_pork_omelette',
        name: 'Avalonian Pork Omelette',
        tier: 7,
        portions: 10,
        ingredients: [
          {id: 'cows_milk', quantity: 36, isRefundable: true},
          {id: 'raw_pork', quantity: 72, isRefundable: true},
          {id: 'goose_eggs', quantity: 18, isRefundable: true},
          {id: 'avalonian_energy', quantity: 90, isRefundable: false},
        ],
      };
      const prices = {
        cows_milk: 10,
        raw_pork: 20,
        goose_eggs: 15,
        avalonian_energy: 100,
        fish: 50,
        seaweed: 30,
      };
      const returnRate = 0.5;
      const sauceLevel = 1; // 👈 БЫЛО '.1', СТАЛО 1

      // 1. Ингредиенты без энергии с возвратом: (36*10 + 72*20 + 18*15) * 0.5 = 1035
      // 2. Энергия: 90 * 100 = 9000 (без возврата)
      // 3. Соус: 90 * (15*50 + 1*30) = 90 * 780 = 70200, с возвратом 50% = 35100
      // Итого: 1035 + 9000 + 35100 = 45135
      // На 10 порций: 45135 / 10 = 4513.5 → 4514
      const cost = calculateCost(recipe, prices, sauceLevel, returnRate);
      expect(cost).toBe(4514);
    });
  });

  describe('Крайние случаи', () => {
    it('возвращает 0, если нет ингредиентов', () => {
      const recipe: Recipe = {
        id: 'empty',
        name: 'Empty',
        tier: 1,
        portions: 1,
        ingredients: [],
      };
      expect(calculateCost(recipe, {}, 'none')).toBe(0);
    });

    it('возвращает 0, если все цены отсутствуют', () => {
      const recipe: Recipe = {
        id: 'test',
        name: 'Test',
        tier: 1,
        portions: 1,
        ingredients: [{id: 'raw_beef', quantity: 10}],
      };
      expect(calculateCost(recipe, {}, 'none')).toBe(0);
    });

    it('пропускает ингредиенты с отсутствующей ценой', () => {
      const recipe: Recipe = {
        id: 'test',
        name: 'Test',
        tier: 1,
        portions: 1,
        ingredients: [
          {id: 'raw_beef', quantity: 10},
          {id: 'pumpkin', quantity: 5},
        ],
      };
      const prices = {raw_beef: 100};
      const returnRate = 0; // 👈 Отключаем возврат

      const cost = calculateCost(recipe, prices, 'none', returnRate);
      expect(cost).toBe(1000);
    });

    it('не применяет возврат к энергии, даже если returnRate > 0', () => {
      const recipe: Recipe = {
        id: 'avalon_pork_omelette',
        name: 'Avalonian Pork Omelette',
        tier: 7,
        portions: 10,
        ingredients: [
          {id: 'avalonian_energy', quantity: 90, isRefundable: false},
        ],
      };
      const prices = {avalonian_energy: 200};
      const returnRate = 0.5;

      const cost = calculateCost(recipe, prices, 'none', returnRate);
      expect(cost).toBe(1800);
    });

    it('округляет до целого', () => {
      const recipe = {id: 't', name: 'T', tier: 1, portions: 10, ingredients: [{id: 'a', quantity: 3}]};
      expect(calculateCost(recipe, {a: 7}, 'none', 0.15)).toBe(2); // 3*7*0.85/10 = 1.785 → 2
    });

  });
});
