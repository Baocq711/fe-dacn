import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  logging: {
    browserToTerminal: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/backend/:path*',
        destination:
          'https://9e34-2402-800-6378-c237-e535-fdec-8bcb-8238.ngrok-free.app/api/:path*',
        has: [
          { type: 'header', key: 'x-skip-ngrok', value: 'true' }, // Tùy chọn nếu cần
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'randomuser.me',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

export default nextConfig;

