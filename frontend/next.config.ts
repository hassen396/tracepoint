import type { NextConfig } from "next";

const config: NextConfig = {
  // The idle development badge can cover the header controls on small screens.
  devIndicators: false,
  allowedDevOrigins: (process.env.TRACEPOINT_DEV_HOSTS ?? "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean),
};

export default config;
