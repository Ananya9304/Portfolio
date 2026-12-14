import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 only serves qualities on this allowlist (BackgroundScene uses 90).
  images: { qualities: [75, 90] },
};

export default nextConfig;
