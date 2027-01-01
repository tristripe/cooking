# Tasks

## 1. Фабрика опций и единая выборка (`packages/api`)

- [x] 1.1 TDD (RED): тесты `fetchPricesForCity` в `packages/api/__tests__/fetchPricesForCity.test.ts` по спеке `market-prices` — цена из выбранного города, fallback Bridgewatch при отсутствии, цена 0 при полном отсутствии/ошибке ингредиента, ошибка целиком при падении ≥ половины, батчи по 5 (`vi.spyOn` на `fetchAlbionHistory`). Проверка: `npm run test -- --run` падает на новых тестах.
- [x] 1.2 (GREEN): имплементация изоморфной `fetchPricesForCity(city: City)` в `packages/api/` (не в `server/`) — перенос клиентской логики из `queryFn` в `useMarketPrices.ts`. Проверка: тесты 1.1 зелёные.
- [x] 1.3 TDD: фабрика `pricesQuery(city)` в `packages/api/pricesQuery.ts` — тест, что `queryKey` равен `['marketPrices', city]`, `queryFn` === `fetchPricesForCity(city)`, `staleTime` 60 000, `refetchOnWindowFocus: false`, `retry: 0`. Проверка: тест фабрики зелёный.
- [x] 1.4 Экспорт `pricesQuery` и `fetchPricesForCity` из `packages/api/index.ts`. Проверка: `npm run typecheck` чистый, импорт из алиаса `@albion-type/api` компилируется.

## 2. Миграция хуков, стора и компонентов

- [x] 2.1 TDD (RED): переписать `packages/hooks/__tests__/useMarketPrices.test.tsx` — сеяние кэша через `queryClient.setQueryData(pricesQuery(city).queryKey, ...)`, проверки значений цен (не только `isSuccess`/`isDefined`), сценарий «смена города — отдельный ключ, без чужих данных». Проверка: тесты падают против текущего хука.
- [x] 2.2 (GREEN): `useMarketPrices(city)` без параметра `initialPrices` (удалить хак `useState`, `console.log`), `useCityPrices()` без параметра. Проверка: тесты 2.1 зелёные.
- [x] 2.3 `DEFAULT_CITY` в `packages/data/cities.ts`; `filterStore.ts` использует его как дефолт `selectedCity`. TDD: тест дефолта фильтра — `useFilterStore.getState().selectedCity === DEFAULT_CITY` (сценарий «Дефолт фильтра и предзагрузка согласованы»). Проверка: тест зелёный.
- [x] 2.4 `RecipeTable.tsx` и `useRecipeCalculations.ts` без пропа/параметра `initialPrices`. Проверка: `npm run typecheck` чистый (компилятор поймает оставшиеся передачи пропа).

## 3. SSR-страница и удаление старого пути

- [x] 3.1 `app/page.tsx`: per-request `QueryClient` → `await queryClient.prefetchQuery(pricesQuery(DEFAULT_CITY))` → `HydrationBoundary`; удалить ключ `['prices']`, импорт `getInitialPrices`, `console.log`, проп `initialPrices`. Проверка: `npm run typecheck` чистый; в `page.tsx` нет ссылок на `['prices']` и `getInitialPrices` (grep).
- [x] 3.2 Удалить `packages/api/server/fetchAllPrices.ts`, `packages/api/server/getInitialPrices.ts` и их реэкспорты из `packages/api/index.ts`. Проверка: grep по проекту не находит `fetchAllPrices`/`getInitialPrices` вне истории; `npm run typecheck` чистый.

## 4. Верификация ченджа

- [x] 4.1 Полный прогон: `npm run typecheck`, `npm run lint`, `npm run test -- --run` — все зелёные; вывод приложить в `openspec/changes/unify-prices-hydration/verification.md`.
- [x] 4.2 Ручной smoke `npm run dev`: сценарий 1 — таблица видна сразу после открытия `/`; сценарий 2 — смена города закупки вызывает дозапрос и не показывает цены прежнего города; результат записать в `verification.md`.

## Workflow follow-up

- После ревью диффа и зелёной верификации — `openspec archive` (вливает дельту `market-prices` в `openspec/specs/`).
- Обновить устаревший раздел «Известные несоответствия» в `openspec/config.yaml` — отдельной правкой, не в этом чендже.
