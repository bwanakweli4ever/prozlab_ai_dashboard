/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hide the Next.js dev badge so local previews match what visitors see.
  devIndicators: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/static/**",
      },
      {
        protocol: "https",
        hostname: "api.prozlab.com",
        pathname: "/static/**",
      },
    ],
  },
  async redirects() {
    return [
      // Experts are not listed publicly: clients contract with Prozlab.
      { source: "/proz/:path*", destination: "/", permanent: true },
      // Old sign-up pages.
      { source: "/onboarding", destination: "/register", permanent: true },
      { source: "/onboarding-wizard", destination: "/register", permanent: true },
      { source: "/f/onboarding", destination: "/register", permanent: true },
    ]
  },
  async rewrites() {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL?.includes("app.prozlab.com")
        ? "https://api.prozlab.com"
        : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
    return [
      {
        source: "/uploads/:path*",
        destination: `${apiBase}/static/:path*`,
      },
    ]
  },
}

export default nextConfig
