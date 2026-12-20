import {Ingredient} from "@albion-type/types/ingridient.types";


/** Уровень соуса: 1 = базовый, 2 = продвинутый, 3 = мастерский */
export type SauceLevel = 1 | 2 | 3;

/** Уровень соуса или его отсутствие */
export type SauceLevelOrNone = SauceLevel | 'none';

export interface Sauce {
  id: SauceLevel;
  name: string;
  ingredients: Ingredient[];
}
