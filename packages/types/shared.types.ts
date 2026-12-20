// packages/types/shared.types.ts

export type City = 'fs' | 'bridge' | 'mart' | 'brec';

export type SauceLevel = '.1' | '.2' | '.3' | 'none';

export const SAUCE_LEVEL_ORDER: SauceLevel[] = ['none', '.1', '.2', '.3'];

export const CITIES: City[] = ['fs', 'bridge', 'mart', 'brec'];
