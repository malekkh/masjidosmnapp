import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Minimal self-contained server in .next/standalone, used by the Dockerfile. Vercel packages the app itself.
  output: process.env.VERCEL ? undefined : "standalone",
  // Read from disk by src/lib/books.ts, so the files have to be packaged with the server code.
  outputFileTracingIncludes: { "/*": ["content/**/*"] },
  // Dev only: lets `npm run dev` work through a Cloudflare quick tunnel
  // (cloudflared tunnel --url http://localhost:3000). No effect on production builds.
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: {
    // Announcement posters are uploaded through a Server Action. Vercel's own limit is 4.5 MB.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  images: {
    // YouTube video thumbnails for the media sections.
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
};

export default nextConfig;
