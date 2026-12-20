// apps/cooking/components/molecules/LevelSelector/LevelSelector.tsx
'use client';

import Select from 'react-select';
import {Box, Text} from "@chakra-ui/react";
import {SauceLevelOrNone} from "@albion-type/types";

interface LevelSelectorProps {
  selectedLevels: SauceLevelOrNone[]; // 👈 Теперь тут числа и 'none'
  onChange: (levels: SauceLevelOrNone[]) => void;
  label: string;
}

const LEVEL_OPTIONS: { value: SauceLevelOrNone; label: string }[] = [
  { value: 'none', label: 'Без зачарования' },
  { value: 1, label: '.1' }, // 👈 Числа вместо строк
  { value: 2, label: '.2' }, // 👈 Числа вместо строк
  { value: 3, label: '.3' }, // 👈 Числа вместо строк
];

export const LevelSelector = ({ selectedLevels, onChange, label }: LevelSelectorProps) => {
  const selected = LEVEL_OPTIONS.filter((opt) => selectedLevels.includes(opt.value));

  return (
    <Box>
      <Text fontSize="sm" fontWeight="500" mb={1}>
        {label}
      </Text>
      <Select
        isMulti
        options={LEVEL_OPTIONS}
        value={selected}
        onChange={(selected) => onChange(selected.map((s) => s.value))}
        placeholder="Уровень зачарования..."
        className="w-48"
        classNamePrefix="react-select"
        closeMenuOnSelect={false}
      />
    </Box>
  );
};
