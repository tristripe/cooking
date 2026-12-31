// apps/cooking/components/molecules/LevelSelector/LevelSelector.tsx
'use client';

import Select from 'react-select';
import {Box, Text} from "@chakra-ui/react";
import type { SauceLevel } from '@albion-type/types';

interface LevelSelectorProps {
  selectedLevels: SauceLevel[];
  onChange: (levels: SauceLevel[]) => void;
  label: string;
}

const LEVEL_OPTIONS: { value: SauceLevel; label: string }[] = [
  { value: 0, label: 'Без зачарования' },
  { value: 1, label: '.1' },
  { value: 2, label: '.2' },
  { value: 3, label: '.3' },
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
