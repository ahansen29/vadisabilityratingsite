// The HTML document around every pre-rendered page (web only).
import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Until the app knows the screen width it renders both headers; CSS shows the right one immediately,
// so phones never flash the desktop tabs and desktops never flash the phone menu.
const RESPONSIVE = `
@media (min-width: 760px) { [data-only="compact"] { display: none !important; } }
@media (max-width: 759.98px) { [data-only="wide"] { display: none !important; } }
body { background-color: #F2F4F7; }
@media (max-width: 599.98px) {
  [data-hero="band"] { padding-top: 18px !important; padding-bottom: 20px !important; }
  [data-hero="title"] { font-size: 38px !important; line-height: 40px !important; }
  [data-hero="lead"] { font-size: 17px !important; line-height: 25px !important; }
}
:focus-visible { outline: 3px solid #D4A23A; outline-offset: 2px; }
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#14213D" />
        {/* White flag, transparent background. */}
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="author" content="VA Disability Rating Tools, built by a U.S. veteran" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: RESPONSIVE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
