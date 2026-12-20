// packages/components/molecules/EnergyPriceInput/EnergyPriceInput.tsx

import { Box, Input, Text, Flex, IconButton } from '@chakra-ui/react';
import { usePriceStore } from '@albion-type/store/priceStore';
import {useCityPrices} from "@albion-type/hooks";

export const EnergyPriceInput = () => {
  const { overrides, setOverride, clearOverride } = usePriceStore();
  const { data: marketPrices } = useCityPrices();


  const id = 'avalonian_energy';
  const isOverridden = overrides[id] !== undefined;

  // Если есть ручная правка — показываем её. Иначе — рыночную (или пустоту)
  const value = isOverridden ? overrides[id] : (marketPrices?.[id] ?? '');

  return (
    <Box width="150px">
      <Text fontSize="sm" fontWeight="500" mb={1}>
        Авалонская энергия
      </Text>
      <Flex align="center" gap={1}>
        <Input
          type="number"
          value={value}
          onChange={(e) => setOverride(id, Number(e.target.value))}
          size="sm"
          borderColor={isOverridden ? 'blue.400' : undefined}
          placeholder={marketPrices?.[id]?.toString() || "0"}
        />
        {isOverridden && (
          <IconButton
            aria-label="Сбросить"
            size="xs"
            variant="ghost"
            onClick={() => clearOverride(id)}
          />
        )}
      </Flex>
    </Box>
  );
};
