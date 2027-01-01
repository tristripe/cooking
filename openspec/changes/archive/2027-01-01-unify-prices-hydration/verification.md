# Verification — unify-prices-hydration

Дата: 2027-01-01. Окружение: Windows, локальный запуск в сессии DSH.

## 4.1 Автоматические проверки (все зелёные)

### npm run typecheck (tsc --noEmit)

```
> cooking@0.1.0 typecheck
> tsc --noEmit --incremental false
TYPECHECK_EXIT=0
```

Примечание: `--incremental false` — из-за sandbox-ограничения сессии на запись дочерними
процессами (`tsconfig.tsbuildinfo`, EPERM). Проверка типов эквивалентна `npm run typecheck`;
локально достаточно `npm run typecheck`.

### npm run lint

```
> cooking@0.1.0 lint
> eslint
LINT_EXIT=0
```

### npm run test -- --run

```
 ✓ packages/api/__tests__/albion.test.ts (7 tests) 13ms
 ✓ packages/utils/__tests__/calculateMargin.test.ts (5 tests) 4ms
 ✓ packages/store/__tests__/priceStore.test.ts (5 tests) 6ms
 ✓ packages/utils/__tests__/getSauceCost.test.ts (5 tests) 5ms
 ✓ packages/utils/__tests__/calculateCost.test.ts (8 tests) 4ms
 ✓ packages/store/__tests__/filterStore.test.ts (2 tests) 4ms
 ✓ packages/api/__tests__/pricesQuery.test.ts (3 tests) 5ms
 ✓ packages/utils/__tests__/getQuantityPerFocus.test.ts (41 tests) 5ms
 ✓ packages/api/__tests__/fetchPricesForCity.test.ts (8 tests) 38ms
 ✓ packages/hooks/__tests__/useMarketPrices.test.tsx (5 tests) 343ms
 ✓ packages/components/molecules/ReturnRateInput/__tests__/ReturnRateInput.test.tsx (9 tests) 200ms

 Test Files  11 passed (11)
      Tests  98 passed (98)
TEST_EXIT=0
```

Базовая линия до ченджа: 84 теста / 8 файлов — все зелёные (зафиксировано перед началом работ).
Новые тесты: `fetchPricesForCity` (8), `pricesQuery` (3), `filterStore` (2), переписанные
`useMarketPrices` (5). Существующие 84 не сломаны.

### Дополнительные проверки

- grep по `{app,packages,types,theme}/**/*.ts(x)`: `fetchAllPrices`, `getInitialPrices`,
  ключ `'prices'` — совпадений нет.
- TDD-дисциплина: RED-прогоны зафиксированы — `fetchPricesForCity` (module not found),
  `pricesQuery` (module not found), `DEFAULT_CITY` (not exported), характеризационный тест бага
  «initialData сеет цены fs под ключ bridge» (AssertionError: expected FS_PRICES to not deeply
  equal FS_PRICES — баг воспроизведён до удаления параметра).

## 4.2 Ручной smoke (сценарии 1–2 config.yaml)

Прогон в Playwright-браузере против работающего dev-сервера проекта (`http://localhost:3000`,
Turbopack подхватил свежий код). Дата: 2027-01-01 17:13–17:14 MSK.

### Сценарий 1 — таблица видна сразу после SSR: ✓

- Страница `/` отрисована без спиннера: таблица с рыночными ценами (себестоимость Beef Stew 3943,
  «Авалонская энергия» 6769, индикатор «Данные с Albion API: только что»).
- Ключевое доказательство hydration-канала: **0 клиентских запросов** к `albion-online-data.com`
  при первом рендере (проверено по Network). Ранее клиент рефетчил цены через staleTime/initialData —
  теперь данные первого экрана приходят только через гидратированный кэш `['marketPrices', 'fs']`.

### Сценарий 2 — смена города: дозапрос без чужих цен: ✓

- Выбор «Bridgewatch» в селекторе → кнопка «Обновление...», новые клиентские запросы к AODP
  (батч из 5 параллельных — размер батча из спеки подтверждён).
- Во время дозагрузки себестоимость показывала 0 (состояние «данные ещё не готовы»), а **не**
  цены Fort Sterling — баг из proposal.md устранён (сценарий спеки «Смена города не показывает
  чужие данные»).
- После завершения: свежие цены Bridgewatch (Beef Stew 1731, энергия 6400 — отличаются от
  FS: 3943 / 6769), ключ `['marketPrices', 'fs']` в кэше не смешивался.

### Наблюдения вне скоупа ченджа

- Одна консольная ошибка `net::ERR_CONNECTION_RESET` на `T8_MEAT` — флап внешнего AODP API;
  правило порога/фоллбэка отработало штатно, данные загрузились. К ченджу не относится
  (связанная тема — «тихие нули» и порог, отдельный чендж).
