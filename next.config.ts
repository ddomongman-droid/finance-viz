import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow the app to access /corps.json from the public directory
  // during SSR in development
  async headers() {
    return [
      {
        source: '/corps.json',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=3600' },
        ],
      },
    ];
  },
};

export default nextConfig;
