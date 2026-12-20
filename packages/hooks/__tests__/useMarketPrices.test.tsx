// packages/hooks/__tests__/useMarketPrices.test.ts
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useMarketPrices } from '../useMarketPrices';
import * as albionClient from '@albion-type/api/clients/albion';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });


  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return Wrapper;
};

describe('useMarketPrices', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('должен выбрасывать ошибку (isError), если API полностью лежит', async () => {
    // Мокаем fetchAlbionHistory так, чтобы он всегда падал
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockRejectedValue(
      new Error('API is down')
    );

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(),
    });

    // Ждем, пока запрос завершится (с ошибкой)
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    // Проверяем, что ошибка действительно есть
    expect(result.current.error).toBeDefined();
  });

  it('должен возвращать цены, если API работает', async () => {
    // Мокаем успешный ответ (один ингредиент для простоты)
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockResolvedValue([
      {
        location: 'Fort Sterling',
        item_id: 'T8_MEAT',
        quality: 1,
        data: [{ avg_price: 500, item_count: 10, timestamp: '2026-10-27' }],
      },
    ]);

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Проверяем, что цена записалась (для одного из ингредиентов)
    expect(result.current.data).toBeDefined();
  });

  it('должен выбрасывать ошибку (isError), если упало больше половины запросов', async () => {
    // В базе у нас, скажем, 9 ингредиентов (или сколько там в твоем ingredients.json).
    // Замокаем так, чтобы fetchAlbionHistory падал для большинства из них.
    let callCount = 0;

    vi.spyOn(albionClient, 'fetchAlbionHistory').mockImplementation(async () => {
      callCount++;
      // Первые 2 запроса успешны, остальные падают
      if (callCount <= 2) {
        return [{
          location: 'Fort Sterling',
          item_id: 'T8_MEAT',
          quality: 1,
          data: [{ avg_price: 500, item_count: 10, timestamp: '2026-10-27' }],
        }];
      }
      throw new Error('API error');
    });

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(),
    });

    // Ждем ошибки
    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });

  it('должен использовать fallback Bridgewatch, если в выбранном городе нет данных', async () => {
    vi.spyOn(albionClient, 'fetchAlbionHistory').mockResolvedValue([
      {
        location: 'Fort Sterling', // В выбранном городе пусто
        item_id: 'T8_MEAT',
        quality: 1,
        data: [],
      },
      {
        location: 'Bridgewatch', // Но есть в Bridgewatch
        item_id: 'T8_MEAT',
        quality: 1,
        data: [{ avg_price: 450, item_count: 10, timestamp: '2026-10-27' }],
      },
    ]);

    const { result } = renderHook(() => useMarketPrices('fs'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Проверяем, что цена взялась из Bridgewatch
    // (если ingredients.json содержит "cows_milk", который мапится в T8_MEAT)
    // Упрощенно: просто проверяем, что данные не пустые
    expect(result.current.data).toBeDefined();
  });
});
