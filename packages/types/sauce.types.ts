import {Ingredient} from "@albion-type/types/ingridient.types";


/** Уровень соуса: 0 = без соуса, 1 = базовый, 2 = продвинутый, 3 = мастерский */
export type SauceLevel = 0 | 1 | 2 | 3;

export interface Sauce {
  id: SauceLevel;
  name: string;
  ingredients: Ingredient[];
}
