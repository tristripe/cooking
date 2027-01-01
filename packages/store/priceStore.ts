import { create } from 'zustand';

/**
 * Стор хранит ТОЛЬКО ручные правки цен (overrides).
 * Базовые цены с сервера живут в react-query (usePrices).
 * effective = mergePrices(base, overrides).
 */
interface PriceOverrideState {
  overrides: Record<string, number>;
  setOverride: (id: string, price: number) => void;
  clearOverride: (id: string) => void;
  clearAllOverrides: () => void;
}

export const usePriceStore = create<PriceOverrideState>((set) => ({
  overrides: {},

  setOverride: (id, price) =>
    set((state) => ({ overrides: { ...state.overrides, [id]: price } })),

  clearOverride: (id) =>
    set((state) => {
      const rest = { ...state.overrides };
      delete rest[id];
      return { overrides: rest };
    }),

  clearAllOverrides: () => set({ overrides: {} }),
}));
