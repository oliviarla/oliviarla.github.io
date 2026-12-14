import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['docs/.vitepress/**/*.test.ts', 'scripts/**/*.test.ts', 'tests/**/*.test.ts'],
    exclude: ['docs/.vitepress/cache/**', 'docs/.vitepress/dist/**', 'node_modules/**']
  }
})
