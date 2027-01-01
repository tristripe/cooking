// packages/components/molecules/ReturnRateInput/ReturnRateInput.tsx
// Тонкая обвязка UI: правила преобразования процента — в @albion-type/utils/returnRate.
// Спека: openspec/specs/return-rate-input/spec.md.

'use client';

import { Input, Flex, Text } from '@chakra-ui/react';
import { useFilterStore } from '@albion-type/store/filterStore';
import { useState } from 'react';
import {
  parseReturnRatePercent,
  clampReturnRate,
  returnRateToDisplay,
} from '@albion-type/utils/returnRate';

export const ReturnRateInput = () => {
  const { returnRate, setReturnRate } = useFilterStore();

  // Локальный черновик — только пока поле редактируется.
  // Вне редактирования отображаем производное значение стора (без эффекта).
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? returnRateToDisplay(returnRate);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Пустое поле разрешено: показываем пустоту, стор не трогаем (стор пишется на blur).
    if (raw === '') {
      setDraft('');
      return;
    }

    const percent = parseReturnRatePercent(raw);
    // Мусорный ввод («abc», «1.2.3», «-5») — поле и стор не меняются.
    if (percent === null) {
      return;
    }

    // Превышение 100 клэмпим немедленно.
    if (percent > 100) {
      setDraft('100');
      setReturnRate(1);
      return;
    }

    setDraft(raw.replace(',', '.'));
    setReturnRate(clampReturnRate(percent) / 100);
  };

  const handleBlur = () => {
    const percent = draft === null ? null : parseReturnRatePercent(draft);

    if (percent === null) {
      setReturnRate(0);
      setDraft(null);
      return;
    }

    setReturnRate(clampReturnRate(percent) / 100);
    setDraft(null);
  };

  return (
    <Flex direction="column" gap={1}>
      <Text fontSize="sm" fontWeight="500" color="gray.600">
        Возврат, %
      </Text>
      <Input
        type="text"
        value={value}
        onChange={handleChange}
        onFocus={() => setDraft(returnRateToDisplay(returnRate))}
        onBlur={handleBlur}
        placeholder="52.0"
        width="100px"
        size="sm"
      />
    </Flex>
  );
};
