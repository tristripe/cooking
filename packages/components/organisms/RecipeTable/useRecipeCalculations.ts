// packages/components/organisms/RecipeTable/useRecipeCalculations.ts

import { useMemo } from 'react';
import { useFilterStore } from '@albion-type/store/filterStore';
import { usePriceStore } from '@albion-type/store/priceStore';
import recipes from '@albion-type/data/recipes.json';
import { calculateCost, calculateMargin, getQuantityPerFocus } from '@albion-type/utils';
import type { Margin, SauceLevelOrNone } from '@albion-type/types';
import { CITIES, SELL_PRICES } from "@albion-type/data/cities";
import {useCityPrices} from "@albion-type/hooks";

const ALL_LEVELS: SauceLevelOrNone[] = [1, 2, 3];
const LEVEL_ORDER: Record<SauceLevelOrNone, number> = { 1: 0, 2: 1, 3: 2, none: 3 };

export const useRecipeCalculations = (initialPrices?: Record<string, number>) => {
  const overrides = usePriceStore((state) => state.overrides);
  const { selectedRecipes, selectedLevels, returnRate } = useFilterStore();

  const { data: prices, isLoading, isError, refetch } = useCityPrices(initialPrices);

  const currentPrices = useMemo(() => {
    return { ...(prices ?? {}), ...overrides };
  }, [prices, overrides]);

  const levelsToShow = useMemo((): SauceLevelOrNone[] => {
    if (selectedLevels.length === 0) return ALL_LEVELS;
    return [...selectedLevels].sort((a, b) => LEVEL_ORDER[a] - LEVEL_ORDER[b]);
  }, [selectedLevels]);

  const filteredRecipes = useMemo(() => {
    if (selectedRecipes.length === 0) return recipes;
    const selectedSet = new Set(selectedRecipes);
    return recipes.filter((r) => selectedSet.has(r.id));
  }, [selectedRecipes]);

  const displayData = useMemo(() => {
    return filteredRecipes.flatMap((recipe) =>
      levelsToShow.map((level) => {
        const quantityPerFocus = getQuantityPerFocus(recipe.id, level);
        const cost = calculateCost(recipe, currentPrices, level, returnRate);

        const margins: Margin[] = CITIES.map((city) => ({
          city,
          sellPrice: SELL_PRICES[city],
          margin: calculateMargin(SELL_PRICES[city], cost, quantityPerFocus),
        }));

        return { ...recipe, level, quantityPerFocus, cost, margins };
      })
    );
  }, [filteredRecipes, levelsToShow, currentPrices, returnRate]);

  return {
    displayData,
    isLoading,
    isError,
    refetch,
  };
};
