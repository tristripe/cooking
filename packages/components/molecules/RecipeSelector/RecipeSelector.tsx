// molecules/RecipeSelector/RecipeSelector.tsx
'use client';

import Select from 'react-select';
import { Box, Text } from '@chakra-ui/react';

interface RecipeSelectorProps {
  recipes: { id: string; name: string }[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  placeholder?: string;
  label?: string;
}

export const RecipeSelector = ({
                                 recipes,
                                 selectedIds,
                                 onChange,
                                 placeholder = 'Выберите рецепты...',
                                 label = 'Рецепты',
                               }: RecipeSelectorProps) => {
  const options = recipes.map((recipe) => ({
    value: recipe.id,
    label: recipe.name,
  }));

  const selectedOptions = options.filter((opt) => selectedIds.includes(opt.value));

  return (
    <Box>
      <Text fontSize="sm" fontWeight="500" mb={1}>
        {label}
      </Text>
      <Select
        isMulti
        options={options}
        value={selectedOptions}
        onChange={(selected) => onChange(selected.map((s) => s.value))}
        placeholder={placeholder}
        className="w-64"
        classNamePrefix="react-select"
        closeMenuOnSelect={false}
      />
    </Box>
  );
};
