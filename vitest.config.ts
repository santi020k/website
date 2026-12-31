import path from 'node:path'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [
    {
      name: 'vitest-astro-virtual-modules',
      resolveId(id) {
        if (id === 'astro:env/server') {
          return '\0astro:env/server'
        }

        if (id === 'astro:content') {
          return '\0astro:content'
        }

        if (id === 'astro:container') {
          return '\0astro:container'
        }

        if (id === 'astro:assets') {
          return '\0astro:assets'
        }

        return null
      },
      load(id) {
        if (id === '\0astro:env/server') {
          return 'export const WEBMENTION_API_KEY = "mock-key";'
        }

        if (id === '\0astro:content') {
          return 'export const getCollection = () => Promise.resolve([]);'
        }

        if (id === '\0astro:container') {
          return 'export const loadRenderers = () => Promise.resolve([]);'
        }

        if (id === '\0astro:assets') {
          return 'export const getImage = () => Promise.resolve({ src: "" });'
        }

        return null
      }
    }
  ],
  define: {
    'import.meta.env.SITE': JSON.stringify('https://santi020k.com')
  },
  test: {
    globals: true,
    environment: 'jsdom',
    pool: 'vmThreads',
    env: {
      ASTRO_TELEMETRY_DISABLED: '1'
    },
    setupFiles: ['./src/test-setup.ts'],
    // Generated review scripts can use Playwright and are not Vitest suites.
    exclude: ['**/node_modules/**', '**/tests/**', '**/dist/**', '**/.cache/**'],
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/utils/**', 'src/plugins/**', 'src/data/**', 'src/i18n/**', 'src/site.config.ts'],
      exclude: [
        'src/utils/__tests__/**',
        'src/plugins/__tests__/**',
        'src/data/__tests__/**',
        'src/i18n/__tests__/**',
        // Astro virtual-module imports (astro:content) cannot be parsed by the
        // v8 coverage provider. Exclude them to silence RollupError warnings.
        'src/utils/content.ts',
        'src/data/project.ts',
        'src/data/series.ts',
        'src/types.ts',
        'src/env.d.ts'
      ],
      // Baseline ~2026-04: stmts 95.2%, branch 86.3%, lines 96.8%, funcs 100% on included files
      thresholds: {
        statements: 93,
        branches: 84,
        functions: 95,
        lines: 95
      }
    }
  }
})
