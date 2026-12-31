// packages/store/filterStore.ts

import { create } from 'zustand';
import type { SauceLevel } from '@albion-type/types';
import type { City } from '@albion-type/data/cities';

interface FilterState {
  selectedRecipes: string[];
  selectedLevels: SauceLevel[];
  returnRate: number;

  selectedCity: City;
  setSelectedCity: (city: City) => void;

  setSelectedRecipes: (ids: string[]) => void;
  setSelectedLevels: (levels: SauceLevel[]) => void;
  setReturnRate: (rate: number) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedRecipes: [],
  selectedLevels: [0],
  returnRate: 0.52,

  selectedCity: 'fs', // 👈 Дефолтное значение (алиас)

  setSelectedCity: (city) => set({ selectedCity: city }),

  setSelectedRecipes: (ids) => set({ selectedRecipes: ids }),
  setSelectedLevels: (levels) => set({ selectedLevels: levels }),
  setReturnRate: (rate) => set({ returnRate: rate }),
}));
