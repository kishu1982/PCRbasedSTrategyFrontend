import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["202.66.172.182", "43.242.224.240", "192.168.29.86"],
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [{ source: "/", destination: "/trade-data", permanent: false }];
  },
};

export default nextConfig;
