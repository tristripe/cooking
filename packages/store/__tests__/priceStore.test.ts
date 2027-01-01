// packages/store/__tests__/priceStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { usePriceStore } from '../priceStore';

describe('priceStore', () => {
  beforeEach(() => {
    usePriceStore.getState().clearAllOverrides();
  });

  it('setOverride добавляет ручную правку', () => {
    usePriceStore.getState().setOverride('T8_MEAT', 500);

    expect(usePriceStore.getState().overrides).toEqual({ T8_MEAT: 500 });
  });

  it('setOverride перезаписывает существующую правку', () => {
    usePriceStore.getState().setOverride('T8_MEAT', 500);
    usePriceStore.getState().setOverride('T8_MEAT', 700);

    expect(usePriceStore.getState().overrides['T8_MEAT']).toBe(700);
  });

  it('clearOverride удаляет только указанный id', () => {
    usePriceStore.getState().setOverride('T8_MEAT', 500);
    usePriceStore.getState().setOverride('T8_FISH', 300);

    usePriceStore.getState().clearOverride('T8_MEAT');

    expect(usePriceStore.getState().overrides).toEqual({ T8_FISH: 300 });
  });

  it('clearOverride не падает при удалении несуществующего id', () => {
    usePriceStore.getState().setOverride('T8_FISH', 300);

    usePriceStore.getState().clearOverride('NO_SUCH_ID');

    expect(usePriceStore.getState().overrides).toEqual({ T8_FISH: 300 });
  });

  it('clearAllOverrides очищает все правки', () => {
    usePriceStore.getState().setOverride('T8_MEAT', 500);
    usePriceStore.getState().setOverride('T8_FISH', 300);

    usePriceStore.getState().clearAllOverrides();

    expect(usePriceStore.getState().overrides).toEqual({});
  });
});
