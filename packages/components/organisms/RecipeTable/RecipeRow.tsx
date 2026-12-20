// packages/components/organisms/RecipeTable/RecipeRow.tsx

import { Table } from '@chakra-ui/react';
import type { RecipeWithMeta, SauceLevelOrNone } from '@albion-type/types';

interface RecipeRowProps {
  recipe: RecipeWithMeta;
  cities: readonly string[];
  sellPrices: Record<string, number>;
}

const getRowBg = (level: SauceLevelOrNone): string => {
  if (level === 'none') return 'white';
  switch (level) {
    case 1: return 'green.50';
    case 2: return 'blue.50';
    case 3: return 'purple.50';
    default: return 'white';
  }
};

export const RecipeRow = ({ recipe, cities, sellPrices }: RecipeRowProps) => {
  const bg = getRowBg(recipe.level);

  return (
    <Table.Row>
      <Table.Cell bg={bg}>{recipe.name}</Table.Cell>
      <Table.Cell bg={bg} textAlign="right">
        {recipe.quantityPerFocus}
      </Table.Cell>
      <Table.Cell bg={bg} textAlign="right">
        {recipe.cost}
      </Table.Cell>
      {cities.map((city) => (
        <Table.Cell key={city} textAlign="right">
          {sellPrices[city]}
        </Table.Cell>
      ))}
      {cities.map((city) => {
        const margin = recipe.margins.find((m) => m.city === city);
        return (
          <Table.Cell
            key={`margin-${city}`}
            textAlign="right"
            fontFamily="mono"
          >
            {margin?.margin ?? 0}
          </Table.Cell>
        );
      })}
    </Table.Row>
  );
};
