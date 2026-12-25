import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Minimal self-contained server in .next/standalone, used by the Dockerfile.
  output: "standalone",
  experimental: {
    // Announcement posters are uploaded through a Server Action: 8 MB plus the other form fields.
    serverActions: { bodySizeLimit: "9mb" },
  },
  images: {
    // YouTube video thumbnails for the media sections.
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
};

export default nextConfig;
