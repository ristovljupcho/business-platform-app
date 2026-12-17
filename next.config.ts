import type { NextConfig } from "next";
import { getApiOrigin } from "./src/lib/api/origin";

const nextConfig: NextConfig = {
  async rewrites() {
    const apiOrigin = getApiOrigin();
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;
