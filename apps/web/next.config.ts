import type { NextConfig } from 'next';

// Next only reads apps/web/.env*; also load the repo-root .env (never overrides existing vars).
// No runtime imports here: importing modules in next.config.ts breaks Tailwind's postcss loader
// (ERR_REQUIRE_ESM for magic-string) on Node 20.19.
try {
  process.loadEnvFile('../../.env');
} catch {
  // no root .env: variables come from the shell
}

const nextConfig: NextConfig = {
  transpilePackages: ['@promtis/core'],
};

export default nextConfig;
