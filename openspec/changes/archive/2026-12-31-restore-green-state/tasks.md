# Tasks

## 1. Багфиксы typecheck (RED = текущий упавший tsc)

- [x] 1.1 `packages/api/index.ts`: заменить битый экспорт `fetchAlbionPrices` на `fetchAlbionHistory` + тип `AlbionHistoryResponse`; проверить `npx tsc --noEmit` без ошибки TS2305
- [x] 1.2 `theme/recipes/input.ts`: `MozAppearance: 'textfield'` → `appearance: 'textfield'`; проверить `npx tsc --noEmit` без ошибки по recipe

## 2. Unused vars (RED = предупреждения lint)

- [x] 2.1 `Toolbar.tsx`: убрать `Button` из импорта; проверить `npm run lint` без предупреждения по файлу
- [x] 2.2 `useMarketPrices.ts`: убрать `useRef` из импорта; проверить `npm run lint`
- [x] 2.3 `calculateCost.ts`: удалить мёртвую строку `costPerPortion` (и ставший мёртвым `totalCost`); проверить `npm run lint` и что тесты `packages/utils` зелёные (`npm run test -- --run`)
- [x] 2.4 `priceStore.ts`: переписать `clearOverride` без неиспользуемого биндинга (`{ ...overrides }` + `delete`); добавить тест `priceStore` (set/clear/clearAll) в `__tests__` рядом, RED-шаг не требуется (поведение не меняется) — тест закрепляет; проверить `npm run test -- --run`

## 3. ReturnRateInput (TDD)

- [x] 3.1 Зарегистрировать алиасы `@albion-type/components` и `@albion-type/hooks` в `vitest.config.ts` (tsconfig уже покрывает через `@albion-type/*`); проверить `npx tsc --noEmit` и запуск тестов
- [x] 3.2 Написать тесты `packages/components/molecules/ReturnRateInput/__tests__/ReturnRateInput.test.tsx` по сценариям спеки (запятая → 0.523, точка → 0.523, «150» → clamp 1, «-5» отклоняется, blur пустого → 0/«0.0», blur «52,3» → 0.523, синхронный ввод без debounce, внешняя синхронизация) и убедиться, что RED: 7 из 9 падали против текущего кода
- [x] 3.3 Рефакторинг компонента: убрать `useEffect`+`setState` и debounce, ввести `draft` + флаг редактирования (`onFocus`/`onBlur`), стор обновлять синхронно на валидный ввод; GREEN всех тестов из 3.2

## 4. Верификация

- [x] 4.1 Прогнать `npx tsc --noEmit`, `npm run lint`, `npm run test -- --run` — приложить выводы в `verification.md`

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result (`openspec list --specs`).
