'use client';

import dynamic from 'next/dynamic';

const RecipeSelector = dynamic(
  () => import('../RecipeSelector/RecipeSelector').then((mod) => mod.RecipeSelector),
  { ssr: false }
);

const LevelSelector = dynamic(
  () => import('../LevelSelector/LevelSelector').then((mod) => mod.LevelSelector),
  { ssr: false }
);

import {Button, Flex} from '@chakra-ui/react';
import recipes from '@albion-type/data/recipes.json';
import {useFilterStore} from "@albion-type/store/filterStore";
import {CitySelector, PriceFetcher, ReturnRateInput, SaucePriceInputs} from "@albion-type/components/molecules";
import {EnergyPriceInput} from "@albion-type/components/molecules/EnergyPriceInput/EnergyPriceInput";

export const Toolbar = () => {
  const {
    selectedRecipes,
    setSelectedRecipes,
    selectedLevels,
    setSelectedLevels
  } = useFilterStore();

  return (
    <Flex gap={4} align="center" wrap="wrap">
      <RecipeSelector
        recipes={recipes}
        selectedIds={selectedRecipes}
        onChange={setSelectedRecipes}
        placeholder="Выберите рецепты..."
        label="Рецепты"
      />
      <LevelSelector
        selectedLevels={selectedLevels}
        onChange={setSelectedLevels}
        label="Уровень зачарования"
      />
      <SaucePriceInputs />
      <ReturnRateInput />
      <EnergyPriceInput />
      <CitySelector />
      <PriceFetcher />
    </Flex>
  );
};
