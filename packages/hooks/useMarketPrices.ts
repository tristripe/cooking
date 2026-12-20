// packages/hooks/useMarketPrices.ts

import {useRef, useState} from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAlbionHistory } from '@albion-type/api/clients/albion';
import { ingredients } from '@albion-type/data';
import { API_CITY_NAMES, type City } from '@albion-type/data/cities'; // 👈 Импортируем

const chunk = <T,>(arr: T[], size: number): T[][] => {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
};

export const useMarketPrices = (city: City, initialPrices?: Record<string, number>) => {
  const apiCityName = API_CITY_NAMES[city];
  const [initialPricesValue] = useState(initialPrices);

  return useQuery({
    queryKey: ['marketPrices', city],
    queryFn: async () => {
      const prices: Record<string, number> = {};
      let errorCount = 0;

      const batches = chunk(ingredients, 5);

      for (const batch of batches) {
        const results = await Promise.allSettled(
          batch.map(async (ing) => {
            const history = await fetchAlbionHistory(ing.gameId, 'europe', 24);

            const entry = history.find(
              (item) => item.location === apiCityName && item.quality === 1
            );

            if (entry && entry.data.length > 0) {
              return { id: ing.id, price: entry.data[entry.data.length - 1].avg_price };
            }

            const fallback = history.find(
              (item) => item.location === 'Bridgewatch' && item.quality === 1
            );
            if (fallback && fallback.data.length > 0) {
              return { id: ing.id, price: fallback.data[fallback.data.length - 1].avg_price };
            }

            return { id: ing.id, price: 0 };
          })
        );

        results.forEach((result) => {
          if (result.status === 'fulfilled') {
            prices[result.value.id] = result.value.price;
          } else {
            errorCount++;
          }
        });
      }

      // Если упало больше половины — ошибка
      if (errorCount >= ingredients.length / 2) {
        throw new Error('Не удалось загрузить цены с Albion API');
      }

      return prices;
    },
    initialData: initialPricesValue,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 0,
  });
};
