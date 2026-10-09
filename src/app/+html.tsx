// The HTML document around every pre-rendered page (web only).
import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Until the app knows the screen width it renders both headers; CSS shows the right one immediately,
// so phones never flash the desktop tabs and desktops never flash the phone menu.
const FONT_FILES = ['Archivo-Regular', 'Archivo-Medium', 'Archivo-SemiBold', 'ArchivoExpanded-SemiBold', 'ArchivoExpanded-Bold'];

// Self-hosted Archivo cuts (latin subset, ~14 KB each). The family names match the ones native loads.
const FONTS = `
@font-face { font-family: 'Archivo-Regular'; src: url(/fonts/Archivo-Regular.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: 'Archivo-Medium'; src: url(/fonts/Archivo-Medium.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: 'Archivo-SemiBold'; src: url(/fonts/Archivo-SemiBold.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: 'ArchivoExpanded-SemiBold'; src: url(/fonts/ArchivoExpanded-SemiBold.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: 'ArchivoExpanded-Bold'; src: url(/fonts/ArchivoExpanded-Bold.woff2) format('woff2'); font-display: swap; }
`;

// Until the app knows the screen width it renders both headers; CSS shows the right one immediately,
// so phones never flash the desktop tabs and desktops never flash the phone menu.
const RESPONSIVE = `
@media (min-width: 760px) { [data-only="compact"] { display: none !important; } }
@media (max-width: 759.98px) { [data-only="wide"] { display: none !important; } }
body { background-color: #F4F1E8; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility; }
@media (max-width: 599.98px) {
  [data-hero="band"] { padding-top: 24px !important; }
  [data-hero="title"] { font-size: 30px !important; line-height: 34px !important; letter-spacing: -0.8px !important; }
  [data-hero="lead"] { font-size: 17px !important; line-height: 25px !important; }
}
:focus-visible { outline: 2px solid #2C5299; outline-offset: 3px; }
html[data-theme="dark"] :focus-visible { outline-color: #9DC0FF; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#F4F1E8" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#14284B" media="(prefers-color-scheme: dark)" />
        {/* Brand mark: the Stars & Stripes Chevrons. The favicon is the full logo, stars cut out. */}
        <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3" />
        <link rel="icon" href="/favicon.ico?v=3" sizes="48x48" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="author" content="VA Disability Rating Tools, built by a U.S. veteran" />
        {/* Preload every cut (~14 KB each) so text first paints in Archivo; a late swap reflowed the page (layout shift). */}
        {FONT_FILES.map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: FONTS }} />
        <style dangerouslySetInnerHTML={{ __html: RESPONSIVE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
