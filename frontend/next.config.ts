import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // self-contained server bundle for a small Cloud Run image
  output: "standalone",
};

export default nextConfig;
