/** @type {import('next').NextConfig} */
const nextConfig = {
  // Classic rendering model (SSR / SSG / ISR via route segment config).
  cacheComponents: false,
  // sharp and Prisma are native server-only packages; don't bundle them.
  serverExternalPackages: ["sharp", "@prisma/client"],
  experimental: {
    serverActions: { bodySizeLimit: "4.25mb" },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
        search: "",
      },
    ],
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
