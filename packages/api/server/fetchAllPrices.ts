// packages/api/server/fetchAllPrices.ts

import { fetchAlbionHistory } from '../clients/albion';
import {ingredients} from "@albion-type/data";

export const fetchAllPrices = async () => {
  const prices: Record<string, number> = {};

  for (const ing of ingredients) {
    try {
      const history = await fetchAlbionHistory(ing.gameId, 'europe', 24);

      const entry = history.find(
        (item) => item.location === 'Fort Sterling' && item.quality === 1
      );

      if (entry && entry.data.length > 0) {
        const latest = entry.data[entry.data.length - 1];
        prices[ing.id] = latest.avg_price;
      } else {
        // Fallback: пробуем Bridgewatch
        const fallback = history.find(
          (item) => item.location === 'Bridgewatch' && item.quality === 1
        );
        if (fallback && fallback.data.length > 0) {
          const latest = fallback.data[fallback.data.length - 1];
          prices[ing.id] = latest.avg_price;
        } else {
          prices[ing.id] = 0;
        }
      }

      // Задержка между запросами (200ms), чтобы не превысить лимит
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.warn(`Failed to fetch price for ${ing.id}:`, error);
      prices[ing.id] = 0;
    }
  }

  return prices;
};
