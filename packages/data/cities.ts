// packages/data/cities.ts
export const CITIES = ['fs', 'bridge', 'mart', 'brec'] as const;
export type City = typeof CITIES[number];

// 👇 Маппинг алиасов на полные имена в API
export const API_CITY_NAMES: Record<City, string> = {
  fs: 'Fort Sterling',
  bridge: 'Bridgewatch',
  mart: 'Martlock',
  brec: 'Brecilien',
};


export const SELL_PRICES: Record<City, number> = {
  fs: 35300,
  bridge: 35800,
  mart: 35000,
  brec: 38000,
};
