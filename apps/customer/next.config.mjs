/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@mesero/db', '@mesero/shared'],
  poweredByHeader: false,
  experimental: {
    serverActions: { allowedOrigins: ['localhost:3000', 'localhost:3001'] },
  },
  images: {
    remotePatterns: [
      // DigitalOcean Spaces — menu images
      { protocol: 'https', hostname: '*.digitaloceanspaces.com' },
      // For dev placeholders
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
};

export default nextConfig;
