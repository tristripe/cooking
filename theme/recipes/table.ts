import { defineRecipe } from '@chakra-ui/react';

export const tableRecipe = defineRecipe({
  base: {
    borderCollapse: 'collapse',
    width: '100%',
  },
  variants: {
    variant: {
      simple: {
        thead: {
          borderBottom: '2px solid',
          borderColor: 'gray.200',
        },
        th: {
          textAlign: 'left',
          padding: '8px 12px',
          fontWeight: '600',
          fontSize: '14px',
          color: 'gray.600',
        },
        td: {
          padding: '8px 12px',
          borderBottom: '1px solid',
          borderColor: 'gray.100',
          fontSize: '14px',
        },
      },
    },
  },
});
