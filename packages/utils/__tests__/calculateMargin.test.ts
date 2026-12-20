// packages/utils/__tests__/calculateMargin.test.ts
import { describe, it, expect } from 'vitest';
import { calculateMargin } from '../calculateMargin';

describe('calculateMargin', () => {
  it('считает маржу с налогом 6.5%', () => {
    expect(calculateMargin(1000, 500, 60)).toBe(7250);
  });
  it('обрабатывает нулевую себестоимость', () => {
    expect(calculateMargin(1000, 0, 1)).toBe(935000);
  });
  it('округляет результат', () => {
    expect(calculateMargin(777, 300, 45)).toBe(9478);
  });
  it('возвращает 0, если quantityPerFocus равно 0 (защита от деления на ноль)', () => {
    expect(calculateMargin(1000, 500, 0)).toBe(0);
  });

  it('возвращает 0, если quantityPerFocus отрицательное', () => {
    expect(calculateMargin(1000, 500, -10)).toBe(0);
  });
});
