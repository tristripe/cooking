// theme/input.ts
import { defineRecipe } from '@chakra-ui/react';


export const inputRecipe = defineRecipe({
  base: {
    width: '100px',
    MozAppearance: 'textfield',
    '&::-webkit-outer-spin-button': {
      display: 'none',
    },
    '&::-webkit-inner-spin-button': {
      display: 'none',
    },
  },
});
