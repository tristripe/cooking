// packages/api/pricesQuery.ts
//
// Фабрика опций запроса цен — единственный источник ключа и queryFn.
// Сервер (app/page.tsx: prefetchQuery) и клиент (useMarketPrices: useQuery)
// обязаны использовать один и тот же объект опций, чтобы hydration совпадал.

import { fetchPricesForCity } from './fetchPricesForCity';
import type { City } from '@albion-type/data/cities';

const STALE_TIME_MS = 60_000;

export const pricesQuery = (city: City) => ({
  queryKey: ['marketPrices', city] as const,
  queryFn: () => fetchPricesForCity(city),
  staleTime: STALE_TIME_MS,
  refetchOnWindowFocus: false,
  retry: 0,
});
