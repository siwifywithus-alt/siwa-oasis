import React from 'react';
import type { Metadata } from 'next';
import PillarChrome from '@/components/pillars/PillarChrome';
import PillarTabs from '@/components/pillars/PillarTabs';
import { PillarCardGrid, PillarChipRow, type PillarCardItem } from '@/components/pillars/PillarPrimitives';
import { getPillar, pillarUrl } from '@/lib/pillars';
import { languageAlternates, pathLocale, type SiteLocale } from '@/lib/site-locale';
import { listMarkets, listMarketCategories, marketName, type Market, type MarketCategoryFacet } from '@/lib/markets';
import { query } from '@/lib/db';
import TourismHeroCarousel from '@/components/pillars/TourismHeroCarousel';
import SocialShareBar from '@/components/SocialShareBar';
import { BRAND_OG_IMAGE_ABSOLUTE_URL } from '@/lib/brand-assets';

/**
 * `/tourism` — the Egypt-wide travel pillar. A market is a place; this is the
 * intent that cuts across every non-property market: stays, trips, dining and
 * local services. It lists the destinations that serve travellers and points at
 * the shared category doors, and it is bilingual and RTL like the rest of the
 * site (Arabic owns `/tourism`, English lives at `/en/tourism`).
 *
 * The places are the content, never the navigation: Siwa and every other
 * destination live *inside* the tabs, while the tabs themselves are the design
 * of a travel trip — where to go, or what kind of tour to take.
 */

const pillar = getPillar('tourism')!;

async function resolveLocale(): Promise<SiteLocale> {
  return (await pathLocale()) ?? 'ar';
}

/** A destination is "tourism" when it does not earn as a real-estate lead. */
function isTourismMarket(market: Market): boolean {
  return market.revenueModel !== 'realestate_lead';
}

/** Tours taken to spend time: excursions, retreats, wellness, experiences. */
const LEISURE_KEYS = ['adventure', 'wellness', 'retreat', 'tour', 'safari', 'experience', 'activity', 'excursion', 'مغامرة', 'ريتريت', 'رحلة', 'جولة'];

function matchesCategory(facet: MarketCategoryFacet, keys: string[]): boolean {
  const haystack = `${facet.id} ${facet.name} ${facet.nameAr ?? ''}`.toLowerCase();
  return keys.some(k => haystack.includes(k));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await resolveLocale();
  const ar = locale === 'ar';
  const title = ar ? pillar.title.ar : pillar.title.en;
  const description = ar ? pillar.subtitle.ar : pillar.subtitle.en;
  return {
    title,
    description,
    alternates: {
      canonical: `https://siwify.com${locale === 'en' ? '/en/tourism' : '/tourism'}`,
      languages: languageAlternates('https://siwify.com', '/tourism'),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      images: [{ url: BRAND_OG_IMAGE_ABSOLUTE_URL, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [BRAND_OG_IMAGE_ABSOLUTE_URL] },
  };
}

export default async function TourismPage() {
  const locale = await resolveLocale();
  const ar = locale === 'ar';

  const allMarkets = await listMarkets({ activeOnly: true });
  const destinations = allMarkets.filter(isTourismMarket);

  // Live category doors, resolved from the active tourism markets' supply.
  const activeSlugs = destinations.map(m => m.slug);
  const [facets, siwaOperators] = await Promise.all([
    Promise.all(activeSlugs.map(slug => listMarketCategories(slug, 12))),
    query<any>(
      `SELECT b.id, b.slug, b.name, b.name_ar, b.type_id,
              bt.name AS type_name, bt.name_ar AS type_name_ar
       FROM businesses b
       JOIN business_types bt ON bt.id = b.type_id
       WHERE b.market_id = 'siwa' AND b.active = 1
         AND b.type_id IN ('eco_lodge','siwa_lodge','camp','hotel','resort','travel_agency','safari_4x4','desert_safari','salt_lakes','sand_bath','salt_therapy','hot_spring','tuk_tuk','airport_transfer','restaurant','siwan_kitchen','cafe')
       ORDER BY b.is_recommended DESC, b.views DESC
       LIMIT 18`
    ).catch(() => []),
  ]);
  const merged = new Map<string, MarketCategoryFacet>();
  facets.flat().forEach(c => {
    const prev = merged.get(c.id);
    merged.set(c.id, prev ? { ...prev, listings: prev.listings + c.listings } : c);
  });
  const all = Array.from(merged.values()).sort((a, b) => b.listings - a.listings);
  const leisure = all.filter(c => matchesCategory(c, LEISURE_KEYS)).slice(0, 10);
  const types = all.slice(0, 8);

  const categoryHref = (id: string) =>
    `${ar ? '/categories' : '/en/categories'}?category=${encodeURIComponent(id)}`;
  const chipItems = (list: MarketCategoryFacet[]) =>
    list.map(c => ({
      key: c.id,
      label: ar ? c.nameAr || c.name : c.name,
      icon: c.icon,
      count: c.listings,
      href: categoryHref(c.id),
    }));

  const destinationCards: PillarCardItem[] = destinations.map(m => ({
    key: m.slug,
    title: marketName(m, locale),
    subtitle: ar ? m.nameEn : m.nameAr,
    icon: 'fa-location-dot',
    accent: m.themeAccent || pillar.accent,
    href: m.active ? (ar ? `/${m.slug}` : `/en/${m.slug}`) : null,
    actionLabel: m.active
      ? (ar ? 'تصفّح الوجهة ←' : 'Browse the destination →')
      : (ar ? 'قريبًا' : 'Coming soon'),
  }));

  const operatorCards: PillarCardItem[] = (siwaOperators || []).map((op: any) => ({
    key: String(op.id),
    title: String((ar ? op.name_ar || op.name : op.name) || op.name),
    subtitle: String((ar ? op.type_name_ar || op.type_name : op.type_name) || ''),
    icon: 'fa-compass',
    accent: pillar.accent,
    href: `/${ar ? '' : 'en/'}${op.slug || op.id}`,
    actionLabel: ar ? 'زيارة الموقع المصغّر ←' : 'Open Minisite →',
  }));

  const retreatPrograms: PillarCardItem[] = [
    {
      key: 'retreat-sand-salt',
      title: ar ? 'برامج الخلوات والاستشفاء (سيوة ريتريت)' : 'Siwa Retreats & Healing Programs',
      subtitle: ar ? 'حمامات الرمل، كهوف الملح، والعيون الساخنة' : 'Sand baths, salt caves & natural hot springs',
      icon: 'fa-spa',
      accent: '#0ea5e9',
      href: ar ? '/siwa-retreats' : '/en/siwa-retreats',
      actionLabel: ar ? 'تصفح برامج الخلوات ←' : 'Browse Retreats →',
    },
    {
      key: 'trips-safaris',
      title: ar ? 'الرحلات وسفاري بحر الرمال الأعظم' : '4x4 Desert Safaris & Guided Trips',
      subtitle: ar ? 'رحلات يومية، بحيرات الملح، ومراقبة النجوم' : 'Great Sand Sea safaris, salt lakes & stargazing',
      icon: 'fa-jeep',
      accent: '#d97706',
      href: ar ? '/activities' : '/en/activities',
      actionLabel: ar ? 'تصفح الرحلات والأنشطة ←' : 'Browse Activities →',
    },
    {
      key: 'siwa-transport',
      title: ar ? 'شركات النقل والمواصلات (القاهرة / مطروح / سيوة)' : 'Siwa Transportation & Transfers',
      subtitle: ar ? 'تحويلات خاصة، دفع رباعي، وتنقلات محلية' : 'Private transfers, 4x4 rides & local tuk-tuks',
      icon: 'fa-van-shuttle',
      accent: '#b45309',
      href: ar ? '/transportation' : '/en/transportation',
      actionLabel: ar ? 'خدمات النقل ←' : 'Explore Transport →',
    },
    {
      key: 'siwa-dining',
      title: ar ? 'المطاعم والمطبخ السيوي التقليدي' : 'Siwan Dining & Bedouin Feasts',
      subtitle: ar ? 'أطباق سيوية عضوية ومقاهي وسط النخيل' : 'Organic Siwan kitchens & palm-grove cafes',
      icon: 'fa-utensils',
      accent: '#15803d',
      href: ar ? '/restaurants' : '/en/restaurants',
      actionLabel: ar ? 'تصفح المطاعم ←' : 'Explore Dining →',
    },
    {
      key: 'siwa-stays',
      title: ar ? 'النزل البيئية والإقامة في سيوة' : 'Siwa Eco-Lodges & Stays',
      subtitle: ar ? 'نزل كرشيف، مخيمات، وفنادق بحجز مباشر' : 'Kershef eco-lodges, camps & direct bookings',
      icon: 'fa-hotel',
      accent: '#92400e',
      href: ar ? '/siwa-ecolodge' : '/en/siwa-ecolodge',
      actionLabel: ar ? 'نزل سيوة كرشيف ←' : 'View Eco-Lodge →',
    },
    {
      key: 'custom-journey',
      title: ar ? 'صمّم رحلتك المتكاملة في سيوة' : 'Plan Your Custom Siwa Journey',
      subtitle: ar ? 'اجمع الإقامة والسفاري والنقل والطعام في خطة واحدة' : 'Bundle stays, safaris, transfers & dining in one plan',
      icon: 'fa-route',
      accent: '#7c3aed',
      href: ar ? '/plan' : '/en/plan',
      actionLabel: ar ? 'ابدأ التخطيط ←' : 'Start Planning →',
    },
  ];

  const emptyNote = (
    <p style={{ color: 'var(--text-muted)', margin: 0 }}>
      {ar ? 'لا توجد أبواب نشطة بعد — تُفتح أول ما ينشر مزوّد خدمة.' : 'No live doors yet — they open as soon as operators publish.'}
    </p>
  );

  return (
    <>
      <TourismHeroCarousel ar={ar} />
      <SocialShareBar
        ar={ar}
        title={ar ? 'السياحة والخلوات والأنشطة في واحة سيوة' : 'Siwa Oasis Tourism, Retreats & Safaris'}
        subtitle={ar ? 'خلوات علاجية، سفاري، نقل، ومطاعم سيوة مباشرة' : 'Retreats, 4x4 safaris, transfers & dining in Siwa'}
        path={ar ? '/tourism' : '/en/tourism'}
      />
      <PillarChrome
        locale={locale}
        activePath={pillarUrl('tourism', locale)}
        eyebrow={ar ? pillar.eyebrow.ar : pillar.eyebrow.en}
        title={ar ? pillar.title.ar : pillar.title.en}
        subtitle={ar ? pillar.subtitle.ar : pillar.subtitle.en}
        accent={pillar.accent}
        icon={pillar.icon}
      >
        <PillarTabs
          ar={ar}
          accent={pillar.accent}
          ariaLabel={ar ? 'أقسام السياحة' : 'Tourism sections'}
          tabs={[
            {
              id: 'programs',
              label: ar ? 'الخلوات والأنشطة' : 'Retreats & Programs',
              icon: 'fa-spa',
              content: <PillarCardGrid items={retreatPrograms} />,
            },
            {
              id: 'operators',
              label: ar ? `الشركات والمزودون (${operatorCards.length})` : `Siwa Operators (${operatorCards.length})`,
              icon: 'fa-building',
              content: operatorCards.length === 0 ? emptyNote : <PillarCardGrid items={operatorCards} />,
            },
            {
              id: 'destinations',
              label: ar ? 'الوجهات' : 'Destinations',
              icon: 'fa-location-dot',
              content: destinations.length === 0 ? emptyNote : <PillarCardGrid items={destinationCards} />,
            },
            {
              id: 'tours',
              label: ar ? 'جولات وريتريت' : 'Tours & retreats',
              icon: 'fa-compass',
              content: (
                <div style={{ display: 'grid', gap: '1.6rem' }}>
                  <div>
                    <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', fontWeight: 900, color: 'var(--text)' }}>
                      {ar ? 'جولات لقضاء الوقت والاستجمام' : 'Tours to spend time, and retreats to slow down'}
                    </h2>
                    <p style={{ margin: '0 0 1rem', color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.8, maxWidth: 720 }}>
                      {ar
                        ? 'رحلات صحراوية، ريتريتات وعافية، وتجارب محلية — تُحجز مباشرة مع المنظّم الموثّق في الوجهة.'
                        : 'Desert safaris, retreats and wellness escapes, and local experiences — booked direct with the organiser in the destination.'}
                    </p>
                    {leisure.length > 0 ? <PillarChipRow items={chipItems(leisure)} accent={pillar.accent} /> : emptyNote}
                  </div>
                </div>
              ),
            },
            {
              id: 'types',
              label: ar ? 'حسب النوع' : 'By type',
              icon: 'fa-layer-group',
              content: types.length > 0 ? <PillarChipRow items={chipItems(types)} accent={pillar.accent} /> : emptyNote,
            },
          ]}
        />
      </PillarChrome>
    </>
  );
}
