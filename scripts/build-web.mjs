// Builds the website for Cloudflare Pages (or any static host) into dist/:
//   1. Expo pre-renders one HTML page per route.
//   2. This script adds sitemap.xml, robots.txt, 404.html and _headers, and removes Expo's internal pages.
// Run: npm run build:web
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://va-disability-rating.com';
const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const data = (f) => JSON.parse(readFileSync(join(root, 'src/data', f), 'utf8'));

execSync('npx expo export --platform web --clear', { cwd: root, stdio: 'inherit', env: { ...process.env, CI: '1' } });

// Expo's route index and the unrendered dynamic-route template aren't real pages.
for (const f of ['_sitemap.html', 'learn/[slug].html', 'conditions/[slug].html']) rmSync(join(dist, f), { force: true });
// Serve /learn itself rather than redirecting to /learn/ (the address in links, canonical and sitemap).
for (const dir of ['learn', 'conditions'])
  if (existsSync(join(dist, dir, 'index.html'))) renameSync(join(dist, dir, 'index.html'), join(dist, `${dir}.html`));
// Static hosts serve 404.html for unknown addresses.
if (existsSync(join(dist, '+not-found.html'))) renameSync(join(dist, '+not-found.html'), join(dist, '404.html'));

// Page speed: Expo preloads all 8 font files (~800 KB) on every page, which delays the first paint.
// Keep the preload only for the headline and body fonts, and let text show at once while fonts load.
const KEEP_PRELOAD = /Archivo_800ExtraBold|PublicSans_400Regular/;
const htmlFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);
for (const f of htmlFiles(dist)) {
  const html = readFileSync(f, 'utf8')
    .replace(/<link rel="preload" href="([^"]+\.ttf)" as="font" crossorigin="" \/>/g, (tag, href) => (KEEP_PRELOAD.test(href) ? tag : ''))
    .replace(/font-display:auto/g, 'font-display:swap');
  writeFileSync(f, html);
}

// sitemap.xml: every indexable page. Rates change each December, so lastmod follows rates.json.
const { lastUpdated } = data('rates.json');
const pages = ['/', '/increase-rating', '/conditions', '/secondary-conditions', '/back-pay', '/abroad', '/pay-rates', '/combined-ratings-table', '/learn', '/about', '/privacy', '/disclaimer', '/contact',
  ...data('content.json').guides.map((g) => `/learn/${g.slug}`),
  ...readdirSync(join(dist, 'conditions')).filter((f) => f.endsWith('.html')).map((f) => `/conditions/${f.slice(0, -5)}`)];
const missing = pages.filter((p) => !existsSync(join(dist, p === '/' ? 'index.html' : `${p.slice(1)}.html`)) && !existsSync(join(dist, p.slice(1), 'index.html')));
if (missing.length) throw new Error(`Sitemap lists pages that weren't built: ${missing.join(', ')}`);
writeFileSync(join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${lastUpdated}</lastmod></url>`).join('\n') + '\n</urlset>\n');
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

// Cloudflare Pages headers: security basics, and long caching for files whose names change every build.
writeFileSync(join(dist, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/_expo/static/*
  Cache-Control: public, max-age=31536000, immutable
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`);

console.log(`\nBuilt ${pages.length} indexable pages + 404 into dist/ (sitemap.xml, robots.txt, _headers added).`);
