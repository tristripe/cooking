# Proposal: restore-green-state

## Why

Проект не проходит проверки качества: `tsc` падает на битом экспорте и несуществующем CSS-свойстве, ESLint выдаёт ошибку `react-hooks` и 4 предупреждения о неиспользуемых переменных. Зелёный CI/typecheck/lint/test — обязательный ворот для запуска субагентных схем (см. AGENTS.md), поэтому чендж возвращает «зелёное состояние» минимальными точечными правками.

## What Changes

- `packages/api/index.ts`: убран реэкспорт несуществующего `fetchAlbionPrices`; вместо него экспортируется фактический клиент `fetchAlbionHistory` + тип `AlbionHistoryResponse`. Потребитель `getInitialPrices` не затронут.
- `theme/recipes/input.ts`: `MozAppearance: 'textfield'` → `appearance: 'textfield'` (тот же CSS-результат, корректное свойство Chakra v3).
- `ReturnRateInput`: удалён `useEffect`-синхронизация (источник lint-ошибки setState-in-effect) и ручной 300 мс debounce на `setTimeout`/`useRef`. Стор обновляется сразу на каждый валидный ввод; финальная нормализация `.toFixed(1)` — на blur. Обновлены тесты компонента (запятая, clamp 0–100, blur, пустое поле).
- Устранены 4 неиспользуемые переменные: `Button` в `Toolbar`, `useRef` в `useMarketPrices`, `costPerPortion` в `calculateCost`, `_` в `priceStore.clearOverride`.
- Зарегистрированы алиасы `@albion-type/components` и `@albion-type/hooks` в `vitest.config.ts` / `tsconfig.json` (необходимы для компонентных тестов; известное несоответствие из config.yaml).

## Capabilities

### New Capabilities
- `return-rate-input`: поведение поля «Возврат, %» — парсинг запятой/точки, clamp 0–100, синхронное обновление стора при валидном вводе, нормализация отображения на blur, пустое поле → 0.

### Modified Capabilities
- (нет — ни одна спека не меняется; `focus-quantity` не затронут)

## Impact

- `packages/api/index.ts`, `packages/components/molecules/ReturnRateInput/ReturnRateInput.tsx` (+ новый тест), `theme/recipes/input.ts`, `packages/components/molecules/Toolbar/Toolbar.tsx`, `packages/hooks/useMarketPrices.ts`, `packages/utils/calculateCost.ts`, `packages/store/priceStore.ts`, `vitest.config.ts`, `tsconfig.json`.
- Единственное видимое изменение поведения: убрана задержка 300 мс перед обновлением стора — расчёты в таблице обновляются сразу при вводе. Формулы расчётов не меняются.
