// packages/utils/calculateMargin.ts

const TAX = 0.935; // 6.5% налог

export const calculateMargin = (sellPrice: number, cost: number, quantityPerFocus: number): number => {
  // 🛡️ Защита от деления на ноль
  if (!quantityPerFocus || quantityPerFocus <= 0) {
    return 0;
  }

  const afterTax = sellPrice * TAX;
  const profitPerItem = afterTax - cost;
  return Math.round(profitPerItem * (1000 / quantityPerFocus));
};
