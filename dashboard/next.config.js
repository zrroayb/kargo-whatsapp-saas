/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // DB/backend olmadan frontend: /api mock route'lar ile dashboard/src/app/api/* içinde çözülüyor.
  // Gerçek backend kullanmak için rewrites'i aç:
  // async rewrites() { return [ { source: "/api/:path*", destination: "http://localhost:3001/api/:path*" } ]; },
};

module.exports = nextConfig;
