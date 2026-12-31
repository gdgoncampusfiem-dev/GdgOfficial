export const SITE_NAME = 'GDG on Campus FIEM';
export const DEFAULT_SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://gdgocfiem.vercel.app'
).replace(/\/$/, '');

export const ORGANIZATION_ID = `${DEFAULT_SITE_URL}/#organization`;
export const WEBSITE_ID = `${DEFAULT_SITE_URL}/#website`;

export const DEFAULT_OG_IMAGE = '/images/community/team-stage.webp';

export const CANONICAL_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/events', changefreq: 'daily', priority: '0.9' },
  { path: '/gallery', changefreq: 'weekly', priority: '0.8' },
  { path: '/domains', changefreq: 'monthly', priority: '0.8' },
  { path: '/teams', changefreq: 'monthly', priority: '0.8' },
  { path: '/sponsors', changefreq: 'monthly', priority: '0.8' },
] as const;

export const SOCIAL_PROFILES = [
  'https://x.com/gdgoncampusfiem',
  'https://www.linkedin.com/company/gdgoncampusfiem',
  'https://www.instagram.com/gdgoncampusfiem',
  'https://www.facebook.com/gdgoncampusfiem',
  'https://linktr.ee/gdgoncampusfiem',
] as const;

export function absoluteUrl(path: string, baseUrl = DEFAULT_SITE_URL): string {
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl.replace(/\/$/, '')}${cleanPath === '/' ? '' : cleanPath}` || baseUrl;
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>,
  baseUrl = DEFAULT_SITE_URL,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path, baseUrl),
    })),
  };
}
