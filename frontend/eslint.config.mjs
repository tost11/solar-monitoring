import js from '@eslint/js';
import globals from 'globals';
import typescript from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier';

export default [
  {
    ignores: [
      'dist/',
      '.parcel-cache/',
      'build/',
      'node_modules/',
      '*.min.js',
      '*.bundle.js',
      '*.config.js',
      '*.config.cjs',
      '*.config.mjs',
      'prettier.config.cjs',
      '.proxyrc.cjs',
      'server.js'
    ]
  },
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      parser: typescriptParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: {
          jsx: true
        },
        project: './tsconfig.json'
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        console: 'readonly'
      }
    },
    plugins: {
      '@typescript-eslint': typescript,
      'react': react,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y
    },
    settings: {
      react: {
        version: 'detect'
      }
    },
    rules: {
      // The legacy `typescript.configs.recommended` object spreads its own rules only;
      // the eslint-recommended overrides (no-undef, no-redeclare, ...) live in a
      // separate config that is not part of that spread. Apply the ones that apply
      // to TypeScript explicitly below.
      ...typescript.configs.recommended.rules,
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      ...prettier.rules,
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-unused-vars': ['error', {
        'argsIgnorePattern': '^_',
        'varsIgnorePattern': '^_',
        'caughtErrorsIgnorePattern': '^_'
      }],
      'react/jsx-key': 'error',
      'react/jsx-boolean-value': ['warn', 'never'],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'jsx-a11y/anchor-is-valid': 'warn',
      'no-console': 'off'
    }
  },
  {
    // TypeScript: undefined identifiers and duplicate declarations are handled
    // by the type checker, not by these core rules.
    files: ['**/*.{ts,tsx}'],
    rules: {
      'no-undef': 'off',
      'no-redeclare': 'off'
    }
  }
];
