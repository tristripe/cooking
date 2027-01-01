# Tasks

## 1. Чистые функции (`packages/utils`)

- [x] 1.1 TDD (RED): `packages/utils/__tests__/returnRate.test.ts` — `parseReturnRatePercent` («52,3»→52.3, «52.3»→52.3, «»→null, «abc»→null, «1.2.3»→null, «-5»→null), `clampReturnRate` (0–100 границы), `returnRateToDisplay` (0→«0.0», 0.523→«52.3», 1→«100.0»). Проверка: тесты падают (модуля нет).
- [x] 1.2 (GREEN): реализация `packages/utils/returnRate.ts` — перенести контракт дословно из компонента (pattern `/^\d*\.?\d{0,1}$/`, `Math.min(100, Math.max(0, p))`, `(rate||0)*100).toFixed(1)`). Проверка: тесты 1.1 зелёные.

## 2. Компонент на функциях

- [x] 2.1 `ReturnRateInput.tsx` — тонкая обвязка: onChange → `parseReturnRatePercent` → null? игнор : `clampReturnRate`/100 → стор; «>100» → немедленно «100» и доля 1; onBlur → parse → null? (0, «0.0») : clamp/100 + `returnRateToDisplay`; draft при фокусе. Поведение дословно текущее. Проверка: `npm run typecheck` чистый.
- [x] 2.2 Сократить `ReturnRateInput.test.tsx` до UI-сценариев спеки (draft при фокусе, blur-нормализация «52,3»→«52.3», клэмп-отображение «150»→«100», пустое поле на blur → «0.0», синхронность стора). Правила парсинга/клэмпа ушли в 1.1. Проверка: `npm run test -- --run packages/components` зелёный.

## 3. Верификация ченджа

- [x] 3.1 Полный прогон: `npm run typecheck`, `npm run lint`, `npm run test -- --run` — зелёные; вывод в `verification.md` ченджа.

## Workflow follow-up

- После ревью диффа — `openspec archive` (skip_specs: дельт нет, главные спеки не меняются).
