'use client';

import { Alert, Box, Button, Spinner, Table } from '@chakra-ui/react';
import { RecipeRow } from './RecipeRow';
import { useRecipeCalculations } from './useRecipeCalculations';
import { CITIES } from "@albion-type/data/cities";
import { SELL_PRICES } from "@albion-type/data/cities";

export const RecipeTable = ({ initialPrices }: { initialPrices: Record<string, number> }) => {
  const { displayData, isLoading, isError, refetch } = useRecipeCalculations(initialPrices);

  if (isError) {
    return (
      <Alert.Root status="error">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>Не удалось загрузить цены</Alert.Title>
          <Alert.Description>
            Проверьте подключение к интернету или попробуйте позже.
            <Button ml={4} size="sm" onClick={() => refetch()}>Повторить</Button>
          </Alert.Description>
        </Alert.Content>
      </Alert.Root>
    );
  }

  if (isLoading && displayData.length === 0) {
    return (
      <Box textAlign="center" py={10}>
        <Spinner size="xl" />
      </Box>
    );
  }

  if (displayData.length === 0) {
    return (
      <Box textAlign="center" py={10} color="gray.500">
        <p>Нет рецептов, подходящих под выбранные фильтры</p>
      </Box>
    );
  }

  return (
    <Table.Root>
      <Table.Header>
        <Table.Row>
          <Table.ColumnHeader>Название</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="right">Кол-во с 1000 фокуса</Table.ColumnHeader>
          <Table.ColumnHeader textAlign="right">Себестоимость</Table.ColumnHeader>
          {CITIES.map((city) => (
            <Table.ColumnHeader key={city} textAlign="right">
              {city.toUpperCase()}
            </Table.ColumnHeader>
          ))}
          {CITIES.map((city) => (
            <Table.ColumnHeader key={`margin-${city}`} textAlign="right">
              Маржа {city.toUpperCase()}
            </Table.ColumnHeader>
          ))}
        </Table.Row>
      </Table.Header>

      <Table.Body>
        {displayData.map((recipe) => (
          <RecipeRow
            key={`${recipe.id}-${recipe.level}`}
            recipe={recipe}
            cities={CITIES}
            sellPrices={SELL_PRICES}
          />
        ))}
      </Table.Body>
    </Table.Root>
  );
};
