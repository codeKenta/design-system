# Changesets

Run `pnpm changeset` in every PR that changes a published package (`@ds/tokens`, `@ds/theme`,
`@ds/react`), and pick the semver bump. `pnpm version-packages` applies the pending changesets.
