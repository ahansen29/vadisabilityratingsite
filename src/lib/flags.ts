// Features that are only on the test site (test.vadisabilityratingsite.pages.dev), not production.
// scripts/build-web.mjs sets EXPO_PUBLIC_EXTRAS=1 for every branch except main; the dev server always shows them.
export const SHOW_EXTRAS = __DEV__ || process.env.EXPO_PUBLIC_EXTRAS === '1';

// PIN for the admin-only test pages. It lives in the page's JavaScript, so it keeps visitors out, not a determined snoop.
export const ADMIN_PIN = '3005';
