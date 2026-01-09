import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: "out", // ← your custom build folder name
  output: "standalone",
};

export default nextConfig;
