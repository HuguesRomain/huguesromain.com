import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  serverExternalPackages: ["sharp"],
  async rewrites() {
    return [
      { source: "/CV-Hugues-Romain-FR.pdf", destination: "/cv-hugues-romain-fr.pdf" },
      { source: "/CV-Hugues-Romain-EN.pdf", destination: "/cv-hugues-romain-en.pdf" },
      { source: "/tiny-world", destination: "/tiny-world/index.html" },
    ];
  },
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
