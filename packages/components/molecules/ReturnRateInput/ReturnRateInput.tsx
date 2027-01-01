'use client';

import { Input, Flex, Text } from '@chakra-ui/react';
import { useFilterStore } from '@albion-type/store/filterStore';
import { useState } from 'react';

const ALLOWED_PATTERN = /^\d*\.?\d{0,1}$/;

const toDisplay = (rate: number | null | undefined) => ((rate || 0) * 100).toFixed(1);

const clampPercent = (percent: number) => Math.min(100, Math.max(0, percent));

export const ReturnRateInput = () => {
  const { returnRate, setReturnRate } = useFilterStore();

  // Локальный черновик — только пока поле редактируется.
  // Вне редактирования отображаем производное значение стора (без эффекта).
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? toDisplay(returnRate);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(',', '.');

    if (raw !== '' && !ALLOWED_PATTERN.test(raw)) {
      return;
    }

    setDraft(raw);

    // Превышение 100 клэмпим немедленно
    if (raw !== '' && parseFloat(raw) > 100) {
      setDraft('100');
      setReturnRate(1);
      return;
    }

    // Стор обновляется синхронно на каждый валидный ввод
    if (raw !== '') {
      const percent = parseFloat(raw);
      if (!isNaN(percent)) {
        setReturnRate(clampPercent(percent) / 100);
      }
    }
  };

  const handleBlur = () => {
    const percent = draft === null ? NaN : parseFloat(draft.replace(',', '.'));

    if (draft === '' || isNaN(percent)) {
      setReturnRate(0);
      setDraft(null);
      return;
    }

    setReturnRate(clampPercent(percent) / 100);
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
        onFocus={() => setDraft(toDisplay(returnRate))}
        onBlur={handleBlur}
        placeholder="52.0"
        width="100px"
        size="sm"
      />
    </Flex>
  );
};
