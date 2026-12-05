---
'@ds/react': minor
---

Layout primitives (M3, part 1): `Box`, `Stack`, `Inline`, `Grid` and `Container`, with token-bound, responsive layout props (`gap={{ base: 'sm', md: 'lg' }}`). Every component now has a Zod props schema, exported from `@ds/react/schemas` (`componentSchemas` registry); the main entry stays free of Zod. Third-party dependencies are no longer bundled into `dist`.
