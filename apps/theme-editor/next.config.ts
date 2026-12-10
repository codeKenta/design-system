import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Next writes AGENTS.md into the app on every dev start unless told not to.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
