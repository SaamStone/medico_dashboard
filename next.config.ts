import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Use webpack for production builds (Turbopack has a known CSS panic in this version)
  // Run `next dev` normally (uses Turbopack by default for fast refresh)
};

export default nextConfig;
