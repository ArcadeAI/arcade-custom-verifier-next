import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't let `next dev` generate an AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
  ...(process.env.NGROK_DOMAIN && {
    allowedDevOrigins: [process.env.NGROK_DOMAIN]
  }),
  // Don't let other sites frame the app and trick users into clicking the
  // confirmation button on /verify
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]
  },
};

export default nextConfig;
