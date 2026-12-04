/** Static export: every page is generated at build time and served as plain files by Vercel. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {unoptimized: true},
  poweredByHeader: false,
}

export default nextConfig
