<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project Context & Spec-Driven Workflow
- **Source of Truth:** Перед проектированием новых фич, рефакторингом или созданием спецификаций обязательно прочитай `openspec/config.yaml` и актуальные спеки в `openspec/specs/`.
- **Framework:** Next.js (App Router), React, TypeScript (strict mode)
- **State Management:** Zustand
- **Testing:** Vitest
- **Environment:** Windows (PowerShell/cmd)


## Commands
- `npm run dev` — запуск локального сервера
- `npm run test` — запуск юнит-тестов Vitest (используй флаг `--run`, чтобы тесты не висели в watch-режиме!)
- `npm run lint` — проверка ESLint
- `npm run typecheck` — проверка типов TypeScript

## Coding Rules & Constraints
- **TypeScript:** Запрещено использовать `any`. Для неизвестных данных используй `unknown` и тайпгарды.
- **Next.js:** По умолчанию используй Server Components. Добавляй `'use client'` только там, где нужны хуки, браузерные API или стор Zustand.
- **Zustand:** Разделяй стор и бизнес-логику. Чистые расчётные функции выноси в отдельные утилиты, чтобы их можно было тестировать в Vitest без мока React/Zustand.
- **Testing:** Любая новая расчётная логика или изменение существующей должны сопровождаться юнит-тестами на Vitest (см. раздел TDD ниже).

## Test-Driven Development (TDD)
- **Порядок RED-GREEN-REFACTOR:** сначала тест → убедись, что он падает → минимальный код до зелёного → рефакторинг. Код, написанный до теста, не считается готовым.
- **Новая логика:** сценарии из дельты OpenSpec-спеки превращаются в тесты с конкретными числами **до** имплементации.
- **Багфикс:** сначала падающий тест, воспроизводящий баг, только потом фикс. Запрещено «поправил — должно работать».
- **Definition of Done задачи в `tasks.md`:** тесты зелёные (`npm run test -- --run`) и `npx tsc --noEmit` чистый; без доказательств задача не закрывается (дополнение к п. 3 «Workflow Discipline»).

## Workflow Discipline
1. Перед написанием кода изучи релевантные файлы в проекте и документацию Next.js в `node_modules/next/dist/docs/`.
2. При создании новых фич или рефакторинге план изменений формулируется как OpenSpec-чендж (см. раздел «Методология»), согласовывается до правок; не меняй файлы хаотично.
3. После любых правок кода обязательно прогоняй `npx tsc --noEmit` и `npm run test -- --run`.

## Методология: OpenSpec × Superpowers
- **Планирование и контракт — только OpenSpec.** Любая фича, рефакторинг или багфикс идут циклом: `openspec explore` (при неясных требованиях) → `openspec propose` (proposal + дельта спек + design + tasks, ревью до кода) → `openspec apply` → `openspec verify` → `openspec archive`.
- **Read-before-implement.** Перед `openspec apply` или любой имплементацией ченджа прочитай его `proposal.md`, `design.md`, `tasks.md` и `specs/**/spec.md`. Сценарии спеки — источник тестов (см. раздел TDD), `tasks.md` — источник порядка работ. Без чтения этих файлов задача не начинается.
- **Закрытие цикла.** Чендж закрывается только с синхронизированными спеками: `openspec archive` сам вливает дельту в `openspec/specs/` — не правь основные спеки руками после архивации. Проверка: `openspec list --specs` отражает актуальное состояние, чендж лежит в `changes/archive/`.
- **Скиллы superpowers `brainstorming`, `writing-plans`, `executing-plans` НЕ использовать** как замену OpenSpec-артефактов — они дублируют explore/propose/apply; их вывод не создаёт ченджей.
- **Дисциплина исполнения — superpowers.** При имплементации опираться на скиллы: `test-driven-development`, `systematic-debugging` (загружать до предложений фикса), `verification-before-completion` («готово» заявляется только с выводом проверок), `requesting-code-review` / `receiving-code-review`.
- **Субагенты.** Схема Lead (план, ревью) → Executor (одна задача по TDD) → Reviewer (дифф против спеки) включается только после закрытия чек-листа готовности: зелёные typecheck/lint/test, CI в репозитории, задачи ≤ 2 часов, тестовый набор, которому можно верить. Ворота фиксируются артефактами: в `openspec/changes/<имя>/verification.md` прикладываются вывод `npm run typecheck`, `npm run lint`, `npm run test -- --run` и ссылка на зелёный CI (до появления CI — приложенный локальный вывод). Без этих артефактов субагенты не запускаются.
- В начале работы над любой задачей загружай входной скилл `using-superpowers` (бутстрап через AGENTS.md, реинжектится в каждую сессию). Примечание: декларативных хуков в стиле Claude Code в DSH нет, но события `tools/post-execute` / `system-prompt/assemble` доступны плагинам — детерминированные предохранители строить только при первом зафиксированном сбое дисциплины.
