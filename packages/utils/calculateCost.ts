import { getSauceCost } from './getSauceCost';
import { Recipe } from '@albion-type/types/recipe.types';
import {SauceLevelOrNone} from "@albion-type/types";

export const calculateCost = (
  recipe: Recipe,
  prices: Record<string, number>,
  sauceLevel: SauceLevelOrNone,
  returnRate: number = 0.48
): number => {
  // Разделяем стоимость на возвратную и невозвратную
  let refundableCost = 0;
  let nonRefundableCost = 0;

  recipe.ingredients.forEach((ing) => {
    const price = prices[ing.id] || 0;
    const cost = price * ing.quantity;

    // Если ингредиент помечен как невозвратный (например, энергия)
    if (ing.isRefundable === false) {
      nonRefundableCost += cost;
    } else {
      refundableCost += cost;
    }
  });

  // Добавляем соус (он возвратный)
  let sauceCost = 0;
  if (sauceLevel && sauceLevel !== 'none') {
    const isFishRecipe = recipe.id.includes('fish');
    const saucePerBatch = isFishRecipe ? 27 : 90;
    const saucePrice = getSauceCost(sauceLevel, prices);
    sauceCost = saucePrice * saucePerBatch;
    refundableCost += sauceCost; // соус участвует в возврате
  }

  // Общая стоимость ДО возврата
  const totalCost = refundableCost + nonRefundableCost;

  // Делим на порции (обычно 10)
  const costPerPortion = totalCost / recipe.portions;

  // Применяем возврат только к возвратной части
  const refundablePerPortion = refundableCost / recipe.portions;
  const nonRefundablePerPortion = nonRefundableCost / recipe.portions;

  const result = refundablePerPortion * (1 - returnRate) + nonRefundablePerPortion;

  return Math.round(result);
};
