/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@mesero/db', '@mesero/shared'],
  poweredByHeader: false,
};

export default nextConfig;
