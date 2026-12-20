// packages/types/table.types.ts

import {Recipe} from "@albion-type/types/recipe.types";
import {City} from "@albion-type/types/shared.types";
import {SauceLevelOrNone} from "@albion-type/types/sauce.types";

export interface Margin {
  city: City;
  sellPrice: number;
  margin: number;
}

export interface RecipeWithMeta extends Recipe {
  level: SauceLevelOrNone;
  quantityPerFocus: number;
  cost: number;
  margins: Margin[];
}
