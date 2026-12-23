/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Optimization is on: next/image serves resized WebP instead of the full-size source files.
    // (AVIF is left off on purpose: it smears the film grain in the project thumbnails.)
    // Hosts that next/image loads from directly (anything else must be local).
    remotePatterns: [
      // Motion page posters (Supabase Storage bucket, see app/motion/content.ts)
      { protocol: 'https', hostname: 'grbrfpaznehikakupavx.supabase.co', pathname: '/storage/v1/object/public/**' },
      // Aura app icon on /ai-playbook
      { protocol: 'https', hostname: 'aura.promad.design' },
    ],
  },
  // The 2026 year in review is a self-contained page in public/2026 (plain modules, no build step)
  async rewrites() {
    return [{ source: '/2026', destination: '/2026/index.html' }]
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
