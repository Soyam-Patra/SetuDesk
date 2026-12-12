import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Node.js built-in sqlite external to server bundles
  serverExternalPackages: ["node:sqlite"],
};

export default nextConfig;
