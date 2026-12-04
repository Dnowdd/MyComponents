import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/api/mcp": [
      "./components/collections/**/*",
      "./package.json",
      "./public/flags/**/*",
    ],
    "/": [
      "./components/collections/**/*",
      "./package.json",
      "./public/flags/**/*",
    ],
    "/api/assets": ["./public/flags/**/*"],
    "/r/[...path]": [
      "./components/collections/**/*",
      "./package.json",
      "./public/flags/**/*",
    ],
  },
  experimental: {
    agentFeedback: true,
  },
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
};

export default nextConfig;
