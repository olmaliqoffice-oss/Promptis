import type { NextConfig } from 'next';

// Next only reads apps/web/.env*; also load the repo-root .env (never overrides existing vars).
// No runtime imports here: importing modules in next.config.ts breaks Tailwind's postcss loader
// (ERR_REQUIRE_ESM for magic-string) on Node 20.19.
try {
  process.loadEnvFile('../../.env');
} catch {
  // no root .env: variables come from the shell
}

// Same-origin API: the browser calls /api/*, Next proxies it to the Nest API. One public HTTPS
// tunnel to :3000 then serves the web app, the API and /api/files/* media (Telegram Mini App).
const API_INTERNAL_URL = (process.env.API_INTERNAL_URL ?? 'http://localhost:4000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  transpilePackages: ['@promtis/core'],
  // Dev server accepts requests (HMR, assets) through a Cloudflare quick tunnel.
  allowedDevOrigins: ['*.trycloudflare.com'],
  // The floating dev badge sits on top of the bottom TabBar.
  devIndicators: false,
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_INTERNAL_URL}/:path*` }];
  },
};

export default nextConfig;
