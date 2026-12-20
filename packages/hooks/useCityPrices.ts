import {useFilterStore} from "@albion-type/store/filterStore";
import {useMarketPrices} from "@albion-type/hooks/useMarketPrices";

/**
 * Хук-обертка для получения цен с привязкой к глобальному фильтру города.
 * Автоматически достает выбранный город из useFilterStore
 * и обновляет данные при его смене.
 */

export const useCityPrices = (initialPrices?: Record<string, number>) => {
  const city = useFilterStore((state) => state.selectedCity);


  return useMarketPrices(city, initialPrices);
};
