'use client';

import { Input, Flex, Text, IconButton } from '@chakra-ui/react';
import { usePriceStore } from '@albion-type/store';
import {useCityPrices} from "@albion-type/hooks";

export const SaucePriceInputs = () => {
  const { overrides, setOverride, clearOverride } = usePriceStore();

  // Получаем базовые (рыночные) цены, чтобы показывать их в placeholder
  const { data: marketPrices } = useCityPrices();

  // Хелпер для получения актуальной цены (ручная правка или рыночная)
  const getDisplayPrice = (id: string) => {
    return overrides[id] !== undefined
      ? overrides[id]
      : (marketPrices?.[id] || '');
  };

  const isOverridden = (id: string) => overrides[id] !== undefined;

  const renderInput = (id: string, label: string) => (
    <Flex direction="column" gap={1} position="relative">
      <Text fontSize="sm" fontWeight="500" color="gray.600">
        {label}
      </Text>
      <Flex align="center" gap={1}>
        <Input
          type="number"
          value={getDisplayPrice(id)}
          onChange={(e) => setOverride(id, +e.target.value)}
          placeholder={marketPrices?.[id]?.toString() || "0"} // Показываем рыночную цену как подсказку
          borderColor={isOverridden(id) ? 'blue.400' : 'gray.200'} // Подсветка ручной правки
        />
        {isOverridden(id) && (
          <IconButton
            aria-label="Сбросить цену"
            size="xs"
            onClick={() => clearOverride(id)}
            variant="ghost"
            title="Сбросить к рыночной цене"
          />
        )}
      </Flex>
    </Flex>
  );

  return (
    <Flex gap={4} align="flex-end">
      {renderInput('fish', 'Рыба')}
      {renderInput('seaweed', 'Водоросли')}
    </Flex>
  );
};
