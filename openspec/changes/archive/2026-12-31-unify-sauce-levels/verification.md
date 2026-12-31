# Verification: unify-sauce-levels

Дата: 2026-12-31. Артефакт ворот субагентов (AGENTS.md, «Методология», пункт «Субагенты»).

## npm run typecheck (npx tsc --noEmit)

```
packages/api/index.ts(4,10): error TS2305: Module '"./clients/albion"' has no exported member 'fetchAlbionPrices'.
theme/recipes/input.ts(8,5): error TS2561: Object literal may only specify known properties, but 'MozAppearance' does not exist in type 'SystemStyleObject'.
```

2 ошибки — **предсуществующие**, зафиксированы в `openspec/config.yaml` как известные
несоответствия, в скоуп ченджа не входят (закрываются фазой вычистки). Ошибок, вызванных
этим ченджем, нет.

## npm run lint

```
✖ 5 problems (1 error, 4 warnings)
```

Ошибка `react-hooks/set-state-in-effect` (ReturnRateInput) и 4 предупреждения о
неиспользуемых переменных — **предсуществующие** (идентичны прогону до ченджа). Новых
проблем 0.

## npm run test -- --run

```
Test Files  6 passed (6)
     Tests  70 passed (70)
EXIT: 0
```

Включая переписанный `getQuantityPerFocus.test.ts` (41 тест по сценариям спеки; RED 11
падений зафиксирован до имплементации, GREEN после).

## grep `'none'` / `SauceLevelOrNone` по packages/

0 вхождений.

## Браузерная проверка (Playwright, http://localhost:3000; сервер владельца)

- ✓ `LevelSelector` показывает прежние подписи («Без зачарования», `.1`, `.2`, `.3`),
  дефолт фильтра — `[0]` (задача 3.2).
- ✓ Порядок строк 0→3 при пустом фильтре уровней (задача 3.3): после удаления чипа
  «Без зачарования» строки каждого рецепта идут в порядке 0, 1, 2, 3 (фон: белый →
  green.50 → blue.50 → purple.50).
- ✓ Белый фон строк уровня 0 (задача 3.4): первая строка каждой группы —
  `rgb(255, 255, 255)`.
