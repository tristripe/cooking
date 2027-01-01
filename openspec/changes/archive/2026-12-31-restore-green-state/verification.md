# Verification

Дата: 2026-12-31

## RED (до правок)

- `npx tsc --noEmit`: 2 ошибки — `packages/api/index.ts(4,10)` TS2305 (нет `fetchAlbionPrices`), `theme/recipes/input.ts(8,5)` TS2561 (`MozAppearance` не существует, подсказка `appearance`).
- `npm run lint`: 1 ошибка — `ReturnRateInput.tsx:17` `react-hooks/set-state-in-effect`; предупреждения `'Button' is defined but never used`, `'useRef' is defined but never used` и др.
- Тесты `ReturnRateInput.test.tsx`: 7 из 9 падали против старого кода (debounce не записывал стор синхронно, отображение не следовало внешним изменениям стора).

## GREEN (после правок)

### `npx tsc --noEmit`

```
TSC:0   (без вывода ошибок)
```

### `npm run lint`

```
> cooking@0.1.0 lint
> eslint

LINT:0   (0 ошибок, 0 предупреждений)
```

### `npm run test -- --run`

```
 ✓ packages/utils/__tests__/calculateMargin.test.ts (5 tests)
 ✓ packages/utils/__tests__/calculateCost.test.ts (8 tests)
 ✓ packages/utils/__tests__/getSauceCost.test.ts (5 tests)
 ✓ packages/store/__tests__/priceStore.test.ts (5 tests)
 ✓ packages/api/__tests__/albion.test.ts (7 tests)
 ✓ packages/utils/__tests__/getQuantityPerFocus.test.ts (41 tests)
 ✓ packages/hooks/__tests__/useMarketPrices.test.tsx (4 tests)
 ✓ packages/components/molecules/ReturnRateInput/__tests__/ReturnRateInput.test.tsx (9 tests)

 Test Files  8 passed (8)
      Tests  84 passed (84)
TEST:0
```

CI в репозитории отсутствует; приложен локальный вывод (допускается правилами AGENTS.md до появления CI).
