import {getSauceCost} from "@albion-type/utils/getSauceCost";

describe('getSauceCost', () => {
  const prices = { fish: 50, seaweed: 30 };

  it('считает стоимость .1', () => expect(getSauceCost(1, prices)).toBe(15 * 50 + 1 * 30));
  it('считает стоимость .2', () => expect(getSauceCost(2, prices)).toBe(45 * 50 + 3 * 30));
  it('считает стоимость .3', () => expect(getSauceCost(3, prices)).toBe(135 * 50 + 9 * 30));
  it('возвращает 0 для уровня 0 (без соуса)', () => expect(getSauceCost(0, prices)).toBe(0));
  it('возвращает 0 при отсутствии цен', () => expect(getSauceCost(1, {})).toBe(0));
});
