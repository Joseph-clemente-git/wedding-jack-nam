import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { imageSizes: [32, 48, 64, 96, 128, 256, 384, 512] }, // the defaults plus 512: phones need 400 to 500 px for most of the art
  cacheComponents: true,
  partialPrefetching: true,
  experimental: { agentUpgrade: false }, // upgrades are decided by a person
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
