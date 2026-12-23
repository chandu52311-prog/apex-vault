import type { NextConfig } from "next";
import { previewSanityEnv } from "./scripts/preview-sanity-env.mjs";

const nextConfig: NextConfig = {
  // The public catalog must work on preview deployments even if their
  // project-specific environment variables have not been provisioned.
  // Production retains its existing explicit environment configuration.
  env: {
    ...previewSanityEnv(process.env),
    NEXT_PUBLIC_APEX_PILOT_STUDIO_REVIEW: process.env.VERCEL_ENV === "preview" ? "1" : "0",
  },
  // Prevent staging pages from competing with the canonical production catalog.
  async headers() {
    return process.env.VERCEL_ENV === "preview"
      ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
      : [];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
