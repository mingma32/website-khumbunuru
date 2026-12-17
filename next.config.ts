import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // File-backed articles must also be available when an unknown slug is checked.
  outputFileTracingIncludes: {
    '/blog/*': ['./content/blog/**/*', './public/images/blog/**/*'],
  },
};

export default nextConfig;
