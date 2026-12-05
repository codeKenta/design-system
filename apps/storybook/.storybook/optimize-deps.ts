/**
 * Browser dependencies Vite must pre-bundle up front. If Vite discovers one mid-run it reloads the
 * page, which makes Storybook tests fail on a cold cache (always the case in CI).
 *
 * pnpm keeps dependencies strict, so packages that only the workspace libraries depend on are named
 * through them (`parent > dependency`); a bare name would not resolve from this app.
 */
export const OPTIMIZE_DEPS = [
  '@ds/react > @vanilla-extract/sprinkles/createRuntimeSprinkles',
  '@ds/react > @vanilla-extract/css',
  '@ds/tokens > culori',
  '@ds/react > radix-ui',
  'lucide-react',
  'zod',
];
