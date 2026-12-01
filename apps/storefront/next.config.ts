import type { NextConfig } from "next";

import { danhMuc } from "./src/data/danh-muc";

const nextConfig: NextConfig = {
  serverExternalPackages: ["postgres"],
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ["127.0.0.1"],
  async redirects() {
    return danhMuc.map((entry) => ({
      source: `/danh-muc/${entry.slug}`,
      destination: `/categories/${entry.category}?nhom=${entry.slug}`,
      statusCode: 301 as const,
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
