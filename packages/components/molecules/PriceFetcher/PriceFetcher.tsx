'use client';

import { Button, Flex, Text } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import {useCityPrices} from "@albion-type/hooks";

export const PriceFetcher = () => {
  // 👈 Берем dataUpdatedAt из React Query (время последнего успешного запроса)
  const { refetch, isFetching, dataUpdatedAt } = useCityPrices();

  // ✅ Храним текущее время в состоянии
  const [now, setNow] = useState<number>(() => Date.now());

  // ✅ Обновляем время в useEffect (это не рендер)
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 60000); // Обновляем каждую минуту

    return () => clearInterval(interval);
  }, []);

  // ✅ Теперь вычисляем разницу без Date.now() в рендере
  const getTimeAgo = () => {
    // dataUpdatedAt = 0 означает, что данные еще не загружались
    if (!dataUpdatedAt) return 'Цены ещё не загружены';

    const diff = Math.floor((now - dataUpdatedAt) / 1000);

    if (diff < 0) return 'только что'; // На случай рассинхрона времени
    if (diff < 60) return 'только что';
    if (diff < 3600) return `${Math.floor(diff / 60)} мин назад`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ч назад`;
    return `${Math.floor(diff / 86400)} дн назад`;
  };

  const handleRefresh = async () => {
    await refetch();
  };

  return (
    <Flex align="center" gap={3}>
      <Button
        size="sm"
        onClick={handleRefresh}
        loading={isFetching}
        loadingText="Обновление..."
        colorScheme="blue"
        variant="outline"
      >
        📊 Обновить цены
      </Button>

      <Text fontSize="xs" color="gray.500" whiteSpace="nowrap">
        {dataUpdatedAt ? (
          <>
            Данные с Albion API: <strong>{getTimeAgo()}</strong>
          </>
        ) : (
          'Цены не загружены'
        )}
      </Text>
    </Flex>
  );
};
