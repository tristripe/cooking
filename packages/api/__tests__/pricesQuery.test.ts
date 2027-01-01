// packages/api/__tests__/pricesQuery.test.ts
// Фабрика опций запроса цен — единый источник ключа и queryFn для сервера и клиента.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as albionClient from '@albion-type/api/clients/albion';
import { pricesQuery } from '../pricesQuery';

describe('pricesQuery', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('ключ запроса — ["marketPrices", city] (одинаковый для сервера и клиента)', () => {
    expect(pricesQuery('fs').queryKey).toEqual(['marketPrices', 'fs']);
    expect(pricesQuery('bridge').queryKey).toEqual(['marketPrices', 'bridge']);
    expect(pricesQuery('mart').queryKey).toEqual(['marketPrices', 'mart']);
    expect(pricesQuery('brec').queryKey).toEqual(['marketPrices', 'brec']);
  });

  it('опции запроса: staleTime 60с, без refetch по фокусу, без retry', () => {
    const options = pricesQuery('fs');

    expect(options.staleTime).toBe(60_000);
    expect(options.refetchOnWindowFocus).toBe(false);
    expect(options.retry).toBe(0);
  });

  it('queryFn загружает цены именно для города из фабрики', async () => {
    const spy = vi
      .spyOn(albionClient, 'fetchAlbionHistory')
      .mockResolvedValue([
        {
          location: 'Bridgewatch',
          item_id: 'ANY',
          quality: 1,
          data: [{ item_count: 10, avg_price: 450, timestamp: '2027-01-01T00:00:00Z' }],
        },
      ]);

    const prices = await pricesQuery('bridge').queryFn();

    expect(prices.raw_beef).toBe(450);
    expect(spy).toHaveBeenCalledWith('T8_MEAT', 'europe', 24);
  });
});
