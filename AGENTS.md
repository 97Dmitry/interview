# Local engineering rules

- Use stable TypeScript 7 with the strict options in `tsconfig.app.json`; do not introduce `any`, `@ts-ignore`, or `@typescript/native-preview`.
- Follow current Feature-Sliced Design 2.1. Imports go down `app -> pages -> features -> entities -> shared`; consumers use slice `index.ts` files.
- Keep the app client-only. Do not add a router, backend, auth, CMS, or cross-device synchronization without an approved design change.
- Write UI and learning content in Russian. Keep code identifiers in English.
- Every topic contains exactly five questions. Answer content uses the closed `AnswerBlock` union.
- Question status is only `learning | mastered`; missing persisted state means `learning`.
- Treat browser storage as `unknown` and validate it with Zod before hydration. Persisted stores wrap their backend with `createValidatedStorage` from `@/shared/lib/storage`.
- The pre-paint theme script in `index.html` duplicates the storage key, shape and system fallback of `src/app/model/theme.ts`. Changing one means changing the other, otherwise the first paint uses the wrong appearance.
- React Flow stamps its color mode as a `light` / `dark` class on the flow root, and Radix Themes declares its whole color scale under those same class names. Anything rendered inside a React Flow canvas therefore needs its Radix tokens re-inherited; see `EventLoopVisualization.module.css`.
- Theme is a preference (`light | dark | system`), not an appearance. `system` is the default and stays reachable from the toggle; resolve it with `selectAppearance` rather than reading `theme` directly.
- Dark appearance stops short of white on purpose: reading colours target roughly 12:1, not the 15:1 that near-white produces, because near-white on a dark ground haloes. Use `--color-ink` and the `--color-code-*` tokens instead of Radix `--gray-12` or literal near-whites.
- Dark surfaces lift by lightness, not by shadow. A raised surface is lighter than the one under it, which inverts the light-mode relationship between adjacent Radix gray steps.
- Diagram edges name the node side they leave from and arrive at. Without explicit handles React Flow forces every edge through one left-to-right pair and the return paths loop around their own nodes.
- Use Oxlint and Oxfmt, not ESLint or Prettier. Run `npm run check` before claiming completion.
