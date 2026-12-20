// packages/store/filterStore.ts

import { create } from 'zustand';
import type {City, SauceLevelOrNone} from '@albion-type/types';

interface FilterState {
  selectedRecipes: string[];
  selectedLevels: SauceLevelOrNone[];
  returnRate: number;

  selectedCity: City;
  setSelectedCity: (city: City) => void;

  setSelectedRecipes: (ids: string[]) => void;
  setSelectedLevels: (levels: SauceLevelOrNone[]) => void;
  setReturnRate: (rate: number) => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedRecipes: [],
  selectedLevels: ['none'],
  returnRate: 0.52,

  selectedCity: 'fs', // 👈 Дефолтное значение (алиас)

  setSelectedCity: (city) => set({ selectedCity: city }),

  setSelectedRecipes: (ids) => set({ selectedRecipes: ids }),
  setSelectedLevels: (levels) => set({ selectedLevels: levels }),
  setReturnRate: (rate) => set({ returnRate: rate }),
}));
