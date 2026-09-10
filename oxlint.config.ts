import { defineConfig } from 'oxlint';

export default defineConfig({
  options: {
    typeAware: true,
  },
  env: {
    browser: true,
  },
  plugins: ['typescript', 'react', 'react-perf', 'jsx-a11y', 'import', 'unicorn', 'vitest'],
  settings: {
    react: {
      version: '19.2',
    },
  },
  rules: {
    eqeqeq: 'error',
    'import/no-cycle': 'error',
    'react/jsx-no-useless-fragment': 'error',
  },
});
