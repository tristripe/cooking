// packages/api/__tests__/fetchPricesForCity.test.ts
// Сценарии — из openspec/changes/unify-prices-hydration/specs/market-prices/spec.md.
//
// Числа-маркеры: каждому gameId — своё значение (501–507). Тест падает при любой
// ошибке маппинга gameId ↔ id ингредиента (перестановка, потеря, запись под чужим
// ключом). Числа произвольны по смыслу, но обязаны быть различимыми — см. ревью.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as albionClient from '@albion-type/api/clients/albion';
import { fetchPricesForCity } from '../fetchPricesForCity';

type HistoryPoint = { item_count: number; avg_price: number; timestamp: string };
type HistoryEntry = {
  location: string;
  item_id: string;
  quality: number;
  data: HistoryPoint[];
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

const FS_PRICES = {
  raw_beef: 501,
  raw_pork: 502,
  pumpkin: 503,
  bread: 504,
  cows_milk: 505,
  goose_eggs: 506,
  avalonian_energy: 507,
};

const ZEROS = {
  raw_beef: 0,
  raw_pork: 0,
  pumpkin: 0,
  bread: 0,
  cows_milk: 0,
  goose_eggs: 0,
  avalonian_energy: 0,
};

const entry = (location: string, avgPrices: number[], quality = 1): HistoryEntry => ({
  location,
  item_id: 'ANY',
  quality,
  data: avgPrices.map((avg_price) => ({
    item_count: 10,
    avg_price,
    timestamp: '2027-01-01T00:00:00Z',
  })),
});

const mockHistory = (impl: (itemId: string) => HistoryEntry[] | Promise<HistoryEntry[]>) =>
  vi
    .spyOn(albionClient, 'fetchAlbionHistory')
    .mockImplementation(async (itemId) => impl(itemId));

describe('fetchPricesForCity', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('берёт среднюю цену последней точки качества 1 из выбранного города', async () => {
    mockHistory((itemId) => [
      entry('Fort Sterling', [PRICE_BY_GAME_ID[itemId] - 100, PRICE_BY_GAME_ID[itemId]]),
      entry('Bridgewatch', [999]),
    ]);

    const prices = await fetchPricesForCity('fs');

    expect(prices).toEqual(FS_PRICES);
  });

  it('маппит алиас города на имя API (brec → Brecilien)', async () => {
    mockHistory((itemId) => [entry('Brecilien', [PRICE_BY_GAME_ID[itemId]])]);

    const prices = await fetchPricesForCity('brec');

    expect(prices).toEqual(FS_PRICES);
  });

  it('делает fallback на Bridgewatch, если в выбранном городе нет данных', async () => {
    mockHistory((itemId) => [entry('Bridgewatch', [PRICE_BY_GAME_ID[itemId]])]);

    const prices = await fetchPricesForCity('mart');

    expect(prices).toEqual(FS_PRICES);
  });

  it('ставит 0, если данных нет ни в выбранном городе, ни в Bridgewatch', async () => {
    mockHistory(() => [entry('Martlock', [300])]);

    const prices = await fetchPricesForCity('fs');

    expect(prices).toEqual(ZEROS);
  });

  it('ставит 0 только для упавшего ингредиента (меньше половины)', async () => {
    mockHistory((itemId) => {
      if (itemId === 'T8_MEAT') throw new Error('boom');
      return [entry('Fort Sterling', [PRICE_BY_GAME_ID[itemId]])];
    });

    const prices = await fetchPricesForCity('fs');

    expect(prices).toEqual({
      raw_beef: 0,
      raw_pork: 502,
      pumpkin: 503,
      bread: 504,
      cows_milk: 505,
      goose_eggs: 506,
      avalonian_energy: 507,
    });
  });

  it('завершается ошибкой, если упало не меньше половины запросов', async () => {
    let calls = 0;
    mockHistory(() => {
      calls++;
      if (calls <= 4) throw new Error('down');
      return [entry('Fort Sterling', [PRICE_BY_GAME_ID[calls === 5 ? 'T4_BREAD' : 'T8_MILK']])];
    });

    await expect(fetchPricesForCity('fs')).rejects.toThrow(
      'Не удалось загрузить цены с Albion API'
    );
  });

  it('не завершается ошибкой, если упало меньше половины запросов', async () => {
    let calls = 0;
    mockHistory((itemId) => {
      calls++;
      if (calls <= 3) throw new Error('down');
      return [entry('Fort Sterling', [PRICE_BY_GAME_ID[itemId]])];
    });

    const prices = await fetchPricesForCity('fs');

    // Первые три по порядку обхода (raw_beef, raw_pork, pumpkin) упали — у них 0,
    // остальные получили свои цены-маркеры
    expect(prices).toEqual({
      raw_beef: 0,
      raw_pork: 0,
      pumpkin: 0,
      bread: 504,
      cows_milk: 505,
      goose_eggs: 506,
      avalonian_energy: 507,
    });
  });

  it('ходит батчами: не больше 5 параллельных запросов, по одному на ингредиент', async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    mockHistory(async (itemId) => {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 10));
      inFlight--;
      return [entry('Fort Sterling', [PRICE_BY_GAME_ID[itemId]])];
    });

    const prices = await fetchPricesForCity('fs');

    expect(prices).toEqual(FS_PRICES);
    expect(maxInFlight).toBe(5);
  });
});
