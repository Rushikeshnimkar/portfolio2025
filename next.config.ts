import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  transpilePackages: ["animejs"],
  images: {
    remotePatterns: [{protocol: "https", hostname: "img.youtube.com"}],
  },
};

export default nextConfig;
