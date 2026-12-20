// packages/components/molecules/CitySelector/CitySelector.tsx
'use client';

import Select from 'react-select';
import { Box, Text } from '@chakra-ui/react';
import { useFilterStore } from '@albion-type/store/filterStore';
import { CITIES, API_CITY_NAMES , type City } from '@albion-type/data/cities';

export const CitySelector = () => {
  const { selectedCity, setSelectedCity } = useFilterStore();

  // Генерируем опции на лету из единого источника
  const options = CITIES.map((city) => ({
    value: city,
    label: API_CITY_NAMES[city],
  }));

  const selectedOption = options.find(opt => opt.value === selectedCity);

  return (
    <Box width="200px">
      <Text fontSize="sm" fontWeight="500" mb={1}>
        Город закупки
      </Text>
      <Select
        options={options}
        value={selectedOption}
        onChange={(option) => option && setSelectedCity(option.value as City)}
        placeholder="Город..."
        classNamePrefix="react-select"
      />
    </Box>
  );
};
