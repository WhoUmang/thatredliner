import type { MetadataRoute } from 'next';
import { guides } from '@/lib/guides';

export const dynamic = 'force-static';

const base = 'https://thatredliner.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    '/',
    '/bikes/',
    '/cars/',
    '/evs/',
    '/maintenance/',
    '/comparisons/',
    '/guides/',
    '/tools/',
    '/tools/bike-mileage/',
    '/tools/fuel-consumption/',
    '/tools/fuel-cost/',
    '/tools/vehicle-emi/',
    '/about/',
    '/contact/',
    '/privacy/',
    '/disclaimer/',
  ];

  const guidePaths = guides.map((guide) => `/guides/${guide.slug}/`);
  const paths = [...staticPaths, ...guidePaths];

  return paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : path === '/guides/' || path === '/tools/' ? 0.8 : 0.7,
  }));
}
