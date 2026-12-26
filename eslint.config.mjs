// =============================================================================
//  ESLint flat config
//
//  This file is the machine-enforceable half of CLAUDE.md. Every rule below
//  corresponds to a convention written there — if you change one, change the
//  other, or the two will drift.
//
//  Run: `npm run lint` (or `npm run lint:fix`).
// =============================================================================
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', '.angular/**', 'node_modules/**', 'out-tsc/**'],
  },

  // ---------------------------------------------------------------------------
  //  TypeScript
  // ---------------------------------------------------------------------------
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    // Type-aware linting. Required by `no-uncalled-signals` and
    // `reactive-context-must-read-signal` — the two rules that catch the
    // signal mistakes `strictTemplates` cannot see.
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // --- Naming ------------------------------------------------------------
      // The project follows the Angular 20+ style: no `Component`/`Directive`
      // suffixes. `chat-list.ts` exports `ChatList`.
      '@angular-eslint/component-class-suffix': 'off',
      '@angular-eslint/directive-class-suffix': 'off',

      // Selector prefix. `warn` rather than `error` because five existing
      // selectors still drift (app-root, app-chats, app-empty-state,
      // web-chat-shell, web-chat-sidebar) and renaming them was deliberately
      // left for later. Promote to `error` once those are renamed.
      '@angular-eslint/component-selector': [
        'warn',
        { type: 'element', prefix: 'web-chats', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'warn',
        { type: 'attribute', prefix: 'webChats', style: 'camelCase' },
      ],

      // --- Modern Angular APIs ------------------------------------------------
      // Signal-based inputs/outputs/queries over the legacy decorators.
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/prefer-signal-model': 'error',
      '@angular-eslint/prefer-output-emitter-ref': 'error',
      '@angular-eslint/no-inputs-metadata-property': 'error',
      '@angular-eslint/no-outputs-metadata-property': 'error',
      '@angular-eslint/no-queries-metadata-property': 'error',
      '@angular-eslint/no-input-rename': 'error',
      '@angular-eslint/no-output-rename': 'error',

      // `inject()` over constructor parameter injection, declared up top.
      '@angular-eslint/prefer-inject': 'error',
      '@angular-eslint/inject-at-top': 'error',

      // Host bindings belong in the `host` metadata object, never in
      // @HostBinding / @HostListener decorators.
      '@angular-eslint/prefer-host-metadata-property': 'error',
      '@angular-eslint/no-attribute-decorator': 'error',

      // `@Service()` over `@Injectable({ providedIn: 'root' })` for new singletons.
      '@angular-eslint/prefer-service-decorator': 'error',

      // standalone is the default in v20+; never write `standalone: true`.
      '@angular-eslint/prefer-standalone': 'error',

      // OnPush is the default in v22+; writing it explicitly is noise.
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',

      // --- Signal correctness -------------------------------------------------
      // Catches `isLoading` where `isLoading()` was meant — a silent always-truthy
      // bug that `strictTemplates` cannot see in TS code.
      '@angular-eslint/no-uncalled-signals': 'error',
      '@angular-eslint/computed-must-return': 'error',
      '@angular-eslint/reactive-context-must-read-signal': 'error',

      // --- Component metadata hygiene ----------------------------------------
      '@angular-eslint/relative-url-prefix': 'error',
      '@angular-eslint/consistent-component-styles': 'error',
      '@angular-eslint/use-component-selector': 'error',
      '@angular-eslint/no-duplicates-in-metadata-arrays': 'error',
      '@angular-eslint/no-empty-lifecycle-method': 'error',
      '@angular-eslint/use-lifecycle-interface': 'error',

      // Do not sneak around the APIs that make zoneless/SSR work.
      '@angular-eslint/no-global-document': 'error',
      '@angular-eslint/no-forward-ref': 'warn',
      '@angular-eslint/no-developer-preview': 'warn',
      '@angular-eslint/no-experimental': 'warn',

      // --- TypeScript ---------------------------------------------------------
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Private writable signals are `_name` by convention (see docs/stores.md),
      // so the default naming rules must not fight it.
      'no-underscore-dangle': 'off',
    },
  },

  // ---------------------------------------------------------------------------
  //  Templates
  // ---------------------------------------------------------------------------
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {
      // --- Native control flow -------------------------------------------------
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-at-empty': 'error',
      '@angular-eslint/template/prefer-at-else': 'error',
      '@angular-eslint/template/no-empty-control-flow': 'error',
      '@angular-eslint/template/prefer-contextual-for-variables': 'error',

      // --- Bindings -------------------------------------------------------------
      // ngClass / ngStyle are banned in favour of [class.x] / [style.x].
      '@angular-eslint/template/prefer-class-binding': 'error',
      '@angular-eslint/template/prefer-style-binding': 'error',
      '@angular-eslint/template/no-inline-styles': ['error', { allowNgStyle: false }],
      '@angular-eslint/template/banana-in-box': 'error',
      '@angular-eslint/template/no-duplicate-attributes': 'error',
      '@angular-eslint/template/no-interpolation-in-attributes': 'error',
      '@angular-eslint/template/prefer-static-string-properties': 'error',
      '@angular-eslint/template/prefer-template-literal': 'error',

      // --- Images --------------------------------------------------------------
      // NgOptimizedImage for static images. `warn` because remote avatars in the
      // mock data (i.pravatar.cc) need a loader configured before they can migrate.
      '@angular-eslint/template/prefer-ngsrc': 'warn',

      // --- Logic in templates ---------------------------------------------------
      '@angular-eslint/template/no-any': 'error',
      '@angular-eslint/template/eqeqeq': 'error',
      '@angular-eslint/template/no-non-null-assertion': 'error',
      '@angular-eslint/template/conditional-complexity': ['warn', { maxComplexity: 3 }],
      '@angular-eslint/template/cyclomatic-complexity': ['warn', { maxComplexity: 8 }],

      // --- Accessibility (WCAG AA is non-negotiable, see CLAUDE.md) -------------
      '@angular-eslint/template/alt-text': 'error',
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/click-events-have-key-events': 'error',
      '@angular-eslint/template/interactive-supports-focus': 'error',
      '@angular-eslint/template/label-has-associated-control': 'error',
      '@angular-eslint/template/mouse-events-have-key-events': 'error',
      '@angular-eslint/template/role-has-required-aria': 'error',
      '@angular-eslint/template/valid-aria': 'error',
      '@angular-eslint/template/no-autofocus': 'error',
      '@angular-eslint/template/no-positive-tabindex': 'error',
      '@angular-eslint/template/no-distracting-elements': 'error',
      '@angular-eslint/template/table-scope': 'error',
      '@angular-eslint/template/elements-content': 'error',
    },
  },

  // ---------------------------------------------------------------------------
  //  Tests — looser, so test doubles stay readable.
  // ---------------------------------------------------------------------------
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@angular-eslint/use-component-selector': 'off',
    },
  },
);
