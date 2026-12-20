// packages/api/transformers/prices.ts

import type { AlbionPriceResponse } from '../clients/albion';
import type { Ingredient } from '@albion-type/types';

export type CityAlias = 'fs' | 'bridge' | 'mart' | 'brec';

export const CITY_MAP: Record<CityAlias, string> = {
  fs: 'Fort Sterling',
  bridge: 'Bridgewatch',
  mart: 'Martlock',
  brec: 'Brecilien',
};

export const transformPrices = (
  rawPrices: AlbionPriceResponse[],
  ingredients: Ingredient[],
  cityAlias: CityAlias
): Record<string, number> => {
  const cityName = CITY_MAP[cityAlias];
  const result: Record<string, number> = {};

  ingredients.forEach((ing) => {
    const priceEntry = rawPrices.find(
      (p) => p.item_id === ing.gameId && p.city === cityName
    );
    result[ing.id] = priceEntry?.price ?? 0;
  });

  return result;
};
