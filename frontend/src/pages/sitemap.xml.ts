import type { GetServerSideProps } from 'next';
import { absoluteUrl, CANONICAL_ROUTES, DEFAULT_SITE_URL } from '@/lib/seo';

function buildSitemapXml(baseUrl: string): string {
  const urls = CANONICAL_ROUTES.map(
    (route) => `  <url>
    <loc>${absoluteUrl(route.path, baseUrl)}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`,
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto || 'https';
  const host = req.headers.host;
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    (host ? `${proto}://${host}` : DEFAULT_SITE_URL);

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=3600, stale-while-revalidate=86400',
  );
  res.write(buildSitemapXml(baseUrl));
  res.end();

  return { props: {} };
};

export default function SitemapXml() {
  return null;
}
