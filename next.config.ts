import type { NextConfig } from "next";
import config from "./src/config/config.json";

const { generate_individual_md, exclude } = config.llms;

// Serve the generated .md version of a page to clients (e.g. AI agents) that
// send `Accept: text/markdown`. Pages in `llms.exclude` have no .md version.
const acceptsMarkdown = [
  { type: "header" as const, key: "accept", value: ".*text/markdown.*" },
];
const excludedPaths = ["/api", "/_next", ...exclude]
  .filter((item) => item !== "/")
  .map((item) => item.slice(1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const markdownPages = [
  ...(exclude.includes("/") ? [] : [{ source: "/", file: "/index.md" }]),
  {
    source: `/:path((?!(?:${excludedPaths.join("|")})(?:/|$))[^.]+)`,
    file: "/:path.md",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  async rewrites() {
    return {
      beforeFiles: generate_individual_md
        ? markdownPages.map(({ source, file }) => ({
            source,
            has: acceptsMarkdown,
            destination: file,
          }))
        : [],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    // keep shared caches from serving markdown to browsers
    return generate_individual_md
      ? markdownPages.map(({ source }) => ({
          source,
          has: acceptsMarkdown,
          headers: [{ key: "Vary", value: "Accept" }],
        }))
      : [];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
