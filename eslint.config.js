import { defineConfig, globalIgnores } from 'eslint/config';
import astro from 'eslint-plugin-astro';
import noUnsanitized from 'eslint-plugin-no-unsanitized';
import security from 'eslint-plugin-security';
import tseslint from 'typescript-eslint';

const SINK = 'HTML injection sink (BRIEF 10A.4). Render text, or add a reviewed allowlist entry.';
const sinks = [
  'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
  'Property[key.name="dangerouslySetInnerHTML"]',
  'JSXAttribute[name.namespace.name="set"][name.name.name="html"]',
  'MemberExpression[property.name=/^(innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|srcdoc)$/]',
  'CallExpression[callee.object.name="document"][callee.property.name=/^(write|writeln)$/]',
  'CallExpression[callee.name="eval"]',
  'NewExpression[callee.name="Function"]',
  'CallExpression[callee.name="Function"]',
].map((selector) => ({ selector, message: SINK }));

export default defineConfig(
  globalIgnores([
    'dist/',
    '.astro/',
    'node_modules/',
    'test-results/',
    'playwright-report/',
    '.specify/',
    '.claude/',
  ]),
  tseslint.configs.recommended,
  astro.configs['flat/recommended'],
  security.configs.recommended,
  noUnsanitized.configs.recommended,
  {
    rules: {
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-syntax': ['error', ...sinks],
      // Flags every obj[key]; keys here are typed unions or validated ids, so it is pure noise.
      'security/detect-object-injection': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // Build and test tooling reads repository files by computed path. Never shipped to users.
    files: ['scripts/**', 'tests/**'],
    rules: {
      'security/detect-non-literal-fs-filename': 'off',
      'security/detect-non-literal-regexp': 'off',
      // Run by developers on the repository's own files; no untrusted input reaches these.
      'security/detect-unsafe-regex': 'off',
    },
  },
);
