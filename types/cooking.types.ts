import { Recipe } from '@albion-type/types/recipe.types';

export interface CookingRecipe extends Recipe {
  focusCost: number;
  quantityPerFocus: number;
}

export interface UserProfile {
  cookingMastery: number;
  foodSpecialization: Record<string, number>;
}
