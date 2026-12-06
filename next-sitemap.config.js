const publicPaths = require('./lib/path-translations.json');
const indexingPolicy = require('./lib/indexing-policy.json');
const { getBlogLastmods } = require('./lib/blog-lastmod.cjs');

const priorityToolSlugs = new Set(indexingPolicy.priorityToolSlugs);
const blogLastmods = getBlogLastmods(__dirname);

function toPublicPath(route) {
  const match = route.match(/^\/([a-z]{2})(?:\/(.+))?$/);
  if (!match) return route;
  const [, locale, canonicalPath] = match;
  if (!canonicalPath) return route;
  const localized = publicPaths[locale]?.[canonicalPath];
  return localized ? `/${locale}/${localized}` : route;
}

function getSignificantLastmod(route) {
  if (blogLastmods.has(route)) return blogLastmods.get(route);

  const match = route.match(/^\/[a-z]{2}\/(.+)$/);
  const canonicalPath = match?.[1];
  if (!canonicalPath) return undefined;

  if (indexingPolicy.corePageUpdates[canonicalPath]) {
    return indexingPolicy.corePageUpdates[canonicalPath];
  }
  if (canonicalPath.startsWith('builds/')) return indexingPolicy.popularBuildsUpdated;
  if (canonicalPath.startsWith('psu-calculator/')) return indexingPolicy.psuGpuPagesUpdated;
  if (canonicalPath.startsWith('tools/')) {
    const slug = canonicalPath.slice('tools/'.length);
    if (priorityToolSlugs.has(slug)) return indexingPolicy.priorityToolsUpdated;
  }

  return undefined;
}

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: 'https://www.pcbuildcheck.com',
  generateRobotsTxt: true,
  sitemapSize: 5000,
  autoLastmod: false,
  exclude: [
    '/api/*',
    '*/thank-you',
    '*/blog/category/*',
    '*/blog/tag/*',
  ],
  transform: async (_config, route) => {
    const lastmod = getSignificantLastmod(route);
    return {
      loc: toPublicPath(route),
      ...(lastmod ? { lastmod } : {}),
    };
  },
  additionalPaths: async (config) => {
    const entries = [];
    for (const [locale, translations] of Object.entries(publicPaths)) {
      const buildsEntry = await config.transform(config, `/${locale}/builds`);
      if (buildsEntry) entries.push(buildsEntry);

      for (const canonicalPath of Object.keys(translations)) {
        const shouldAddExplicitly =
          canonicalPath === 'fps-calculator' ||
          canonicalPath === 'psu-calculator' ||
          canonicalPath === 'can-i-run' ||
          canonicalPath.startsWith('can-i-run/') ||
          canonicalPath.startsWith('tools/');
        if (!shouldAddExplicitly) continue;
        const entry = await config.transform(config, `/${locale}/${canonicalPath}`);
        if (entry) entries.push(entry);
      }

      // Per-GPU PSU pages exist in English only.
      if (locale === 'en') {
        for (const slug of indexingPolicy.psuGpuPageSlugs) {
          const entry = await config.transform(config, `/en/psu-calculator/${slug}`);
          if (entry) entries.push(entry);
        }
      }

      for (const slug of indexingPolicy.popularBuildSlugs) {
        const entry = await config.transform(config, `/${locale}/builds/${slug}`);
        if (entry) entries.push(entry);
      }
    }
    return entries;
  },
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: ['/', '/api/rss'],
        disallow: ['/api/', '/404', '/500'],
      },
    ],
  },
};
