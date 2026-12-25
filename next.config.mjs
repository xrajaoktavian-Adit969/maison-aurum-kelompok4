/** @type {import('next').NextConfig} */
export default {
  poweredByHeader: false,
  devIndicators: false, // tanpa tombol "N" di pojok saat npm run dev
  // Folder project ini sebagai akar, walaupun disimpan di dalam folder project lain
  outputFileTracingRoot: import.meta.dirname,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};
