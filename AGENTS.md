# Local engineering rules

- Use stable TypeScript 7 with the strict options in `tsconfig.app.json`; do not introduce `any`, `@ts-ignore`, or `@typescript/native-preview`.
- Follow current Feature-Sliced Design 2.1. Imports go down `app -> pages -> features -> entities -> shared`; consumers use slice `index.ts` files.
- Keep the app client-only. Do not add a router, backend, auth, CMS, or cross-device synchronization without an approved design change.
- Write UI and learning content in Russian. Keep code identifiers in English.
- Every topic contains exactly five questions. Answer content uses the closed `AnswerBlock` union.
- Question status is only `learning | mastered`; missing persisted state means `learning`.
- Treat browser storage as `unknown` and validate it with Zod before hydration.
- Use Oxlint and Oxfmt, not ESLint or Prettier. Run `npm run check` before claiming completion.
