import js from '@eslint/js';

// Lints the Node server. The old Next.js config was removed; the React app is type-checked
// by `tsc` as part of `npm run build`.
export default [
  { ignores: ['dist/**', 'node_modules/**', 'android/**', '_unused/**', 'data/**', 'src/**', 'lib/**', 'public/**', '*.config.*', 'capacitor.config.json'] },
  js.configs.recommended,
  {
    files: ['server/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { process: 'readonly', console: 'readonly', Buffer: 'readonly', URL: 'readonly' },
    },
    rules: { 'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }] },
  },
];
