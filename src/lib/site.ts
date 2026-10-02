// Everything the site needs, bundled with the app: rates, country budgets, guide/page copy, and the engine.
// Nothing is fetched and nothing the visitor enters leaves their device.
import { useMemo } from 'react';
import abroadJson from '@/data/abroad.json';
import contentJson from '@/data/content.json';
import ratesJson from '@/data/rates.json';
import { cleanRatings, createEngine, type Country, type RatesData, type Summary } from '@/engine/engine';
import { useProfile } from './profile';

export const SITE_URL = 'https://va-disability-rating.com';
export const SITE_NAME = 'VA Disability Rating Tools';

const rates = ratesJson as RatesData;
export const engine = createEngine(rates, abroadJson.countries as Country[]);

export const meta = {
  year: rates.year,
  effectiveLabel: rates.effectiveLabel,
  colaLabel: rates.colaLabel,
  lastUpdated: rates.lastUpdated,
  lastUpdatedLabel: rates.lastUpdatedLabel,
  earliestBackPayMonth: engine.earliestBackPayMonth,
};
export const useMeta = () => meta;

// ---- guide and page copy (content.json), with {year} etc. filled in from rates.json ----
export type Block = { type: 'p' | 'h2' | 'ol' | 'ul' | 'callout' | 'todo' | 'fine'; text?: string; items?: string[] };
export type Guide = { slug: string; title: string; short: string; blurb: string; description: string; cta: { href: string; label: string }; blocks: Block[] };
export type Page = { slug: string; title: string; description: string; hero?: { eyebrow: string; title: string; lead: string } | null; blocks: Block[] };

const content: { guides: Guide[]; pages: Page[] } = JSON.parse(
  JSON.stringify(contentJson)
    .replaceAll('{year}', String(rates.year))
    .replaceAll('{effectiveLabel}', rates.effectiveLabel)
    .replaceAll('{colaLabel}', rates.colaLabel)
    .replaceAll('{lastUpdatedLabel}', rates.lastUpdatedLabel),
);
export const guides = content.guides;
export const findGuide = (slug: string) => guides.find((g) => g.slug === slug);
export const findPage = (slug: string) => content.pages.find((p) => p.slug === slug);

// ---- the visitor's numbers ----
// Ratings re-numbered 1..n so results can point back at rows by index.
export function useInputs() {
  const { profile, family } = useProfile();
  const ratings = useMemo(() => cleanRatings(profile.ratings), [profile.ratings]);
  return { ratings, family };
}

export function useSummary(): Summary {
  const { ratings, family } = useInputs();
  return useMemo(() => engine.summary(ratings, family), [ratings, family]);
}

// Structured data for a free tool page (schema.org WebApplication).
export const toolLd = (name: string, path: string, description: string) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name,
  url: SITE_URL + path,
  description,
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Any',
  isAccessibleForFree: true,
  inLanguage: 'en-US',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL + '/' },
});
