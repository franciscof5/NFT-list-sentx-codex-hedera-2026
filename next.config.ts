import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow any remote image (IPFS gateways have many hostnames)
    remotePatterns: [
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
