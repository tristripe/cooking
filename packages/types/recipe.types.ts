import { Ingredient } from '../types/ingridient.types';

export interface Recipe {
  id: string;
  name: string;
  tier: number;
  portions: number;
  ingredients: {
    id: Ingredient['id'];
    quantity: number;
    isRefundable?: boolean;
  }[];
}
