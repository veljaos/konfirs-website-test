import { withPayload } from '@payloadcms/next/withPayload';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/lib/i18n/request.ts');

/*
 * The development server serves its own resources -- the refresh socket, the
 * client chunks -- only to origins it has been told about, and the five
 * hosts are not `localhost`. Open `http://127.0.0.1:3100` without this and
 * the page arrives, looks right and does nothing: no chip can be chosen, no
 * registry is looked up, because the client bundle was refused as
 * cross-origin. Opening it as `http://www.konfirs.localhost:3100` always
 * worked; this makes the plain address work too.
 *
 * Development only. The production server has no such resources.
 */
const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'konfirs.localhost';
const devOrigins = [
  'localhost',
  '127.0.0.1',
  rootDomain,
  ...['www', 'liro', 'intelligence', 'insights', 'akademija'].map(
    (host) => `${host}.${rootDomain}`,
  ),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: devOrigins,
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  outputFileTracingIncludes: {
    '/api/**': ['./src/payload.config.ts'],
  },
};

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false });
