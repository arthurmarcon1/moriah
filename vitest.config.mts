import { defineConfig } from 'vitest/config';
import path from 'node:path';
export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src'), 'server-only': path.resolve(import.meta.dirname, 'testes/vazio.ts') } },
  test: { include: ['testes/**/*.test.ts'], testTimeout: 20000 },
});
