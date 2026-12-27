import { headers } from 'next/headers';

/**
 * Site locale for public pages.
 *
 * Arabic is the language of the market, so it owns the bare address: `/`,
 * `/siwa`, `/categories` are Arabic. English is the explicit alternate and
 * lives under `/en/...`. The legacy `/ar/...` prefix is retired and 308-redirects
 * to the bare path, so every Arabic URL already indexed survives the move.
 *
 * Middleware rewrites `/en/...` to the canonical route and passes the locale in
 * a request header, which keeps one route tree while giving every language a
 * real, linkable, crawlable address.
 *
 * Only the path decides the language. `Accept-Language` deliberately does not:
 * public HTML is now served from a CDN cache keyed by URL, so a response that
 * changed per visitor would be handed to the next one.
 */
export type SiteLocale = 'ar' | 'en' | 'zh';

export const SITE_LOCALES: SiteLocale[] = ['en', 'ar', 'zh'];

/** The fallback language when no host or prefix is available. */
export const DEFAULT_LOCALE: SiteLocale = 'en';

/**
 * Hostname-aware default locale:
 * - siwafy.com (Cloudflare) defaults to Arabic ('ar')
 * - siwify.com (Vercel) defaults to English ('en')
 */
export function defaultLocaleForHost(host?: string | null): SiteLocale {
  const clean = (host || '').toLowerCase().replace(/:\d+$/, '').replace(/^www\./, '');
  if (clean === 'siwafy.com' || clean.endsWith('.siwafy.com') || clean.endsWith('.workers.dev')) {
    return 'ar';
  }
  return 'en';
}

/**
 * Which language the URL itself declares, or null when it declares none.
 * Canonical and hreflang must follow the address, not the Accept-Language
 * header: a visitor negotiated into Arabic at /siwa-stay still has one URL, and
 * a canonical pointing at /ar/siwa-stay would hand that page away.
 */
export async function pathLocale(): Promise<SiteLocale | null> {
  try {
    const h = await headers();
    const v = h.get('x-siwa-locale');
    if (v === 'ar' || v === 'en' || v === 'zh') return v;
    return defaultLocaleForHost(h.get('host'));
  } catch {
    return null;
  }
}

export function localeUrl(base: string, locale: SiteLocale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const isSiwafy = base.toLowerCase().includes('siwafy.com');
  const hostDefault: SiteLocale = isSiwafy ? 'ar' : 'en';
  if (locale === hostDefault) return `${base}${clean}`;
  return `${base}/${locale}${clean === '/' ? '' : clean}`;
}

/** hreflang cluster for a page that exists in all supported languages. */
export function languageAlternates(base: string, path: string) {
  const isSiwafy = base.toLowerCase().includes('siwafy.com');
  const hostDefault: SiteLocale = isSiwafy ? 'ar' : 'en';
  return {
    en: localeUrl(base, 'en', path),
    ar: localeUrl(base, 'ar', path),
    zh: localeUrl(base, 'zh', path),
    'x-default': localeUrl(base, hostDefault, path),
  };
}
