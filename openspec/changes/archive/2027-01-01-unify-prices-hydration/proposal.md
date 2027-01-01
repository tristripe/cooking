# Proposal

## Why

SSR-цены сейчас доставляются на клиент двумя параллельными каналами, которые не согласованы между собой:

1. `app/page.tsx` кладёт данные в QueryClient под ключом `['prices']` и гидрирует их через `HydrationBoundary` — но ни один `useQuery` в проекте этот ключ не читает (клиентский хук использует `['marketPrices', city]`), поэтому гидратированный кэш — мёртвый груз в HTML.
2. Реальная передача идёт через prop `initialPrices` вниз по цепочке `page → RecipeTable → useRecipeCalculations → useCityPrices → useMarketPrices`, где он становится `initialData`. `initialData` сеет кэш для *любого* текущего ключа хука, поэтому при смене города закупки новый ключ (например, `['marketPrices', 'mart']`) засеивается ценами Fort Sterling и показывает их как «свежие» данные Martlock до завершения refetch — тихая порча данных в UI.
3. Сервер и клиент дублируют одну и ту же логику выборки цен с расходящимся поведением (сервер: последовательно, пауза 200 мс, без порога ошибок; клиент: батчи по 5, порог «упало ≥ половины»). Сервер жёстко берёт `'Fort Sterling'`, а клиентский дефолт `'fs'` живёт в другом файле — связка неявная.

## What Changes

- **BREAKING** (внутренний API пакетов `@albion-type/hooks`, `@albion-type/api`, проп компонента): вводится фабрика опций запроса `pricesQuery(city)` с едиными `queryKey: ['marketPrices', city]` и `queryFn` — один источник правды и для серверного prefetch, и для клиентского `useQuery`.
- Вводится единая изоморфная функция выборки `fetchPricesForCity(city)` (батчи, fallback, порог ошибок) — дублирование сервер/клиент устраняется; серверная последовательная версия с паузой 200 мс удаляется.
- SSR-поток переводится на канонический hydration-паттерн React Query: сервер делает `prefetchQuery(pricesQuery(DEFAULT_CITY))` → `dehydrate` → `HydrationBoundary`; проп `initialPrices` и хак с `useState(initialPrices)` удаляются.
- Вводится `DEFAULT_CITY` как единственная точка правды для города по умолчанию (используется и в дефолте `filterStore`, и в SSR prefetch).
- Удаляются мёртвые артефакты старого канала: ключ `['prices']`, алиас `getInitialPrices`, `fetchAllPrices`, отладочные `console.log` в `page.tsx` и `useMarketPrices.ts`.
- `useMarketPrices(city)` становится универсальным в строгом смысле: источник данных — кэш React Query (наполненный hydration, refetch или тестом через `setQueryData`), параметр «чем себя засеять» исчезает.

## Capabilities

### New Capabilities
- `market-prices`: загрузка цен ингредиентов по городу из Albion Online Data Project — единая выборка (батчи, fallback Bridgewatch, порог ошибок), ключи React Query, SSR-гидрация цен первого экрана, город по умолчанию. Owner правил: какой город предзагружается на сервере, откуда клиент берёт данные при первом рендере и при смене города.

### Modified Capabilities
- (пусто — `focus-quantity` и `return-rate-input` не затрагиваются: расчёты и поведение поля «Возврат, %» не меняются)

## Impact

- **Код**: `app/page.tsx` (новый поток SSR); `packages/api` — новый модуль фабрики опций + единая выборка, удаление `server/getInitialPrices.ts`, `server/fetchAllPrices.ts`; `packages/hooks/useMarketPrices.ts`, `packages/hooks/useCityPrices.ts` (сигнатуры без `initialPrices`); `packages/components/organisms/RecipeTable` (`RecipeTable.tsx`, `useRecipeCalculations.ts` — без пропа); `packages/store/filterStore.ts` (дефолт через `DEFAULT_CITY`); `packages/api/index.ts` (реэкспорты).
- **Тесты**: существующие тесты `useMarketPrices` переписываются на сеяние кэша через `queryClient.setQueryData(pricesQuery(city).queryKey, ...)` вместо пропа; добавляются тесты фабрики ключей и единой выборки (город, fallback, порог).
- **Пользовательское поведение**: сценарий 1 config.yaml («таблица видна сразу») сохраняется — данные первого экрана приезжают через гидратированный кэш; сценарий 2 (смена города) исправляется: чужих цен в кэше больше не появляется.
- **Не входит в скоуп**: N+1 запросы к AODP и серверный кэширование ответов (отдельный чендж), правило fallback/порога ошибок (фиксируется как есть, изменения требуют отдельного решения владельца).
