// @ts-check
import nest from '@pos/config-eslint/nest';

export default [
  { ignores: ['eslint.config.mjs', 'dist/**'] },
  ...nest,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    }
  }
];
