import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'out/', '**/*.test.ts', '**/*.test.tsx'],
    },
  },
  // Node environment for main process tests
  environments: {
    'src/main': 'node',
    'src/renderer': 'jsdom',
  },
})
