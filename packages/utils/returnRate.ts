// packages/utils/returnRate.ts
//
// Правила преобразования процента возврата — чистые функции (без React).
// Контракт перенесён дословно из ReturnRateInput.tsx; спека return-rate-input
// описывает наблюдаемое поведение поля. Компонент только вызывает эти функции.

const ALLOWED_PATTERN = /^\d*\.?\d{0,1}$/;

/** «52,3» / «52.3» / «52» → 52.3; пустая строка и мусор (в т.ч. «-5», «1.2.3») → null. Без клэмпа. */
export const parseReturnRatePercent = (raw: string): number | null => {
  const normalized = raw.replace(',', '.');
  if (normalized === '' || !ALLOWED_PATTERN.test(normalized)) {
    return null;
  }
  const percent = parseFloat(normalized);
  return isNaN(percent) ? null : percent;
};

/** Диапазон 0–100. */
export const clampReturnRate = (percent: number): number =>
  Math.min(100, Math.max(0, percent));

/** Доля → процент с одним знаком после точки: 0.523 → «52.3». */
export const returnRateToDisplay = (rate: number): string =>
  ((rate || 0) * 100).toFixed(1);
