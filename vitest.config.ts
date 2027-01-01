import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import * as path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@albion-type/data': path.resolve(__dirname, './packages/data'),
      '@albion-type/utils': path.resolve(__dirname, './packages/utils'),
      '@albion-type/types': path.resolve(__dirname, './packages/types'),
      '@albion-type/store': path.resolve(__dirname, './packages/store'),
      '@albion-type/api': path.resolve(__dirname, './packages/api'),
      '@albion-type/components': path.resolve(__dirname, './packages/components'),
      '@albion-type/hooks': path.resolve(__dirname, './packages/hooks'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.ts',
  },
});
