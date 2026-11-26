/** @type {import('next').NextConfig} */
const nextConfig = {
  // Classic rendering model (SSR / SSG / ISR via route segment config).
  cacheComponents: false,
  // sharp and Prisma are native server-only packages; don't bundle them.
  serverExternalPackages: ["sharp", "@prisma/client"],
  experimental: {
    serverActions: { bodySizeLimit: "6mb" }, // allow image uploads via Server Actions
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
