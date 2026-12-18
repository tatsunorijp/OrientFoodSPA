import parser from '@typescript-eslint/parser'
import ts from '@typescript-eslint/eslint-plugin'
import hooks from 'eslint-plugin-react-hooks'

export default [
  {
    ignores: [
      'dist/**',
      'preview/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'Arquivos/**',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { parser },
    plugins: { '@typescript-eslint': ts, 'react-hooks': hooks },
    rules: {
      ...ts.configs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
]
