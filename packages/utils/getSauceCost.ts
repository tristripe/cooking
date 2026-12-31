import sauces from '@albion-type/data/sauces.json';
import type { SauceLevel } from '@albion-type/types';

export const getSauceCost = (level: SauceLevel, prices: Record<string, number>): number => {
  if (level === 0) return 0;


  const sauce = (sauces).find((s) => s.id === level);

  if (!sauce) return 0;

  return sauce.ingredients.reduce((total, ing) => total + (prices[ing.id] || 0) * ing.quantity, 0);
};
