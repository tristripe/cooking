# Tasks: unify-sauce-levels

Порядок: типы → утилиты → стор/компоненты → проверка целостности. Каждый пункт валидируется
указанной командой/наблюдением. Тесты пишутся ДО правки кода (RED → GREEN), числа берутся из
`specs/focus-quantity/spec.md`.

## 1. Типы

- [x] 1.1 Удалить легаси `packages/types/shared.types.ts`; в `table.types.ts` заменить импорт `City` на `@albion-type/data/cities`. Проверка: `npx tsc --noEmit` падает только на `'none'`-литералах в потребителях (ожидаемый RED), новых ошибок типов нет.
- [x] 1.2 В `packages/types/sauce.types.ts`: `SauceLevel = 0|1|2|3`, удалить `SauceLevelOrNone`; в `packages/types/index.ts` убрать экспорт `SauceLevelOrNone` и `shared.types`. Проверка: `npx tsc --noEmit` перечисляет все call-site с `'none'`/`SauceLevelOrNone` — полный список точек правки.

## 2. Утилиты (TDD: тесты до кода)

- [x] 2.1 Переписать `getQuantityPerFocus.test.ts` под шкалу 0|1|2|3 и сценарии спеки (120/60/40/20; 72/36/24/12; 0 для неизвестного; целочисленность; NaN-кейсы для значений вне 0–3). Проверка: `npm run test -- --run` — новые тесты RED (старый код принимает `'none'`, а не 0).
- [x] 2.2 `getQuantityPerFocus.ts`: параметр `SauceLevel`, константа `LEVEL_MULTIPLIERS = { 0: 2, 1: 1, 2: 2/3, 3: 1/3 }`, `base * LEVEL_MULTIPLIERS[level]`, MOCK-маркер снят. Проверка: тесты 2.1 GREEN.
- [x] 2.3 `getSauceCost.ts` и `calculateCost.ts`: `level === 0` вместо `'none'`; их тесты переводятся на 0 (числа ожиданий без изменений). Проверка: `npm run test -- --run` — GREEN по всем utils (70/70, включая useMarketPrices и albion).

## 3. Стор и компоненты

- [x] 3.1 `filterStore.ts`: тип `selectedLevels: SauceLevel[]`, дефолт `[0]`. Проверка: `npx tsc --noEmit` по стору чист.
- [x] 3.2 `LevelSelector.tsx`: опции `{ value: 0..3 }` с прежними подписями («Без зачарования», `.1`, `.2`, `.3`). Проверка: вручную в браузере — селектор показывает те же подписи, фильтры работают.
- [x] 3.3 `useRecipeCalculations.ts`: `ALL_LEVELS = [0, 1, 2, 3]`, сортировка по возрастанию значения вместо `LEVEL_ORDER`. Проверка: в браузере при пустом фильтре уровней строки идут 0, 1, 2, 3.
- [x] 3.4 `RecipeRow.tsx`: `level === 0` вместо `'none'` (фон белый). Проверка: визуально в браузере — строки «Без зачарования» без фона.

## 4. Целостность

- [x] 4.1 В проекте не осталось строковых литералов `'none'` и типа `SauceLevelOrNone`. Проверка: grep `'none'` и `SauceLevelOrNone` по `packages/` — 0 вхождений; `npx tsc --noEmit` чист; `npm run lint` — 0 новых проблем; `npm run test -- --run` — весь набор GREEN.
- [x] 4.2 Создать `openspec/changes/unify-sauce-levels/verification.md` с выводом `npm run typecheck`, `npm run lint`, `npm run test -- --run` (артефакт ворот из AGENTS.md).

## Workflow follow-up

- Прогнать `openspec validate --change unify-sauce-levels` перед архивацией.
- После ревью владельца — `openspec archive unify-sauce-levels` (дельта вольётся в `openspec/specs/focus-quantity/spec.md`); проверить `openspec list --specs`.
