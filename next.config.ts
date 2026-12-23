import type { NextConfig } from "next";
import path from "node:path";

// The 3D room is its own repo and Vercel project (HuguesRomain/tiny-world).
const TINY_WORLD_ORIGIN =
  process.env.TINY_WORLD_ORIGIN ?? "https://tiny-world-kohl.vercel.app";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp"],
  async rewrites() {
    return [
      { source: "/CV-Hugues-Romain-FR.pdf", destination: "/cv-hugues-romain-fr.pdf" },
      { source: "/CV-Hugues-Romain-EN.pdf", destination: "/cv-hugues-romain-en.pdf" },
      { source: "/tiny-world", destination: TINY_WORLD_ORIGIN },
      { source: "/tiny-world/:path*", destination: `${TINY_WORLD_ORIGIN}/:path*` },
    ];
  },
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
