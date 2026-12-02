import type { NextConfig } from "next";

/** Headers every response carries. No CSP yet: the theme bootstrap script and map tiles need a nonce-based policy first. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Road-trip mode needs GPS from this origin only.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=()" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // Hosted on Vercel, the gateway lives on another domain. Proxying /api/v1 keeps browser calls same-origin,
  // so the session cookies set by server actions reach the gateway. Unset locally and in Docker.
  rewrites: async () => (process.env.GATEWAY_PROXY_URL
    ? [{ source: "/api/v1/:path*", destination: `${process.env.GATEWAY_PROXY_URL}/api/v1/:path*` }]
    : []),
  // Required by forbidden(): non-admin visitors to /admin receive a real 403 page.
  experimental: { authInterrupts: true },
  // Docker copies `.next/standalone`; Vercel supplies its own output handling.
  // Enabling standalone there makes its post-build adapter look for a removed
  // Next.js 16 trace file.
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  images: {
    // AVIF encoding of large PNGs stalls the standalone image optimizer; WebP is fast and widely supported.
    formats: ["image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
