/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Send www.promad.design to the apex domain so search engines index one copy
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.promad.design' }],
        destination: 'https://promad.design/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
