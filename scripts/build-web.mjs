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

// Extras is test-site only: Cloudflare Pages sets CF_PAGES_BRANCH, and only non-main branches (the test site) get it.
// Local builds match production unless run with EXPO_PUBLIC_EXTRAS=1.
const branch = process.env.CF_PAGES_BRANCH;
const extras = branch ? branch !== 'main' : process.env.EXPO_PUBLIC_EXTRAS === '1';
console.log(`Extras pages: ${extras ? 'on (PIN-gated)' : 'off'}${branch ? ` (branch ${branch})` : ''}`);

execSync('npx expo export --platform web --clear', { cwd: root, stdio: 'inherit', env: { ...process.env, CI: '1', EXPO_PUBLIC_EXTRAS: extras ? '1' : '0' } });

// Expo's route index and the unrendered dynamic-route template aren't real pages.
for (const f of ['_sitemap.html', 'learn/[slug].html', 'conditions/[slug].html']) rmSync(join(dist, f), { force: true });
// Without Extras, drop its pages (and the logo and brand kit pages) so the host serves 404.html there.
if (!extras) for (const f of ['extras', 'logo.html', 'brand.html']) rmSync(join(dist, f), { recursive: true, force: true });
// Serve /learn itself rather than redirecting to /learn/ (the address in links, canonical and sitemap).
for (const dir of ['learn', 'conditions', 'extras'])
  if (existsSync(join(dist, dir, 'index.html'))) renameSync(join(dist, dir, 'index.html'), join(dist, `${dir}.html`));
// Static hosts serve 404.html for unknown addresses.
if (existsSync(join(dist, '+not-found.html'))) renameSync(join(dist, '+not-found.html'), join(dist, '404.html'));

// Page speed: fonts are self-hosted woff2 declared in +html.tsx. Drop any font preloads Expo adds on its own.
const htmlFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);
// Page speed: the pre-rendered page is complete without JavaScript, so paint it first. Expo's deferred scripts
// could finish downloading before the first paint and then hold it back for 1–4 s on phones while React started.
// Instead: load and run them in order right after the first frame (or after 1 s if no frame comes, e.g. a
// background tab). Preloading them in <head> was slower: on phone connections they competed with the page and fonts.
// Links are real <a> tags, so the page works in the meantime.
const afterPaint = (srcs) => `<script>(function(){var s=${JSON.stringify(srcs)},d=0;function go(){if(d)return;d=1;s.forEach(function(u){var e=document.createElement('script');e.src=u;e.async=false;document.body.appendChild(e)})}requestAnimationFrame(function(){setTimeout(go,0)});setTimeout(go,1000)})()</script>`;
for (const f of htmlFiles(dist)) {
  let html = readFileSync(f, 'utf8')
    .replace(/<link rel="preload" href="[^"]+\.ttf" as="font" crossorigin="" \/>/g, '')
    .replace(/font-display:auto/g, 'font-display:swap');
  const srcs = [...html.matchAll(/<script src="([^"]+)" defer><\/script>/g)].map((m) => m[1]);
  if (srcs.length) {
    html = html.replace(/<script src="[^"]+" defer><\/script>/g, '').replace('</body>', afterPaint(srcs) + '</body>');
  }
  writeFileSync(f, html);
}

// sitemap.xml: every indexable page. Rates change each December, so lastmod follows rates.json.
const { lastUpdated } = data('rates.json');
// Extras stays out even on the test site: it's behind a PIN.
const pages = ['/', '/increase-rating', '/conditions', '/secondary-conditions', '/back-pay', '/abroad', '/pay-rates', `/${data('upcoming-rates.json').year}-va-disability-rates`, '/combined-ratings-table', '/learn', '/about', '/privacy', '/disclaimer', '/contact',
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
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
`);

console.log(`\nBuilt ${pages.length} indexable pages + 404 into dist/ (sitemap.xml, robots.txt, _headers added).`);
