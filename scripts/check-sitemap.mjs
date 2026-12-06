import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { getBlogLastmods } = createRequire(import.meta.url)('../lib/blog-lastmod.cjs');

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sitemapPath = path.join(projectRoot, 'public', 'sitemap-0.xml');
const translations = JSON.parse(fs.readFileSync(path.join(projectRoot, 'lib', 'path-translations.json'), 'utf8'));
const policy = JSON.parse(fs.readFileSync(path.join(projectRoot, 'lib', 'indexing-policy.json'), 'utf8'));
const xml = fs.readFileSync(sitemapPath, 'utf8');
const siteUrl = 'https://www.pcbuildcheck.com';

const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
  const block = match[1];
  return {
    loc: block.match(/<loc>(.*?)<\/loc>/)?.[1],
    lastmod: block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
  };
});
const locations = entries.map((entry) => entry.loc).filter(Boolean);
const uniqueLocations = new Set(locations);

if (locations.length !== uniqueLocations.size) {
  throw new Error(`Sitemap contains ${locations.length - uniqueLocations.size} duplicate URL(s).`);
}

const requiredIndexableUrls = [];
const requiredBuildListingUrls = [];
const expectedDatedUrls = new Map();
for (const [locale, localePaths] of Object.entries(translations)) {
  requiredBuildListingUrls.push(`${siteUrl}/${locale}/builds`);
  for (const canonicalPath of policy.requiredIndexablePaths) {
    requiredIndexableUrls.push(`${siteUrl}/${locale}/${localePaths[canonicalPath]}`);
  }
  for (const [canonicalPath, updateDate] of Object.entries(policy.corePageUpdates)) {
    expectedDatedUrls.set(`${siteUrl}/${locale}/${localePaths[canonicalPath]}`, updateDate);
  }
  for (const slug of policy.priorityToolSlugs) {
    expectedDatedUrls.set(
      `${siteUrl}/${locale}/${localePaths[`tools/${slug}`]}`,
      policy.priorityToolsUpdated,
    );
  }
  for (const slug of policy.popularBuildSlugs) {
    expectedDatedUrls.set(`${siteUrl}/${locale}/builds/${slug}`, policy.popularBuildsUpdated);
  }
}
// Per-GPU PSU pages exist in English only.
for (const slug of policy.psuGpuPageSlugs) {
  expectedDatedUrls.set(`${siteUrl}/en/psu-calculator/${slug}`, policy.psuGpuPagesUpdated);
}
// Blog posts carry the `updated`/`date` from their own frontmatter.
for (const [route, updateDate] of getBlogLastmods(projectRoot)) {
  expectedDatedUrls.set(`${siteUrl}${route}`, updateDate);
}

const missingBuildListings = requiredBuildListingUrls.filter((url) => !uniqueLocations.has(url));
if (missingBuildListings.length > 0) {
  throw new Error(`Build listing URL(s) missing from sitemap:\n${missingBuildListings.join('\n')}`);
}

const missingIndexableUrls = requiredIndexableUrls.filter((url) => !uniqueLocations.has(url));
if (missingIndexableUrls.length > 0) {
  throw new Error(`Required indexable URL(s) missing from sitemap:\n${missingIndexableUrls.join('\n')}`);
}

const entryByLocation = new Map(entries.map((entry) => [entry.loc, entry]));
const missingDates = [...expectedDatedUrls].filter(
  ([url, expectedDate]) => entryByLocation.get(url)?.lastmod !== expectedDate,
);
if (missingDates.length > 0) {
  throw new Error(
    `Priority URL(s) missing truthful lastmod:\n${missingDates
      .map(([url, expectedDate]) => `${url} (expected ${expectedDate})`)
      .join('\n')}`,
  );
}

const unexpectedDates = entries.filter((entry) => entry.lastmod && !expectedDatedUrls.has(entry.loc));
if (unexpectedDates.length > 0) {
  throw new Error(`Unexpected lastmod URL(s):\n${unexpectedDates.map((entry) => entry.loc).join('\n')}`);
}

console.log(`Sitemap checks passed: ${locations.length} unique URLs, ${expectedDatedUrls.size} dated priority URLs, ${requiredIndexableUrls.length} required indexable URLs and ${requiredBuildListingUrls.length} build listings present.`);
