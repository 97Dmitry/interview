import { defineConfig } from 'oxfmt';

export default defineConfig({
  ignorePatterns: ['docs/superpowers/**', 'package-lock.json'],
  printWidth: 100,
  semi: true,
  singleQuote: true,
});
