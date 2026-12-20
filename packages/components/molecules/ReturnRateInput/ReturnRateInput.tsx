'use client';

import { Input, Flex, Text } from '@chakra-ui/react';
import { useFilterStore } from '@albion-type/store/filterStore';
import { useState, useEffect, useCallback, useRef } from 'react';

export const ReturnRateInput = () => {
  const { returnRate, setReturnRate } = useFilterStore();

  const initialDisplay = ((returnRate || 0) * 100).toFixed(1);
  const [displayValue, setDisplayValue] = useState(initialDisplay);
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  // Синхронизация при внешнем изменении стора
  useEffect(() => {
    const newDisplay = ((returnRate || 0) * 100).toFixed(1);
    setDisplayValue(newDisplay);
  }, [returnRate]);

  const updateStore = useCallback((value: string) => {
    const normalized = value.replace(',', '.');
    const percent = parseFloat(normalized);

    if (isNaN(percent)) {
      setReturnRate(0);
      return;
    }

    const clamped = Math.min(100, Math.max(0, percent));
    setReturnRate(clamped / 100);
  }, [setReturnRate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    raw = raw.replace(',', '.');

    // Разрешаем только цифры, точку и один знак после запятой
    if (raw === '' || /^\d*\.?\d{0,1}$/.test(raw)) {
      const num = parseFloat(raw);
      if (num > 100) {
        setDisplayValue('100');
        // 👇 Немедленно обновляем стор с максимальным значением
        updateStore('100');
        return;
      }

      setDisplayValue(raw);

      // 👇 Дебаунс 300ms перед обновлением стора
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        if (raw !== '' && !isNaN(parseFloat(raw))) {
          updateStore(raw);
        }
      }, 300);
    }
  };

  const handleBlur = () => {
    // Очищаем таймер при потере фокуса
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    const normalized = displayValue.replace(',', '.');
    const percent = parseFloat(normalized);

    if (isNaN(percent)) {
      setDisplayValue('0');
      setReturnRate(0);
      return;
    }

    const clamped = Math.min(100, Math.max(0, percent));
    const fixed = clamped.toFixed(1);
    setDisplayValue(fixed);
    setReturnRate(clamped / 100);
  };

  return (
    <Flex direction="column" gap={1}>
      <Text fontSize="sm" fontWeight="500" color="gray.600">
        Возврат, %
      </Text>
      <Input
        type="text"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="52.0"
        width="100px"
        size="sm"
      />
    </Flex>
  );
};
