/** @type {import('next').NextConfig} */
const nextConfig = {
  // Drop the "X-Powered-By: Next.js" response header (minor security/perf hygiene).
  poweredByHeader: false,
  // Gzip/Brotli compress responses (default true, set explicitly for clarity).
  compress: true,
  images: {
    // Allow next/image to load from any external host. This is intentionally
    // permissive because portfolio, logo, and hero images are managed by
    // admins who may paste any external image URL.
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
