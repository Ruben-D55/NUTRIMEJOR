import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  compress: true,
  experimental: { cpus: 2 },
};

export default config;
