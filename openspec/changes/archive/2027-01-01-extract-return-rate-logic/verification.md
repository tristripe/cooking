# Verification — extract-return-rate-logic

Дата: 2027-01-01. Чистый рефакторинг (skip_specs: true): поведение не меняется.

## 3.1 Автоматические проверки (все зелёные)

### npm run typecheck (tsc --noEmit)

```
> tsc --noEmit --incremental false
TYPECHECK_EXIT=0
```

`--incremental false` — из-за sandbox-ограничения сессии на запись `tsconfig.tsbuildinfo`
дочерними процессами (EPERM); проверка эквивалентна `npm run typecheck`.

### npm run lint

```
LINT_EXIT=0
```

### npm run test -- --run

```
 ✓ packages/utils/__tests__/returnRate.test.ts (17 tests) 8ms   ← новые (тесты на числа)
 ✓ packages/components/molecules/ReturnRateInput/__tests__/ReturnRateInput.test.tsx (9 tests) 186ms  ← без изменений
 Test Files  12 passed (12)
      Tests  115 passed (115)
TEST_EXIT=0
```

Базовая линия до ченджа: 98 тестов / 11 файлов. Новых: 17 (`returnRate.test.ts`).
Компонентный тест ReturnRateInput (9 сценариев спеки) **прошёл без единой правки** —
прямое доказательство сохранения поведения.

### TDD-дисциплина

- RED: `returnRate.test.ts` — Failed to resolve import `@albion-type/utils/returnRate`
  (модуль отсутствовал — ожидаемая причина).
- GREEN: реализация → 17/17; компонент 9/9 без правок тестов.

## Замечания

- Задача 2.2 («сократить тест компонента») выполнена как верификация: все 9 существующих
  сценариев оказались UI-наблюдаемыми (спека `return-rate-input`), правила парсинга теперь
  дополнительно покрыты тестами на числа в 1.1 — сокращать было нечего.
- Баррель `packages/utils/index.ts` пополнен экспортами `returnRate` (заодно в нём было
  замечено отсутствие `getSauceCost` — оставлено как есть, вне скоупа).
