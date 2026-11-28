import { definePolicy } from '@santi020k/pawl'

export default definePolicy({
  extends: '@santi020k/pawl-policy',
  rules: {
    // Biome cannot see Astro's virtual modules (astro:content, astro:assets) or the default export
    // of a .astro component. `astro check` and `tsc -p scripts` already resolve every import.
    'import/no-unresolved': 'off'
  },
  biomeOptions: {
    // Vitest and Playwright tests here call `test`, inside `describe` blocks too.
    'vitest/consistent-test-it': { function: 'test', withinDescribe: 'test' },
    // Astro's tsconfig turns on verbatimModuleSyntax, so `import { type Root } from 'hast'` keeps a
    // runtime import of a types-only package. Keep `import type` when every specifier is a type.
    '@typescript-eslint/consistent-type-imports': { style: 'auto' }
  }
})
