// packages/utils/__tests__/returnRate.test.ts
// Правила преобразования процента возврата — чистые функции (без React/jsdom).
// Сценарии согласованы со спекой return-rate-input: контракт перенесён дословно
// из ReturnRateInput.tsx (коммит 15e5a6e), поведение не меняется.

import { describe, it, expect } from 'vitest';
import {
  parseReturnRatePercent,
  clampReturnRate,
  returnRateToDisplay,
} from '@albion-type/utils/returnRate';

describe('parseReturnRatePercent', () => {
  it('принимает запятую как десятичный разделитель: «52,3» → 52.3', () => {
    expect(parseReturnRatePercent('52,3')).toBe(52.3);
  });

  it('принимает точку: «52.3» → 52.3', () => {
    expect(parseReturnRatePercent('52.3')).toBe(52.3);
  });

  it('парсит целое: «52» → 52', () => {
    expect(parseReturnRatePercent('52')).toBe(52);
  });

  it('парсит «0» → 0', () => {
    expect(parseReturnRatePercent('0')).toBe(0);
  });

  it('парсит промежуточное «52.» → 52 (один знак после точки может отсутствовать)', () => {
    expect(parseReturnRatePercent('52.')).toBe(52);
  });

  it('возвращает null для пустой строки', () => {
    expect(parseReturnRatePercent('')).toBeNull();
  });

  it('возвращает null для мусора «abc»', () => {
    expect(parseReturnRatePercent('abc')).toBeNull();
  });

  it('возвращает null для двух точек «1.2.3»', () => {
    expect(parseReturnRatePercent('1.2.3')).toBeNull();
  });

  it('возвращает null для отрицательного «-5»', () => {
    expect(parseReturnRatePercent('-5')).toBeNull();
  });

  it('не клэмпит: «150» → 150 (клэмп — отдельная функция)', () => {
    expect(parseReturnRatePercent('150')).toBe(150);
  });
});

describe('clampReturnRate', () => {
  it('оставляет значения внутри диапазона', () => {
    expect(clampReturnRate(52.3)).toBe(52.3);
    expect(clampReturnRate(0)).toBe(0);
    expect(clampReturnRate(100)).toBe(100);
  });

  it('клэмпит сверху: 150 → 100', () => {
    expect(clampReturnRate(150)).toBe(100);
  });

  it('клэмпит снизу: -5 → 0', () => {
    expect(clampReturnRate(-5)).toBe(0);
  });
});

describe('returnRateToDisplay', () => {
  it('0 → «0.0»', () => {
    expect(returnRateToDisplay(0)).toBe('0.0');
  });

  it('0.523 → «52.3»', () => {
    expect(returnRateToDisplay(0.523)).toBe('52.3');
  });

  it('1 → «100.0»', () => {
    expect(returnRateToDisplay(1)).toBe('100.0');
  });

  it('0.52 → «52.0» (один знак после точки)', () => {
    expect(returnRateToDisplay(0.52)).toBe('52.0');
  });
});
