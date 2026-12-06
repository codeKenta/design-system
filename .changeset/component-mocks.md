---
'@ds/react': minor
---

Mocks: every component with text props has a `<Name>.mock.ts` with placeholder copy for each of
them, exported from `@ds/react/mocks` (one export per mock, plus `componentMocks` by name). Stories
take their copy from them, and a generated layout can be previewed with them before it has copy.
