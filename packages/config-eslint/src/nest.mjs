// @ts-check
import globals from 'globals';
import tseslint from 'typescript-eslint';

import base from './base.mjs';

/**
 * Preset for NestJS services. Includes type-aware rules + Node/Jest globals.
 * Consuming app must supply `parserOptions.projectService` + `tsconfigRootDir`.
 */
export default tseslint.config(
  ...base,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
      sourceType: 'commonjs'
    }
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn'
    }
  }
);
