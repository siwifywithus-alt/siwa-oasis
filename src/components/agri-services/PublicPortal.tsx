import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { apiRequest, type Language, type Slide, type SocialAccount, type Unit } from './types';
import { LANGUAGE_OPTIONS, translate } from './translations';
import { AdvisoryShowcase, featureText, SectorDirectory } from './FeatureSections';
import { AGRICULTURE_SECTORS } from './agriculture-content';
import { youtubeEmbedUrl } from './youtube';
import { BrandMark } from './BrandMark';
import { brandLabel, rebrandText, siteDescription, siteTitle } from './brand';

type SocialIconName = SocialAccount['platform'] | 'whatsapp' | 'share';
const BRAND_CLICK_KEY = 'agri-services-logo-clicks';
const BRAND_CLICK_WINDOW_MS = 15_000;

function SocialIcon({ name }: { name: SocialIconName }) {
  if (name === 'facebook') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.6V3.9c-.8-.1-1.7-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3V10H7v3h3v8h3.5Z" /></svg>;
  }
  if (name === 'instagram') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.7" cy="6.5" r="1.2" fill="currentColor" /></svg>;
  }
  if (name === 'telegram') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="m21.5 4.2-3.2 15.1c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.3-8.4c.4-.4-.1-.6-.6-.3L5.7 12.7.8 11.2c-1.1-.3-1.1-1.1.2-1.6L20 2.2c.9-.3 1.7.2 1.5 2Z" /></svg>;
  }
  if (name === 'tiktok') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M19.6 7.2a6.2 6.2 0 0 1-4.1-1.5v8.1a6 6 0 1 1-5.2-5.9v3.2a2.9 2.9 0 1 0 2.1 2.8V2.5h3.1c.2 2.1 1.7 3.9 4.1 4.2v.5Z" /></svg>;
  }
  if (name === 'whatsapp') {
    return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.4 11.7a8.4 8.4 0 0 1-12.3 7.4L4 20l.8-4a8.4 8.4 0 1 1 15.6-4.3Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" /><path d="M8.3 8.1c.3-.7.6-.7.9-.7h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4-.1.6l-.5.6c-.2.2-.3.4-.1.7.3.5 1.3 1.7 2.9 2.3.4.2.6.1.8-.1l.7-.9c.2-.2.4-.2.7-.1l1.8.8c.3.1.4.2.4.4 0 .2-.1 1.2-.7 1.7-.6.5-1.3.7-2.2.5-.8-.2-1.8-.5-3.2-1.4-1.5-.9-2.5-2.1-3-2.8-.6-.8-1-1.7-1.1-2.4-.1-.7 0-1.2.2-1.6Z" fill="currentColor" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="6" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="18" cy="19" r="3" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m8.7 10.5 6.6-4m-6.6 7 6.6 4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;
}

const DEFAULT_SLIDE_COPY: Record<string, Record<Language, { title: string; subtitle: string; caption: string; ctaText: string }>> = {
  'fw-slide-1': {
    ar: {
      title: 'البذور والتربة والمياه — العملة الحقيقية الجديدة',
      subtitle: 'أصول زراعية منتجة في واحة سيوة تنمو قيمتها وتدر عائداً مستمراً',
      caption: 'رؤية بلا حدود • العملة الجديدة',
      ctaText: 'استكشف الوحدات الزراعية',
    },
    en: {
      title: 'Seeds, Soil & Water — A Real Asset',
      subtitle: 'Productive agricultural assets in Siwa Oasis with long-term value and sustainable potential.',
      caption: 'Agri Services • Real Assets',
      ctaText: 'Explore agricultural listings',
    },
    nl: {
      title: 'Zaden, bodem en water — echte activa',
      subtitle: 'Productieve landbouwactiva in de Siwa-oase met waarde op lange termijn en duurzaam potentieel.',
      caption: 'Agri Services • Echte Activa',
      ctaText: 'Bekijk landbouwpercelen',
    },
  },
  'fw-slide-2': {
    ar: {
      title: 'الخبرة الزراعية والاستشارات الميدانية',
      subtitle: 'تحليل التربة والمياه، اختيار المحاصيل، وخطط الري بالطاقة الشمسية',
      caption: 'استشارات زراعية متكاملة',
      ctaText: 'اطلب استشارة',
    },
    en: {
      title: 'Agricultural expertise and field advisory',
      subtitle: 'Soil and water assessment, crop selection, and solar-powered irrigation planning.',
      caption: 'Integrated agricultural advice',
      ctaText: 'Request advisory',
    },
    nl: {
      title: 'Landbouwexpertise en veldadvies',
      subtitle: 'Bodem- en wateranalyse, gewaskeuze en irrigatieplanning op zonne-energie.',
      caption: 'Geïntegreerd landbouwadvies',
      ctaText: 'Vraag advies aan',
    },
  },
};
const SERVICE_SLIDE_CAPTION_AR = 'خدمات واستشارات زراعية';
const SERVICE_SLIDE_CTA_AR = 'استكشف الخدمة';

function formatListingType(unit: Unit, language: Language): string {
  return translate(language, unit.listingType === 'subscription' ? 'subscription' : 'managed');
}

function formatLandForm(value: string, language: Language): string {
  const key = ['farm', 'space', 'sandy', 'sabkha', 'mixed'].includes(value) ? value : 'farm';
  return featureText(language, key);
}

function formatLegalStatus(value: string, language: Language): string {
  const keys: Record<string, string> = {
    licensed: 'licensed',
    under_licensing: 'underLegal',
    blue_contract: 'blueContract',
    freehold: 'freehold',
  };
  return featureText(language, keys[value] || value);
}

function phoneLink(value: string): string {
  return value.replace(/[^\d+]/g, '');
}

function languageFromLocation(): Language {
  const language = new URLSearchParams(window.location.search).get('lang');
  return language === 'ar' || language === 'en' || language === 'nl' ? language : 'ar';
}

function simulatorRequestFromLocation(): string {
  return new URLSearchParams(window.location.search).get('simulatorRequest')?.slice(0, 1500) || '';
}

function serviceSlugFromLocation(): string | null {
  return window.location.pathname.match(/^\/services\/([a-z0-9-]+)\/?$/)?.[1]
    || window.location.hash.match(/^#service\/([a-z0-9-]+)$/)?.[1]
    || null;
}

export interface AgriServicesPortalProps {
  businessId?: string;
  businessSlug?: string;
  businessName?: string;
  initialPhone?: string;
  initialWhatsapp?: string;
  initialLogoUrl?: string;
  initialLang?: Language;
}

export default function PublicPortal(props: AgriServicesPortalProps = {}) {
  const [language, setLanguage] = useState<Language>(() => props.initialLang || languageFromLocation());
  const [slides, setSlides] = useState<Slide[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [ytMuted, setYtMuted] = useState(true);
  const [ytCaptions, setYtCaptions] = useState(true);
  const [unitSlideIndexes, setUnitSlideIndexes] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState('all');
  const [legalFilter, setLegalFilter] = useState('all');
  const [listingFilter, setListingFilter] = useState('all');
  const [recommendedOnly, setRecommendedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [advisoryPrefill, setAdvisoryPrefill] = useState('');
  const [simulatorRequestPrefill, setSimulatorRequestPrefill] = useState(simulatorRequestFromLocation);
  const [shareMessage, setShareMessage] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const unitPageTouchStart = useRef<{ x: number; y: number } | null>(null);
  const [unlocked, setUnlocked] = useState<{ coordinates: string | null; contactPhone: string | null } | null>(null);
  const [accessError, setAccessError] = useState('');
  const [requestType, setRequestType] = useState<'intake' | 'advisory'>(() => simulatorRequestFromLocation() ? 'advisory' : 'intake');
  const [submitting, setSubmitting] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestError, setRequestError] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [contractRoom, setContractRoom] = useState<Record<string, unknown> | null>(null);
  const [roomError, setRoomError] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeServicePage, setActiveServicePage] = useState(() => serviceSlugFromLocation() !== null);
  const brandClicks = useRef({ count: 0, lastClickAt: 0 });
  const t = (key: string) => translate(language, key);
  const isRtl = language === 'ar';
  const sectionHref = (section: string) => window.location.pathname === '/'
    ? `#${section}`
    : `/?lang=${language}#${section}`;

  function handleBrandClick(event: MouseEvent<HTMLAnchorElement>) {
    const now = Date.now();
    let previous = brandClicks.current;
    try {
      const saved = window.sessionStorage.getItem(BRAND_CLICK_KEY);
      if (saved) {
        const [savedCount, savedAt] = saved.split(':').map(Number);
        if (Number.isInteger(savedCount) && savedCount > 0 && now >= savedAt && now - savedAt <= BRAND_CLICK_WINDOW_MS) {
          previous = { count: savedCount, lastClickAt: savedAt };
        }
      }
    } catch {
      // The in-memory counter still works if session storage is unavailable.
    }
    const count = now - previous.lastClickAt <= BRAND_CLICK_WINDOW_MS ? previous.count + 1 : 1;
    brandClicks.current = { count, lastClickAt: now };
    if (count === 5) {
      event.preventDefault();
      brandClicks.current = { count: 0, lastClickAt: 0 };
      try {
        window.sessionStorage.removeItem(BRAND_CLICK_KEY);
      } catch {
        // Navigation should still work if session storage is unavailable.
      }
      window.location.assign(`/admin?lang=${language}`);
      return;
    }
    try {
      window.sessionStorage.setItem(BRAND_CLICK_KEY, `${count}:${now}`);
    } catch {
      // The in-memory counter still works if session storage is unavailable.
    }
  }

  function changeLanguage(value: string) {
    if (value !== 'ar' && value !== 'en' && value !== 'nl') return;
    setLanguage(value);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', value);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }

  useEffect(() => {
    const syncServicePage = () => setActiveServicePage(serviceSlugFromLocation() !== null);
    window.addEventListener('hashchange', syncServicePage);
    window.addEventListener('popstate', syncServicePage);
    return () => {
      window.removeEventListener('hashchange', syncServicePage);
      window.removeEventListener('popstate', syncServicePage);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [language, isRtl]);

  useEffect(() => {
    if (!simulatorRequestPrefill) return;
    requestAnimationFrame(() => document.getElementById('contact')?.scrollIntoView({ block: 'start' }));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiRequest<{ slides: Slide[] }>('/api/slides'),
      apiRequest<{ units: Unit[] }>('/api/units'),
      apiRequest<{ accounts: SocialAccount[] }>('/api/social-accounts'),
    ]).then(([slideData, unitData, socialAccountData]) => {
      if (!active) return;
      setSlides(slideData.slides);
      setUnits(unitData.units);
      setSocialAccounts(socialAccountData.accounts);
      setLoadError('');
    }).catch((error: unknown) => {
      if (!active) return;
      setLoadError(error instanceof Error ? error.message : t('loadError'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => setSlideIndex((current) => (current + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    const syncUnitHash = () => {
      const pathMatch = window.location.pathname.match(/^\/units\/([^/]+)\/?$/);
      const hashMatch = window.location.hash.match(/^#unit\/(.+)$/);
      const slug = pathMatch ? decodeURIComponent(pathMatch[1]) : hashMatch ? decodeURIComponent(hashMatch[1]) : null;
      if (!slug) {
        setSelectedUnit(null);
        return;
      }
      const match = units.find((unit) => unit.slug === slug);
      if (match) {
        setSelectedUnit(match);
        return;
      }
      let active = true;
      apiRequest<{ unit: Unit }>(`/api/units/${encodeURIComponent(slug)}`)
        .then((result) => {
          if (active) setSelectedUnit(result.unit);
        })
        .catch(() => {
          if (active) setSelectedUnit(null);
        });
      return () => { active = false; };
    };
    syncUnitHash();
    window.addEventListener('hashchange', syncUnitHash);
    window.addEventListener('popstate', syncUnitHash);
    return () => {
      window.removeEventListener('hashchange', syncUnitHash);
      window.removeEventListener('popstate', syncUnitHash);
    };
  }, [units]);

  useEffect(() => {
    const serviceSlug = serviceSlugFromLocation();
    const service = AGRICULTURE_SECTORS.find((item) => item.id === serviceSlug);
    const unitPage = window.location.pathname.match(/^\/units\/([^/]+)\/?$/);
    const serviceTitleSuffix = language === 'ar'
      ? 'الخدمات الزراعية في سيوة'
      : language === 'nl'
        ? 'Landbouwdiensten in Siwa'
        : 'Agricultural services in Siwa';
    const listingTitleSuffix = language === 'ar'
      ? 'وحدة زراعية في سيوة'
      : language === 'nl'
        ? 'Landbouwobject in Siwa'
        : 'Agricultural listing in Siwa';
    const title = selectedUnit && unitPage
      ? rebrandText(`${selectedUnit.title} | ${listingTitleSuffix} | Farmawi`, language)
      : service
        ? rebrandText(`${service.title[language]} | ${serviceTitleSuffix} | Farmawi`, language)
        : siteTitle(language, language === 'ar'
          ? 'فرماوي | أراضٍ واستثمار زراعي في واحة سيوة'
          : language === 'nl'
            ? 'Farmawi | Landbouwgrond en investeren in de Siwa-oase'
            : 'Farmawi | Agricultural land and investment in Siwa Oasis');
    const description = selectedUnit && unitPage
      ? `${selectedUnit.title} — ${selectedUnit.location}. ${selectedUnit.current.desc}`.trim()
      : service
        ? `${service.description[language]} Siwa Oasis, Egypt.`
        : siteDescription(language, language === 'ar'
          ? 'اكتشف الأراضي والمزارع والخدمات الزراعية في واحة سيوة، مصر. قارن سيناريوهات المشروع واطلب تفاصيل ميدانية.'
          : language === 'nl'
            ? 'Ontdek landbouwgrond, boerderijen en diensten in de Siwa-oase, Egypte. Vergelijk projectscenario’s en vraag advies op locatie aan.'
            : 'Explore agricultural land, farms and services in Siwa Oasis, Egypt. Compare project scenarios and request field guidance.');

    document.title = title;
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = content;
    };
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:locale"]', 'property', 'og:locale', language === 'ar' ? 'ar_EG' : language === 'nl' ? 'nl_NL' : 'en_GB');
    document.head.querySelectorAll('meta[property="og:locale:alternate"]').forEach((element) => element.remove());
    ([
      ['ar', 'ar_EG'],
      ['en', 'en_GB'],
      ['nl', 'nl_NL'],
    ] as const).filter(([code]) => code !== language).forEach(([, locale]) => {
      setMeta(`meta[property="og:locale:alternate"][content="${locale}"]`, 'property', 'og:locale:alternate', locale);
    });
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    const pageUrl = new URL(window.location.pathname, window.location.origin);
    pageUrl.searchParams.set('lang', language);
    const canonicalUrl = pageUrl.toString();
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

    const localizedLinks: Array<[string, Language | 'en-default']> = [
      ['en', 'en'],
      ['nl-NL', 'nl'],
      ['ar-EG', 'ar'],
      ['x-default', 'en-default'],
    ];
    localizedLinks.forEach(([locale, targetLanguage]) => {
      let link = document.head.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${locale}"]`);
      if (!link) {
        link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = locale;
        document.head.appendChild(link);
      }
      const alternateUrl = new URL(window.location.pathname, window.location.origin);
      alternateUrl.searchParams.set('lang', targetLanguage === 'en-default' ? 'en' : targetLanguage);
      link.href = alternateUrl.toString();
    });

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: title,
      description,
      url: canonicalUrl,
      inLanguage: language,
      publisher: {
        '@type': 'Organization',
        name: rebrandText('Farmawi', language),
        url: window.location.origin,
      },
      ...(service ? {
        about: {
          '@type': 'Service',
          name: service.title[language],
          description: service.description[language],
          areaServed: { '@type': 'Place', name: 'Siwa Oasis, Egypt' },
        },
      } : {}),
    };
    let structuredDataScript = document.getElementById('page-structured-data') as HTMLScriptElement | null;
    if (!structuredDataScript) {
      structuredDataScript = document.createElement('script');
      structuredDataScript.id = 'page-structured-data';
      structuredDataScript.type = 'application/ld+json';
      document.head.appendChild(structuredDataScript);
    }
    structuredDataScript.textContent = JSON.stringify(structuredData);
  }, [activeServicePage, language, selectedUnit]);

  const displaySlides = useMemo(() => slides
    .filter((slide) => !slide.ctaLink?.startsWith('/simulator') &&
      slide.ctaLink !== '#simulator' &&
      slide.id !== 'fw-slide-3' &&
      slide.id !== 'fw-slide-4')
    .map((slide) => {
    const localizedSlide = slide;
    const service = AGRICULTURE_SECTORS.find((sector) => slide.id === `fw-service-${sector.id}`);
    if (service) {
      const servicePath = `/services/${service.id}`;
      return {
        ...localizedSlide,
        title: slide.title === service.title.ar ? service.title[language] : slide.title,
        subtitle: slide.subtitle === service.description.ar ? service.description[language] : slide.subtitle,
        caption: slide.caption === SERVICE_SLIDE_CAPTION_AR ? translate(language, 'serviceCarouselEyebrow') : slide.caption,
        ctaText: slide.ctaText === SERVICE_SLIDE_CTA_AR ? featureText(language, 'openService') : slide.ctaText,
        ctaLink: slide.ctaLink === servicePath ? `${servicePath}?lang=${language}` : slide.ctaLink,
      };
    }
    const translations = DEFAULT_SLIDE_COPY[slide.id];
    const arabicDefault = translations?.ar;
    const localized = translations?.[language];
    if (!arabicDefault || !localized) return localizedSlide;
    return {
      ...localizedSlide,
      title: slide.title === arabicDefault.title ? localized.title : slide.title,
      subtitle: slide.subtitle === arabicDefault.subtitle ? localized.subtitle : slide.subtitle,
      caption: slide.caption === arabicDefault.caption ? localized.caption : slide.caption,
      ctaText: slide.ctaText === arabicDefault.ctaText ? localized.ctaText : slide.ctaText,
    };
  }), [language, slides]);
  const activeSlide = displaySlides[slideIndex] || null;
  const visibleUnits = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return units.filter((unit) => {
      if (query && !`${unit.title} ${unit.location}`.toLocaleLowerCase().includes(query)) return false;
      if (filter !== 'all' && unit.landForm !== filter) return false;
      if (legalFilter !== 'all' && unit.legalStatus !== legalFilter) return false;
      if (listingFilter !== 'all' && unit.listingType !== listingFilter) return false;
      if (recommendedOnly && !unit.isRecommended) return false;
      return true;
    });
  }, [filter, legalFilter, listingFilter, recommendedOnly, search, units]);
  const stats = useMemo(() => ({
    total: units.length,
    verified: units.filter((unit) => unit.isRecommended).length,
    managed: units.filter((unit) => unit.listingType === 'managed').length,
    direct: units.filter((unit) => unit.listingType === 'subscription').length,
  }), [units]);
  const listingContactPhone = selectedUnit
    ? unlocked?.contactPhone
      || (selectedUnit.listingType === 'subscription' && selectedUnit.showContactButton ? selectedUnit.contactPhone : null)
    : null;
  const listingWhatsAppPhone = listingContactPhone?.trim().startsWith('+')
    ? listingContactPhone.replace(/\D/g, '')
    : null;
  const currentUnitSlide = (unit: Unit) => Math.min(unitSlideIndexes[unit.id] || 0, Math.max(0, unit.media.length - 1));

  function setUnitSlide(unit: Unit, index: number) {
    setUnitSlideIndexes((current) => ({ ...current, [unit.id]: index }));
  }

  function moveUnitSlide(unit: Unit, offset: number) {
    if (unit.media.length < 2) return;
    setUnitSlide(unit, (currentUnitSlide(unit) + offset + unit.media.length) % unit.media.length);
  }

  function openUnit(unit: Unit) {
    setSelectedUnit(unit);
    setAccessCode('');
    setUnlocked(null);
    setAccessError('');
    window.history.pushState(null, '', `/units/${encodeURIComponent(unit.slug)}?lang=${language}`);
  }

  function closeUnit() {
    setSelectedUnit(null);
    if (window.location.pathname.startsWith('/units/') || window.location.hash.startsWith('#unit/')) {
      window.history.replaceState(null, '', `/?lang=${language}`);
    }
  }

  async function shareCurrentPage() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: t('brand'), url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareMessage(featureText(language, 'shareCopied'));
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setShareMessage(featureText(language, 'shareError'));
    }
  }

  async function shareSelectedUnit() {
    if (!selectedUnit) return;
    const url = `${window.location.origin}/units/${encodeURIComponent(selectedUnit.slug)}?lang=${language}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: selectedUnit.title, text: selectedUnit.location, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareMessage(featureText(language, 'shareCopied'));
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setShareMessage(featureText(language, 'shareError'));
    }
  }

  function requestStudy(summary: string) {
    setAdvisoryPrefill(summary);
    document.getElementById('advisory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function verifyAccessCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedUnit) return;
    setAccessError('');
    try {
      const result = await apiRequest<{ coordinates: string | null; contactPhone: string | null }>('/api/otk/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: accessCode, unitSlug: selectedUnit.slug }),
      });
      setUnlocked(result);
    } catch (error) {
      setAccessError(error instanceof Error ? error.message : t('loadError'));
    }
  }

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setRequestError('');
    setRequestMessage('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const result = await apiRequest<{ refCode: string }>('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestType,
          ownerName: form.get('ownerName'),
          contact: form.get('contact'),
          location: form.get('location'),
          area: form.get('area'),
          notes: form.get('notes'),
          unitSlug: selectedUnit?.slug || '',
          whatsappOptIn: form.get('whatsappOptIn') === 'on',
          consentLanguage: language,
        }),
      });
      setRequestMessage(`${t('requestSent')} ${result.refCode}`);
      formElement.reset();
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : t('loadError'));
    } finally {
      setSubmitting(false);
    }
  }

  async function openContractRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRoomError('');
    setContractRoom(null);
    try {
      const result = await apiRequest<{ contract: Record<string, unknown> }>('/api/contracts/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: roomCode }),
      });
      setContractRoom(result.contract);
    } catch (error) {
      setRoomError(error instanceof Error ? error.message : t('loadError'));
    }
  }

  const unitPageMatch = window.location.pathname.match(/^\/units\/([^/]+)\/?$/);
  const unitPageSlug = unitPageMatch ? decodeURIComponent(unitPageMatch[1]) : null;

  if (unitPageSlug) {
    if (loading) {
      return (
        <main className="portal unit-page-shell" dir={isRtl ? 'rtl' : 'ltr'}>
          <header className="site-header">
            <a className="brand" href={sectionHref('home')} aria-label={t('brand')}><BrandMark /><span><strong>{t('brand')}</strong><small>{t('tagline')}</small></span></a>
          </header>
          <section className="unit-page-state"><p className="notice">{t('loading')}</p></section>
        </main>
      );
    }

    if (!selectedUnit) {
      return (
        <main className="portal unit-page-shell" dir={isRtl ? 'rtl' : 'ltr'}>
          <header className="site-header">
            <a className="brand" href={sectionHref('home')} aria-label={t('brand')}><BrandMark /><span><strong>{t('brand')}</strong><small>{t('tagline')}</small></span></a>
          </header>
          <section className="unit-page-state">
            <p className="notice notice-error" role="alert">{t('noListings')}</p>
            <a className="button button-primary" href={`/?lang=${language}#catalog`}>{t('listings')}</a>
          </section>
        </main>
      );
    }

    const pageWhatsAppPhone = listingWhatsAppPhone;
    return (
      <main className="portal unit-page-shell" dir={isRtl ? 'rtl' : 'ltr'}>
        <header className="site-header">
          <a className="brand" href={sectionHref('home')} aria-label={t('brand')}><BrandMark /><span><strong>{t('brand')}</strong><small>{t('tagline')}</small></span></a>
          <div className="header-actions">
            <label className="language-picker">
              <span className="sr-only">Language</span>
              <select value={language} onChange={(event) => changeLanguage(event.target.value)}>
                {LANGUAGE_OPTIONS.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}
              </select>
            </label>
          </div>
        </header>
        <article className="unit-page section-wrap">
          <nav className="unit-page-breadcrumb" aria-label={t('listings')}>
            <a href={`/?lang=${language}#catalog`}>← {t('listings')}</a>
          </nav>
          <div className="unit-page-heading">
            <div>
              <span className="eyebrow eyebrow-green">{selectedUnit.location}</span>
              <h1>{selectedUnit.title}</h1>
              <p>{selectedUnit.statusLabel || selectedUnit.current.desc}</p>
            </div>
            <button className="button button-outline" type="button" onClick={() => void shareSelectedUnit()}>{t('share')}</button>
          </div>
          {shareMessage && <p className="notice notice-success" role="status">{shareMessage}</p>}
          <div className="unit-page-layout">
            <div
              className="unit-page-media"
              role="group"
              aria-roledescription="carousel"
              aria-label={`${selectedUnit.title} — ${t('unitPhoto')}`}
              onTouchStart={(event) => {
                const touch = event.touches[0];
                if (touch) unitPageTouchStart.current = { x: touch.clientX, y: touch.clientY };
              }}
              onTouchEnd={(event) => {
                const start = unitPageTouchStart.current;
                unitPageTouchStart.current = null;
                const touch = event.changedTouches[0];
                if (!start || !touch || selectedUnit.media.length < 2) return;
                const deltaX = touch.clientX - start.x;
                const deltaY = touch.clientY - start.y;
                if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
                  moveUnitSlide(selectedUnit, deltaX > 0 ? -1 : 1);
                }
              }}
            >
              {selectedUnit.media[currentUnitSlide(selectedUnit)]?.src
                ? <img src={selectedUnit.media[currentUnitSlide(selectedUnit)].src} alt={selectedUnit.media[currentUnitSlide(selectedUnit)].label || selectedUnit.title} />
                : <div className="listing-image-placeholder" role="img" aria-label={t('noPhotos')} />}
              {selectedUnit.media.length > 1 && (
                <div className="unit-page-media-controls">
                  <button type="button" onClick={() => moveUnitSlide(selectedUnit, -1)} aria-label={`${featureText(language, 'previousSlide')}: ${selectedUnit.title}`}>‹</button>
                  <span>{currentUnitSlide(selectedUnit) + 1} / {selectedUnit.media.length}</span>
                  <button type="button" onClick={() => moveUnitSlide(selectedUnit, 1)} aria-label={`${featureText(language, 'nextSlide')}: ${selectedUnit.title}`}>›</button>
                </div>
              )}
              {selectedUnit.media.length > 1 && (
                <div className="unit-page-media-dots" role="group" aria-label={selectedUnit.title}>
                  {selectedUnit.media.map((item, index) => (
                    <button
                      key={`${item.src}-${index}`}
                      type="button"
                      className={index === currentUnitSlide(selectedUnit) ? 'active' : ''}
                      aria-label={`${featureText(language, 'unitPhoto')} ${index + 1}: ${selectedUnit.title}`}
                      aria-current={index === currentUnitSlide(selectedUnit) ? 'step' : undefined}
                      onClick={() => setUnitSlide(selectedUnit, index)}
                    />
                  ))}
                </div>
              )}
            </div>
            <aside className="unit-page-summary">
              <div className="detail-list">
                <p><strong>{t('land')}:</strong> {formatLandForm(selectedUnit.landForm, language)}</p>
                <p><strong>{t('legal')}:</strong> {formatLegalStatus(selectedUnit.legalStatus, language)}</p>
                <p><strong>{t('soil')}:</strong> {selectedUnit.soilType || '—'}</p>
              </div>
              {listingContactPhone && (
                <div className="listing-contact-actions">
                  {pageWhatsAppPhone && <a className="button button-primary listing-whatsapp" href={`https://wa.me/${pageWhatsAppPhone}?text=${encodeURIComponent(`${t('brand')} — ${selectedUnit.title}`)}`} target="_blank" rel="noreferrer">{t('whatsapp')}</a>}
                  <a className="button button-outline" href={`tel:${phoneLink(listingContactPhone)}`}>{t('callNow')}</a>
                </div>
              )}
              {selectedUnit.listingType === 'managed' && (
                <div className="protected-details">
                  {!unlocked ? (
                    <>
                      <p>{t('protected')}</p>
                      <form className="inline-form" onSubmit={verifyAccessCode}>
                        <input value={accessCode} onChange={(event) => setAccessCode(event.target.value)} placeholder={t('accessCode')} aria-label={t('accessCode')} />
                        <button className="button button-primary" type="submit">{t('verifyCode')}</button>
                      </form>
                      {accessError && <p className="form-error" role="alert">{accessError}</p>}
                    </>
                  ) : (
                    <>
                      <p className="notice notice-success">{t('codeVerified')}</p>
                      {unlocked.coordinates && <p><strong>{featureText(language, 'coordinates')}:</strong> {unlocked.coordinates}</p>}
                    </>
                  )}
                </div>
              )}
            </aside>
          </div>
          <div className="unit-page-details">
            <section><h2>{t('current')}</h2><p>{selectedUnit.current.desc || '—'}</p></section>
            <section><h2>{t('vision')}</h2><p>{selectedUnit.vision.desc || '—'}</p></section>
          </div>
          <a className="button button-primary unit-page-contact" href={`/?lang=${language}&unit=${encodeURIComponent(selectedUnit.slug)}#contact`}>{t('advisory')}</a>
        </article>
        <footer className="site-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <span>{props.businessName ? `${props.businessName} — ${t('footer')}` : t('footer')}</span>
          <a href="/vendor" style={{ color: '#e6eadf', textDecoration: 'none', fontWeight: 700, padding: '6px 12px', border: '1px solid rgba(230,234,223,0.35)', borderRadius: '999px' }}>{t('adminPortal')}</a>
        </footer>
      </main>
    );
  }

  return (
    <main className="portal" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="site-header">
        <a className="brand" href={sectionHref('home')} aria-label={t('brand')} onClick={handleBrandClick}>
          <BrandMark />
          <span><strong>{t('brand')}</strong><small>{t('tagline')}</small></span>
        </a>
        <nav id="primary-navigation" className={`main-nav${mobileNavOpen ? ' is-open' : ''}`} aria-label={t('home')}>
          <a href={sectionHref('home')} onClick={() => setMobileNavOpen(false)}>{t('home')}</a>
          <a href={sectionHref('catalog')} onClick={() => setMobileNavOpen(false)}>{t('listings')}</a>
          <a href={`/simulator?lang=${language}`} onClick={() => setMobileNavOpen(false)}>{t('simulatorNav')}</a>
          <a href={sectionHref('sectors')} onClick={() => setMobileNavOpen(false)}>{featureText(language, 'sectors')}</a>
          <a href={sectionHref('contact')} onClick={() => setMobileNavOpen(false)}>{t('advisory')}</a>
        </nav>
        <div className="header-actions">
          <label className="language-picker">
            <span className="sr-only">Language</span>
            <select value={language} onChange={(event) => changeLanguage(event.target.value)}>
              {LANGUAGE_OPTIONS.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}
            </select>
          </label>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-expanded={mobileNavOpen}
            aria-controls="primary-navigation"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {featureText(language, mobileNavOpen ? 'closeMenu' : 'openMenu')}
          </button>
        </div>
      </header>

      <nav className="social-rail" aria-label={t('socialLinks')}>
        {socialAccounts.map((account) => {
          return (
            <a
              className={`social-profile social-profile-${account.platform}`}
              key={account.id}
              href={account.profileUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${t('visitSocialProfile')}: ${account.platform} · ${account.label}`}
              title={`${t('visitSocialProfile')}: ${account.platform} · ${account.label}`}
            ><SocialIcon name={account.platform} /></a>
          );
        })}
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
          target="_blank"
          rel="noreferrer"
          aria-label={t('shareFacebook')}
          title={t('shareFacebook')}
        ><SocialIcon name="facebook" /></a>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${t('brand')} ${window.location.href}`)}`}
          target="_blank"
          rel="noreferrer"
          aria-label={t('shareWhatsApp')}
          title={t('shareWhatsApp')}
        ><SocialIcon name="whatsapp" /></a>
        <button className="social-share" type="button" onClick={() => void shareCurrentPage()} aria-label={featureText(language, 'share')} title={featureText(language, 'share')}><SocialIcon name="share" /></button>
      </nav>

      {activeServicePage ? (
        <SectorDirectory language={language} />
      ) : (
        <>
      <section id="home" className="hero">
        <a
          className="hero-slide-link"
          href={activeSlide?.ctaLink || '#catalog'}
          aria-label={activeSlide?.ctaText || activeSlide?.title || t('explore')}
        >
          {activeSlide?.type === 'youtube' ? (
            <iframe
              key={`${activeSlide.id}-${ytMuted ? 'm' : 'u'}-${ytCaptions ? 'cc' : 'nocc'}-${language}`}
              className="hero-media"
              src={youtubeEmbedUrl(activeSlide.mediaUrl, { autoplay: true, mute: ytMuted, captions: ytCaptions, lang: language })}
              title={activeSlide.title}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : activeSlide?.mediaUrl ? (
            <img className="hero-media" src={activeSlide.mediaUrl} alt="" />
          ) : (
            <div className="hero-media hero-placeholder" />
          )}
          <div className="hero-shade" style={{ opacity: activeSlide?.overlayOpacity ?? 0.5 }} />
          <div className="hero-copy">
            <span className="eyebrow">{activeSlide?.caption || t('brand')}</span>
            <h1>{activeSlide?.title || t('brand')}</h1>
            <p>{activeSlide?.subtitle || t('tagline')}</p>
            <span className="button button-light">
              {activeSlide?.ctaText || t('explore')}
            </span>
          </div>
        </a>
        {(slides.length > 1 || activeSlide?.type === 'youtube') && (
          <div className="hero-controls" aria-label="Carousel controls">
            {activeSlide?.type === 'youtube' && (
              <>
                <button
                  type="button"
                  onClick={() => setYtCaptions((prev) => !prev)}
                  aria-label="Toggle YouTube captions"
                  title={ytCaptions ? 'CC On' : 'CC Off'}
                  style={{ fontWeight: 800, fontSize: '12px', opacity: ytCaptions ? 1 : 0.65 }}
                >
                  CC
                </button>
                <button
                  type="button"
                  onClick={() => setYtMuted((prev) => !prev)}
                  aria-label={ytMuted ? 'Unmute video' : 'Mute video'}
                  title={ytMuted ? 'Unmute' : 'Mute'}
                >
                  {ytMuted ? '🔇' : '🔊'}
                </button>
              </>
            )}
            {slides.length > 1 && (
              <>
                <button type="button" onClick={() => setSlideIndex((slideIndex + slides.length - 1) % slides.length)} aria-label="Previous slide">‹</button>
                <span>{slideIndex + 1} / {slides.length}</span>
                <button type="button" onClick={() => setSlideIndex((slideIndex + 1) % slides.length)} aria-label="Next slide">›</button>
              </>
            )}
          </div>
        )}
      </section>

      <section className="intro section-wrap">
        <div>
          <span className="eyebrow eyebrow-green">{t('brand')}</span>
          <h2>{t('listingsTitle')}</h2>
          <p>{t('listingsLead')}</p>
        </div>
        <div className="intro-actions">
          <a className="button button-primary" href="#catalog">{t('explore')}</a>
          <a className="text-link" href="#contact">{t('requestAdvisory')} <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="stats-strip section-wrap" aria-label={featureText(language, 'assets')}>
        {[
          ['assets', stats.total],
          ['verified', stats.verified],
          ['brokerage', stats.managed],
          ['direct', stats.direct],
        ].map(([label, value]) => (
          <article className="stat-card" key={label}>
            <span>{featureText(language, String(label))}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section id="catalog" className="catalog section-wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow eyebrow-green">{brandLabel(language)} • SIWA</span>
            <h2>{t('listings')}</h2>
          </div>
        </div>
        <div className="catalog-filters">
          <label>{featureText(language, 'search')}<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <label>{featureText(language, 'land')}
            <select value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">{featureText(language, 'allLand')}</option>
              {['farm', 'space', 'sandy', 'sabkha', 'mixed'].map((value) => <option value={value} key={value}>{formatLandForm(value, language)}</option>)}
            </select>
          </label>
          <label>{featureText(language, 'legalFilter')}
            <select value={legalFilter} onChange={(event) => setLegalFilter(event.target.value)}>
              <option value="all">{featureText(language, 'allLegal')}</option>
              {[
                ['licensed', 'licensed'],
                ['under_licensing', 'underLegal'],
                ['blue_contract', 'blueContract'],
                ['freehold', 'freehold'],
              ].map(([value, key]) => <option value={value} key={value}>{featureText(language, key)}</option>)}
            </select>
          </label>
          <label>{featureText(language, 'offer')}
            <select value={listingFilter} onChange={(event) => setListingFilter(event.target.value)}>
              <option value="all">{featureText(language, 'allOffers')}</option>
              <option value="managed">{featureText(language, 'managed')}</option>
              <option value="subscription">{featureText(language, 'subscription')}</option>
            </select>
          </label>
          <label className="filter-checkbox"><input type="checkbox" checked={recommendedOnly} onChange={(event) => setRecommendedOnly(event.target.checked)} />{featureText(language, 'verifiedOnly')}</label>
          <button className="button button-outline button-small" type="button" onClick={() => {
            setSearch('');
            setFilter('all');
            setLegalFilter('all');
            setListingFilter('all');
            setRecommendedOnly(false);
          }}>{featureText(language, 'reset')}</button>
        </div>
        <p className="listing-count" aria-live="polite">{visibleUnits.length} / {units.length}</p>
        {loading && <p className="notice">{t('loading')}</p>}
        {loadError && <p className="notice notice-error" role="alert">{loadError || t('loadError')}</p>}
        {!loading && !loadError && visibleUnits.length === 0 && <p className="notice">{t('noListings')}</p>}
        <div className="listing-grid">
          {visibleUnits.map((unit) => (
            <article className="listing-card" key={unit.id}>
              <div className="listing-image">
                {unit.media[currentUnitSlide(unit)]?.src
                  ? <img src={unit.media[currentUnitSlide(unit)].src} alt={unit.media[currentUnitSlide(unit)].label || unit.title} loading="lazy" />
                  : <div className="listing-image-placeholder" aria-hidden="true" />}
                {unit.media.length > 1 && (
                  <>
                    <button className="unit-carousel-arrow unit-carousel-prev" type="button" onClick={() => moveUnitSlide(unit, -1)} aria-label={`${featureText(language, 'previousSlide')}: ${unit.title}`}>‹</button>
                    <span className="unit-carousel-count" aria-live="polite">{currentUnitSlide(unit) + 1} / {unit.media.length}</span>
                    <button className="unit-carousel-arrow unit-carousel-next" type="button" onClick={() => moveUnitSlide(unit, 1)} aria-label={`${featureText(language, 'nextSlide')}: ${unit.title}`}>›</button>
                    <div className="unit-carousel-dots" aria-label={unit.title}>
                      {unit.media.map((item, index) => (
                        <button
                          key={`${item.src}-${index}`}
                          type="button"
                          className={index === currentUnitSlide(unit) ? 'active' : ''}
                          aria-label={`${featureText(language, 'unitPhoto')} ${index + 1}: ${unit.title}`}
                          aria-current={index === currentUnitSlide(unit) ? 'step' : undefined}
                          onClick={() => setUnitSlide(unit, index)}
                        />
                      ))}
                    </div>
                  </>
                )}
                <span className="listing-kind">{formatListingType(unit, language)}</span>
                {unit.isRecommended && <span className="recommended-badge">{t('recommended')}</span>}
              </div>
              <div className="listing-body">
                <div className="listing-meta"><span>{unit.location}</span><span>{formatLandForm(unit.landForm, language)}</span></div>
                <h3>{unit.title}</h3>
                <p>{unit.current.desc || unit.statusLabel || t('pending')}</p>
                <p className="listing-legal"><strong>{t('legal')}:</strong> {formatLegalStatus(unit.legalStatus, language)}</p>
                <a
                  className="button button-outline"
                  href={`/units/${encodeURIComponent(unit.slug)}?lang=${language}`}
                  onClick={(event) => {
                    event.preventDefault();
                    openUnit(unit);
                  }}
                >{t('details')}</a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="services-band">
        <div className="section-wrap service-grid">
          {AGRICULTURE_SECTORS.filter((sector) => ['soil-water', 'farm-development', 'farm-operations'].includes(sector.id)).map((sector) => {
            const number = String(AGRICULTURE_SECTORS.indexOf(sector) + 1).padStart(2, '0');
            return (
              <a className="service-highlight" href={`/services/${sector.id}?lang=${language}`} key={sector.id}>
                <span className="service-icon">{number}</span>
                <h3>{sector.title[language]}</h3>
                <p>{sector.description[language]}</p>
                <span className="text-link">{t('details')} <span aria-hidden="true">↗</span></span>
              </a>
            );
          })}
        </div>
      </section>

      <SectorDirectory language={language} />
      <AdvisoryShowcase language={language} prefill={advisoryPrefill} />

      <section id="contact" className="contact-section section-wrap">
        <div className="contact-copy">
          <span className="eyebrow eyebrow-green">{t('advisory')}</span>
          <h2>{t('contactForm')}</h2>
          <p>{t('contactLead')}</p>
          <form className="contract-form" onSubmit={openContractRoom}>
            <label>{t('contractCode')}<input value={roomCode} onChange={(event) => setRoomCode(event.target.value)} maxLength={64} /></label>
            <button className="button button-outline" type="submit">{t('openRoom')}</button>
          </form>
          {roomError && <p className="form-error" role="alert">{roomError}</p>}
          {contractRoom && <pre className="contract-result">{JSON.stringify(contractRoom, null, 2)}</pre>}
        </div>
        <form className="request-form" onSubmit={submitRequest}>
          <p>{t('contactLead')}</p>
          <label>{t('requestType')}
            <select value={requestType} onChange={(event) => setRequestType(event.target.value as 'intake' | 'advisory')}>
              <option value="intake">{t('landInquiry')}</option>
              <option value="advisory">{t('advisoryRequest')}</option>
            </select>
          </label>
          <div className="form-row">
            <label>{t('name')}<input name="ownerName" required minLength={2} maxLength={160} /></label>
            <label>{t('phone')}<input name="contact" required minLength={5} maxLength={160} /></label>
          </div>
          <div className="form-row">
            <label>{t('location')}<input name="location" maxLength={200} /></label>
            <label>{t('area')}<input name="area" maxLength={80} /></label>
          </div>
          <label>{t('notes')}<textarea name="notes" rows={4} maxLength={1500} value={simulatorRequestPrefill} onChange={(event) => setSimulatorRequestPrefill(event.target.value)} /></label>
          <label className="consent-checkbox">
            <input name="whatsappOptIn" type="checkbox" required />
            <span>{language === 'ar'
              ? 'أوافق على التواصل معي عبر واتساب بشأن هذا الطلب والخدمات ذات الصلة.'
              : 'I agree to be contacted via WhatsApp about this request and related services.'}</span>
          </label>
          {requestError && <p className="form-error" role="alert">{requestError}</p>}
          {requestMessage && <p className="form-success" role="status">{requestMessage}</p>}
          <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? t('sending') : t('send')}</button>
        </form>
      </section>

        </>
      )}

      <footer className="site-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <span>{props.businessName ? `${props.businessName} — ${t('footer')}` : t('footer')}</span>
        <a href="/vendor" style={{ color: '#e6eadf', textDecoration: 'none', fontWeight: 700, padding: '6px 12px', border: '1px solid rgba(230,234,223,0.35)', borderRadius: '999px' }}>{t('adminPortal')}</a>
      </footer>

      {selectedUnit && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeUnit();
        }}>
          <section className="unit-modal" role="dialog" aria-modal="true" aria-labelledby="unit-dialog-title">
            <button className="modal-close" type="button" onClick={closeUnit} aria-label={t('cancel')}>×</button>
            <span className="eyebrow eyebrow-green">{selectedUnit.location}</span>
            <h2 id="unit-dialog-title">{selectedUnit.title}</h2>
            <div className="detail-list">
              <p><strong>{t('land')}:</strong> {formatLandForm(selectedUnit.landForm, language)}</p>
              <p><strong>{t('legal')}:</strong> {formatLegalStatus(selectedUnit.legalStatus, language)}</p>
              <p><strong>{t('soil')}:</strong> {selectedUnit.soilType || '—'}</p>
              <p><strong>{t('current')}:</strong> {selectedUnit.current.desc || '—'}</p>
              <p><strong>{t('vision')}:</strong> {selectedUnit.vision.desc || '—'}</p>
            </div>
            <div className="unit-carousel unit-carousel-detail" role="group" aria-roledescription="carousel" aria-label={selectedUnit.title}>
              {selectedUnit.media[currentUnitSlide(selectedUnit)]?.src
                ? <img src={selectedUnit.media[currentUnitSlide(selectedUnit)].src} alt={selectedUnit.media[currentUnitSlide(selectedUnit)].label || selectedUnit.title} />
                : <div className="listing-image-placeholder" role="img" aria-label={t('noPhotos')} />}
              {selectedUnit.media.length > 1 && (
                <>
                  <button className="unit-carousel-arrow unit-carousel-prev" type="button" onClick={() => moveUnitSlide(selectedUnit, -1)} aria-label={`${featureText(language, 'previousSlide')}: ${selectedUnit.title}`}>‹</button>
                  <span className="unit-carousel-count" aria-live="polite">{currentUnitSlide(selectedUnit) + 1} / {selectedUnit.media.length}</span>
                  <button className="unit-carousel-arrow unit-carousel-next" type="button" onClick={() => moveUnitSlide(selectedUnit, 1)} aria-label={`${featureText(language, 'nextSlide')}: ${selectedUnit.title}`}>›</button>
                  <div className="unit-carousel-dots">
                    {selectedUnit.media.map((item, index) => (
                      <button
                        key={`${item.src}-${index}`}
                        type="button"
                        className={index === currentUnitSlide(selectedUnit) ? 'active' : ''}
                        aria-label={`${featureText(language, 'unitPhoto')} ${index + 1}: ${selectedUnit.title}`}
                        aria-current={index === currentUnitSlide(selectedUnit) ? 'step' : undefined}
                        onClick={() => setUnitSlide(selectedUnit, index)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            {listingContactPhone && (
              <div className="listing-contact-actions">
                {listingWhatsAppPhone && (
                  <a
                    className="button button-primary listing-whatsapp"
                    href={`https://wa.me/${listingWhatsAppPhone}?text=${encodeURIComponent(`${t('brand')} — ${selectedUnit.title}`)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SocialIcon name="whatsapp" /> {t('whatsapp')} <span className="recommended-badge-inline">{t('whatsappRecommended')}</span>
                  </a>
                )}
                <a className="button button-outline" href={`tel:${phoneLink(listingContactPhone)}`}>{t('callNow')}</a>
              </div>
            )}
            {selectedUnit.listingType === 'managed' && (
              <div className="protected-details">
                {!unlocked ? (
                  <>
                    <p>{t('protected')}</p>
                    <form className="inline-form" onSubmit={verifyAccessCode}>
                      <label className="sr-only" htmlFor="otk-code">{t('accessCode')}</label>
                      <input id="otk-code" value={accessCode} onChange={(event) => setAccessCode(event.target.value)} maxLength={64} required placeholder={t('accessCode')} />
                      <button className="button button-primary" type="submit">{t('verifyCode')}</button>
                    </form>
                    {accessError && <p className="form-error" role="alert">{accessError}</p>}
                  </>
                ) : (
                  <div className="form-success" role="status">
                    <p>{t('codeVerified')}</p>
                    {unlocked.coordinates && <p>{t('location')}: {unlocked.coordinates}</p>}
                    {unlocked.contactPhone && <p>{t('phone')}: {unlocked.contactPhone}</p>}
                  </div>
                )}
              </div>
            )}
            <button className="button button-outline" type="button" onClick={() => void shareSelectedUnit()}>{featureText(language, 'share')}</button>
            <button className="button button-primary" type="button" onClick={() => {
              closeUnit();
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }}>{t('requestAdvisory')}</button>
          </section>
        </div>
      )}
    </main>
  );
}
