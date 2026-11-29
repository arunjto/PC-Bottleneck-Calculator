// Truthful sitemap lastmod values for blog posts, read from each post's frontmatter
// (`updated`, falling back to `date`). English posts live in content/blog/*.mdx and
// translated posts in content/blog/<locale>/*.mdx; the file name is the URL slug.
const fs = require('node:fs');
const path = require('node:path');

function readFrontmatterDate(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const field = (name) => frontmatter.match(new RegExp(`^${name}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
  return field('updated') ?? field('date');
}

/** Returns a Map of "/<locale>/blog/<slug>" -> "YYYY-MM-DD". */
function getBlogLastmods(projectRoot) {
  const blogRoot = path.join(projectRoot, 'content', 'blog');
  const dates = new Map();
  const addDirectory = (directory, locale) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (locale === 'en') addDirectory(path.join(directory, entry.name), entry.name);
        continue;
      }
      if (!entry.name.endsWith('.mdx')) continue;
      const date = readFrontmatterDate(path.join(directory, entry.name));
      if (date) dates.set(`/${locale}/blog/${entry.name.slice(0, -'.mdx'.length)}`, date);
    }
  };
  addDirectory(blogRoot, 'en');
  return dates;
}

module.exports = { getBlogLastmods };
