# Proposal

## Why

Правила преобразования процента возврата (нормализация запятой/точки, формат ввода, клэмп 0–100,
парсинг, «стор хранит долю», формат отображения) сейчас инлайном зашиты в
`packages/components/molecules/ReturnRateInput/ReturnRateInput.tsx` — в трёх местах одновременно
(`handleChange`, `handleBlur`, `toDisplay`-подобные вычисления). Это нарушает соглашение проекта
(AGENTS.md / openspec/config.yaml: «чистые расчёты — функциями в `packages/utils/` без React;
компоненты только вызывают их») и заставляет тестировать бизнес-правила через jsdom и
`fireEvent` вместо тестов на числа. Отдельно: debounce-версия компонента была заменена в чендже
`2026-12-31-restore-green-state`, и в новом коде perf-решение (таймер) смешано с UI-обвязкой —
правильное место для таких решений, если они когда-нибудь понадобятся, — оркестратор
(`useRecipeCalculations`), а не инпут (ADR-001: пересчёт 0.4 мс, отложенность не нужна).

## What Changes

- **Новый модуль `packages/utils/returnRate.ts`** — чистые функции:
  `parseReturnRatePercent(raw): number | null` («52,3» → 52.3, мусор → null),
  `clampReturnRate(p): number` (0–100), `returnRateToDisplay(rate): string` (0.523 → «52.3»).
- **`ReturnRateInput.tsx` переписан в тонкую обвязку**: onChange → parse + clamp → `setReturnRate(доля)`;
  draft при фокусе; blur → нормализованное отображение. Поведение для пользователя не меняется.
- **Тесты перераспределены**: правила ввода/клэмпа/отображения — тестами на числа в
  `packages/utils/__tests__/returnRate.test.ts`; UI-сценарии (draft при фокусе, blur, клэмп-отображение)
  остаются в `ReturnRateInput.test.tsx`, но через публичные функции.
- Поведение компонента и значение стора — без изменений (сценарии спеки `return-rate-input`
  выполняются как раньше).

## Capabilities

### New Capabilities
- (нет — поведение системы не меняется)

### Modified Capabilities
- (нет)

Примечание: чистый рефакторинг, дельта спек нулевая — в `.openspec.yaml` установлен `skip_specs: true`.
Спека `return-rate-input` продолжает описывать наблюдаемое поведение поля; реализация меняется,
контракт — нет.

## Impact

- **Код**: новый `packages/utils/returnRate.ts`; правка `packages/components/molecules/ReturnRateInput/ReturnRateInput.tsx`;
  правка `packages/components/molecules/ReturnRateInput/__tests__/ReturnRateInput.test.tsx`.
- **Тесты**: новые тесты `returnRate.test.ts` на числа (краевые: пустая строка, «150», «-5», две точки);
  сокращение UI-части компонентного теста.
- **Не входит в скоуп**: debounce / отложенность пересчёта (ADR-001 зафиксировал отказ), дефолт
  возврата 0.52 vs 0.48 в `calculateCost` (пункт аудита, отдельный чендж), спека `return-rate-input`
  (не меняется).
