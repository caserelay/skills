import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import format from 'eslint-plugin-format'
import tseslint from 'typescript-eslint'

export default defineConfig(
  globalIgnores(['skills/*/scripts/', '.case-runs/', 'pnpm-lock.yaml']),
  { plugins: { format } },
  {
    files: ['**/*.{ts,tsx,cts,mts}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    rules: {
      'format/prettier': [
        'error',
        { parser: 'typescript', semi: false, singleQuote: true },
      ],
    },
  },
  {
    files: ['**/*.json'],
    ignores: ['package.json'],
    languageOptions: { parser: format.parserPlain },
    rules: { 'format/prettier': ['error', { parser: 'json' }] },
  },
  {
    files: ['**/*.{yaml,yml}'],
    languageOptions: { parser: format.parserPlain },
    rules: { 'format/prettier': ['error', { parser: 'yaml' }] },
  },
)
