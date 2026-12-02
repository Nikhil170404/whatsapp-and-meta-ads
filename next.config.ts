import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      `script-src 'self'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"} 'unsafe-inline' https://checkout.razorpay.com https://www.googletagmanager.com https://connect.facebook.net`,
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https: https://www.googletagmanager.com https://www.facebook.com",
      "media-src 'self' https://*.supabase.co",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co https://api.razorpay.com https://ipapi.co https://ipwho.is https://lumberjack.razorpay.com https://www.googletagmanager.com https://www.google-analytics.com https://graph.facebook.com https://www.facebook.com",
      "frame-src 'self' https://www.youtube-nocookie.com https://api.razorpay.com https://checkout.razorpay.com https://www.facebook.com https://web.facebook.com",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  // ReplyKaro is WhatsApp-only. Old product URLs keep working for bookmarks and search results.
  async redirects() {
    return [
      { source: "/meta-ads", destination: "/", permanent: true },
      { source: "/whatsapp", destination: "/", permanent: true },
      { source: "/ads/:path*", destination: "/wa", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  serverExternalPackages: ["@upstash/redis", "@upstash/ratelimit"],
};

export default nextConfig;
