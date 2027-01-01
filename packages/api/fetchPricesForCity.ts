// packages/api/fetchPricesForCity.ts
//
// Единая изоморфная выборка цен ингредиентов по городу (спека market-prices):
// используется и серверным prefetchQuery, и клиентским useQuery.
// Правило: выбранный город (качество 1) → fallback Bridgewatch → 0;
// ошибка целиком, если упало ≥ половины запросов. Батчи по 5.

import { fetchAlbionHistory } from './clients/albion';
import { ingredients } from '@albion-type/data';
import { API_CITY_NAMES, type City } from '@albion-type/data/cities';

const BATCH_SIZE = 5;
const FALLBACK_CITY = 'Bridgewatch';
const REGION = 'europe';
const TIME_SCALE = 24;

const chunk = <T,>(arr: T[], size: number): T[][] => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export const fetchPricesForCity = async (city: City): Promise<Record<string, number>> => {
  const apiCityName = API_CITY_NAMES[city];
  const prices: Record<string, number> = {};
  let errorCount = 0;

  const batches = chunk(ingredients, BATCH_SIZE);

  for (const batch of batches) {
    const results = await Promise.allSettled(
      batch.map(async (ing) => {
        const history = await fetchAlbionHistory(ing.gameId, REGION, TIME_SCALE);

        const entry = history.find(
          (item) => item.location === apiCityName && item.quality === 1
        );
        if (entry && entry.data.length > 0) {
          return entry.data[entry.data.length - 1].avg_price;
        }

        const fallback = history.find(
          (item) => item.location === FALLBACK_CITY && item.quality === 1
        );
        if (fallback && fallback.data.length > 0) {
          return fallback.data[fallback.data.length - 1].avg_price;
        }

        return 0;
      })
    );

    results.forEach((result, index) => {
      const ing = batch[index];
      if (result.status === 'fulfilled') {
        prices[ing.id] = result.value;
      } else {
        errorCount++;
        prices[ing.id] = 0;
      }
    });
  }

  // Если упало не меньше половины — ошибка целиком
  if (errorCount >= ingredients.length / 2) {
    throw new Error('Не удалось загрузить цены с Albion API');
  }

  return prices;
};
