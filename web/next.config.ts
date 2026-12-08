import type { NextConfig } from 'next';

// Static export: `npm run build` writes a plain site to `out/`,
// which can be hosted on any HTTPS static hosting.
const nextConfig: NextConfig = {
  output: 'export',
};

export default nextConfig;
