import sauces from '@albion-type/data/sauces.json';
import type { SauceLevelOrNone } from '@albion-type/types';

export const getSauceCost = (level: SauceLevelOrNone, prices: Record<string, number>): number => {
  if (level === 'none') return 0;


  const sauce = (sauces).find((s) => s.id === level);

  if (!sauce) return 0;

  return sauce.ingredients.reduce((total, ing) => total + (prices[ing.id] || 0) * ing.quantity, 0);
};
