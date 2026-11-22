import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const server = process.env.NEXT_PUBLIC_HTTP_SERVER;
    if (!server) return [];
    return [
      {
        source: "/express-api/:path*",
        destination: `${server.replace(/\/$/, "")}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
