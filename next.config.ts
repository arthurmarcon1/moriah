import type { NextConfig } from 'next';

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const local = supabase?.hostname === '127.0.0.1' || supabase?.hostname === 'localhost';
const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    qualities: [75, 88],
    remotePatterns: supabase ? [{ protocol: local ? 'http' : 'https', hostname: supabase.hostname, port: supabase.port, pathname: '/storage/v1/object/public/pecas/**' }] : [],
    dangerouslyAllowLocalIP: local,
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
    ] }];
  },
};
export default nextConfig;
