import { createSystem, defineConfig, defaultConfig } from '@chakra-ui/react';
import { colors } from './tokens/colors';
import { tableRecipe } from './recipes/table';
import {inputRecipe} from "./recipes/input";

const config = defineConfig({
  theme: {
    tokens: { colors },
    recipes: {
      table: tableRecipe,
      input: inputRecipe
    },
  },
  globalCss: {
    'html, body': {
      bg: 'white',
      color: 'gray.800',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    },
  },
});

export const system = createSystem(defaultConfig, config);
