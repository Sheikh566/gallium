# AGENTS.md

## Comments and Code Hygiene

- Write self-explanatory code through clear names, narrow types, and small functions; skip inline narration, step-by-step commentary, file headers, and change-history notes.
- Reserve JSDoc for exported public APIs (`src/types.ts`, `src/provider.ts`, exported components and functions).
- Keep an inline comment only for an external platform, browser, or third-party quirk we cannot change (such as Safari focus behavior, React 18/19 ref semantics, HTML top-layer rules, or `Date.UTC` year handling).
- Fix root causes instead of adding workaround comments or file/line suppressions (`@ts-nocheck`, `@ts-ignore`, `eslint-disable`):
  - Exclude optional tool-only suites in `tsconfig.json` rather than suppressing type checks.
  - Extract non-trivial scripts to `.mjs` files instead of shell-escaped `node -e` strings.
  - Use explicit typed registries (`WeakSet` / typed hooks) instead of `(Component as any).flag` monkey-patches.
  - Keep generic hooks pure (`useConst`) and put side effects in named domain hooks (`useModel`).
  - Handle host/ref/readiness changes explicitly inside hooks instead of relying on `key` remounts or hook declaration order.
- Encode invariants in TypeScript types, unit tests, or CI checks rather than constraint comments (`do not remove`, `keep in sync`).

## Repo Guardrails

- Matte components import React/DOM helpers from `src/renderer/domHooks.ts`, keeping `src/renderer/hooks.ts` and `src/renderer/engine.ts` out of matte bundles.
- `dist/gallium.css` section headers (`/* ---------- ComponentName ---------- */`) are parsed by `scripts/split-css.mjs`; use that exact format when adding component sections and regenerate `dist/css/`.
- `dist/tokens.json` is the single source of truth for `dist/tokens.css` and `dist/tokens.prefixed.css` via `scripts/generate-tokens.mjs`.
- Verify `src/`, `dist/`, or `package.json` changes with `npm run typecheck && npm run tokens:check && npm run css:check && npm run bundle:check && npm test`.
