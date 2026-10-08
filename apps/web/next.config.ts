import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@6ixxy/shared"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;