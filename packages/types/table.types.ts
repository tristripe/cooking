// packages/types/table.types.ts

import {Recipe} from "@albion-type/types/recipe.types";
import type { City } from '@albion-type/data/cities';
import type { SauceLevel } from '@albion-type/types';

export interface Margin {
  city: City;
  sellPrice: number;
  margin: number;
}

export interface RecipeWithMeta extends Recipe {
  level: SauceLevel;
  quantityPerFocus: number;
  cost: number;
  margins: Margin[];
}
