// packages/hooks/__tests__/useMarketPrices.test.tsx
// Сценарии — из openspec/changes/unify-prices-hydration/specs/market-prices/spec.md:
// единый ключ, сеяние кэша вместо пропа, значения цен, смена города без смешивания данных.
//
// Числа-маркеры: у каждого ингредиента своя цена (fs: 501–507, bridge: 601–607),
// чтобы тест падал при любой ошибке маппинга gameId ↔ id или смешивании городов.

import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useMarketPrices } from '../useMarketPrices';
import { pricesQuery } from '@albion-type/api';
import * as albionClient from '@albion-type/api/clients/albion';
import type { City } from '@albion-type/data/cities';

type Prices = Record<string, number>;
type HistoryEntry = {
  location: string;
  item_id: string;
  quality: number;
  data: { item_count: number; avg_price: number; timestamp: string }[];
};

const PRICE_BY_GAME_ID: Record<string, number> = {
  T8_MEAT: 501, // raw_beef
  T7_MEAT: 502, // raw_pork
  T8_PUMPKIN: 503, // pumpkin
  T4_BREAD: 504, // bread
  T8_MILK: 505, // cows_milk
  T5_EGG: 506, // goose_eggs
  QUESTITEM_TOKEN_AVALON: 507, // avalonian_energy
};

const BRIDGE_PRICE_BY_GAME_ID: Record<string, number> = {
  T8_MEAT: 601,
  T7_MEAT: 602,
  T8_PUMPKIN: 603,
  T4_BREAD: 604,
  T8_MILK: 605,
  T5_EGG: 606,
  QUESTITEM_TOKEN_AVALON: 607,
};

const FS_PRICES: Prices = {
  raw_beef: 501,
  raw_pork: 502,
  pumpkin: 503,
  bread: 504,
  cows_milk: 505,
  goose_eggs: 506,
  avalonian_energy: 507,
};

const BRIDGE_PRICES: Prices = {
  raw_beef: 601,
  raw_pork: 602,
  pumpkin: 603,
  bread: 604,
  cows_milk: 605,
  goose_eggs: 606,
  avalonian_energy: 607,
};

const entry = (location: string, avgPrice: number): HistoryEntry => ({
  location,
  item_id: 'ANY',
  quality: 1,
  data: [{ item_count: 10, avg_price: avgPrice, timestamp: '2027-01-01T00:00:00Z' }],
});

const createClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

const createWrapper = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

describe('useMarketPrices', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('читает цены, засеянные в кэш под pricesQuery(city), не выполняя запросов', async () => {
    const spy = vi.spyOn(albionClient, 'fetchAlbionHistory');
    const queryClient = createClient();
    queryClient.setQueryData(pricesQuery('fs').queryKey, FS_PRICES);

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(FS_PRICES);
    expect(spy).not.toHaveBeenCalled();
  });

  it('возвращает цены своего города по каждому ингредиенту (city → имя API, gameId → id)', async () => {
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockImplementation(async (itemId) => [
      entry('Fort Sterling', PRICE_BY_GAME_ID[itemId]),
    ]);

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(createClient()),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(FS_PRICES);
  });

  it('ошибка queryFn приводит к isError', async () => {
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockRejectedValue(new Error('API is down'));

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(createClient()),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error).toBeDefined();
  });

  it('смена города — отдельный ключ: засеянные цены fs не смешиваются с ценами bridge', async () => {
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockImplementation(async (itemId) => [
      entry('Bridgewatch', BRIDGE_PRICE_BY_GAME_ID[itemId]),
    ]);

    const queryClient = createClient();
    queryClient.setQueryData(pricesQuery('fs').queryKey, FS_PRICES);

    const { result, rerender } = renderHook(
      ({ city }: { city: City }) => useMarketPrices(city),
      { wrapper: createWrapper(queryClient), initialProps: { city: 'fs' as City } }
    );

    await waitFor(() => {
      expect(result.current.data).toEqual(FS_PRICES);
    });

    rerender({ city: 'bridge' });

    // Ждём именно данные нового города — точный словарь bridge, не «не равно fs»
    await waitFor(() => {
      expect(result.current.data).toEqual(BRIDGE_PRICES);
    });

    // Ключ fs не затронут — данные прежнего города остались на месте
    expect(queryClient.getQueryData(pricesQuery('fs').queryKey)).toEqual(FS_PRICES);
  });

  it('параметр initialPrices удалён: хук сеется только кэшем (смена города — всегда дозапрос)', async () => {
    // После удаления initialData кэш bridge пуст до завершения запроса —
    // интерфейс не имеет доступа к чужим ценам (сценарий «Смена города не показывает чужие данные»).
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockImplementation(async (itemId) => [
      entry('Bridgewatch', BRIDGE_PRICE_BY_GAME_ID[itemId]),
    ]);

    const queryClient = createClient();
    queryClient.setQueryData(pricesQuery('fs').queryKey, FS_PRICES);

    // Ключ bridge никогда не сеялся ничем, кроме собственного queryFn
    expect(queryClient.getQueryData(pricesQuery('bridge').queryKey)).toBeUndefined();

    const { result } = renderHook(() => useMarketPrices('bridge'), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.data).toEqual(BRIDGE_PRICES);
    });
  });
});
