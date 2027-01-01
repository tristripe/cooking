// packages/hooks/useMarketPrices.ts
//
// Универсальный хук цен: источник данных — только кэш React Query под ключом
// ['marketPrices', city] из фабрики pricesQuery. Кэш наполняется SSR-гидрацией,
// клиентским дозапросом при смене города или тестом через setQueryData.
// Параметра «чем себя засеять» нет намеренно (спека market-prices: один канал доставки).

import { useQuery } from '@tanstack/react-query';
import { pricesQuery } from '@albion-type/api/pricesQuery';
import type { City } from '@albion-type/data/cities';

export const useMarketPrices = (city: City) => {
  return useQuery(pricesQuery(city));
};
