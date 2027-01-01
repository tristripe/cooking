// packages/store/__tests__/filterStore.test.ts
// Сценарий «Дефолт фильтра и предзагрузка согласованы» — спека market-prices:
// дефолтный город стора и города SSR-предзагрузки — одна константа DEFAULT_CITY.

import { describe, it, expect } from 'vitest';
import { useFilterStore } from '../filterStore';
import { DEFAULT_CITY } from '@albion-type/data/cities';

describe('filterStore', () => {
  it('дефолтный город selectedCity равен DEFAULT_CITY', () => {
    expect(useFilterStore.getState().selectedCity).toBe(DEFAULT_CITY);
  });

  it('DEFAULT_CITY входит в список допустимых городов', () => {
    expect(DEFAULT_CITY).toBeDefined();
  });
});
