'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';

export interface SiwaStayType {
  id: string;
  name: string;
  nameAr: string | null;
  listings: number;
}

export interface SiwaStayListing {
  id: string;
  slug: string;
  name: string;
  nameAr: string | null;
  typeId: string;
  typeName: string;
  typeNameAr: string | null;
  coverImage: string;
  tagline?: string | null;
  phone?: string | null;
}

interface SiwaAccommodationsShowcaseProps {
  ar: boolean;
  accommodationTypes: SiwaStayType[];
  stayListings: SiwaStayListing[];
}

const STAY_TYPE_META: Record<
  string,
  { icon: string; badgeAr: string; badgeEn: string; descAr: string; descEn: string }
> = {
  eco_lodge: {
    icon: '🌴',
    badgeAr: 'كرشيف وطبيعة',
    badgeEn: 'Kershef & Nature',
    descAr: 'نزل بيئية مبنية بالملح والطين والجريد، تبريد طبيعي وتجربة أصيلة.',
    descEn: 'Built with salt rock, clay, and palm wood for natural cooling.',
  },
  siwa_lodge: {
    icon: '🏛️',
    badgeAr: 'تراث سيوي',
    badgeEn: 'Heritage',
    descAr: 'عمارة سيوية تقليدية بإطلالات على النخيل وبحيرات الملح.',
    descEn: 'Traditional Siwan architecture overlooking palm groves and salt lakes.',
  },
  camp: {
    icon: '⛺',
    badgeAr: 'تحت النجوم',
    badgeEn: 'Desert & Stars',
    descAr: 'مخيمات صحراوية على أطراف بحر الرمال الأعظم مع سهرات بدوية.',
    descEn: 'Desert camps on the edge of the Great Sand Sea with Bedouin nights.',
  },
  camps: {
    icon: '🔥',
    badgeAr: 'سفاري ومخيمات',
    badgeEn: 'Safari Camps',
    descAr: 'مخيمات مجهزة لرحلات السفاري والمجموعات والاستكشاف.',
    descEn: 'Equipped desert camps for safari groups and explorers.',
  },
  glamping_tent: {
    icon: '✨',
    badgeAr: 'تخييم فاخر',
    badgeEn: 'Luxury Glamping',
    descAr: 'خيام فاخرة مجهزة بالكامل تجمع بين المغامرة والراحة الفندقية.',
    descEn: 'Fully furnished luxury tents blending adventure with boutique comfort.',
  },
  hotel: {
    icon: '🏨',
    badgeAr: 'إقامة فندقية',
    badgeEn: 'Boutique Hotel',
    descAr: 'فنادق في قلب شالي ووسط سيوة قريبة من العيون والخدمات.',
    descEn: 'Hotels near Shali Fortress, springs, and local markets.',
  },
  resort: {
    icon: '🏖️',
    badgeAr: 'منتجع متكامل',
    badgeEn: 'Full Resort',
    descAr: 'منتجعات وعيون مياه ساخنة ومسابح وخدمات سبا وعافية.',
    descEn: 'Full-service resorts with thermal pools, dining, and wellness.',
  },
  villa_rental: {
    icon: '🏡',
    badgeAr: 'خصوصية ومسبح',
    badgeEn: 'Private Pool',
    descAr: 'فلل خاصة بمسابح وحدائق للعائلات والمجموعات.',
    descEn: 'Private villas with pools and gardens for families and groups.',
  },
  guesthouse: {
    icon: '🫖',
    badgeAr: 'ضيافة منزلية',
    badgeEn: 'Homestay',
    descAr: 'بيوت ضيافة دافئة وإقامة منزلية بطابع سيوي أصيل.',
    descEn: 'Warm guesthouses and authentic local homestays.',
  },
  apartment_rental: {
    icon: '🛋️',
    badgeAr: 'شقق مفروشة',
    badgeEn: 'Furnished Stays',
    descAr: 'شقق ووحدات فندقية للإقامات القصيرة والطويلة.',
    descEn: 'Serviced apartments and hotel units for short or extended stays.',
  },
};

export default function SiwaAccommodationsShowcase({
  ar,
  accommodationTypes,
  stayListings,
}: SiwaAccommodationsShowcaseProps) {
  const [selectedType, setSelectedType] = useState<string>('all');

  const displayTypes = useMemo(() => {
    const filtered = accommodationTypes.filter(
      (t) => t.id !== 'accommodation' && t.id !== 'guest_house'
    );
    return filtered.slice(0, 10);
  }, [accommodationTypes]);

  const filteredListings = useMemo(() => {
    if (selectedType === 'all') return stayListings;
    return stayListings.filter((l) => l.typeId === selectedType);
  }, [stayListings, selectedType]);

  return (
    <section
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        maxWidth: 1240,
        margin: '0 auto',
        padding: '3rem 1rem 1rem',
      }}
    >
      {/* Header + Partner Acquisition Banner */}
      <div
        style={{
          borderRadius: '24px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1c2820 60%, #1e3a34 100%)',
          color: '#ffffff',
          padding: '2rem',
          marginBottom: '1.75rem',
          border: '1px solid rgba(212,175,55,0.28)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.5rem',
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.3rem 0.85rem',
              borderRadius: 999,
              background: 'rgba(212,175,55,0.16)',
              border: '1px solid rgba(212,175,55,0.45)',
              color: '#f5d061',
              fontSize: '0.72rem',
              fontWeight: 800,
              marginBottom: '0.75rem',
            }}
          >
            {ar ? 'بوابة الإقامة والضيافة في واحة سيوة • 0% عمولة' : 'Siwa Oasis Stays & Hospitality Hub • 0% Commission'}
          </div>
          <h2 style={{ fontSize: 'clamp(1.45rem, 3vw, 2.1rem)', fontWeight: 900, margin: '0 0 0.6rem' }}>
            {ar
              ? 'منظومة متكاملة لجميع أنواع الإقامة في سيوة'
              : 'All Siwa Accommodation Types in One Modern Hub'}
          </h2>
          <p style={{ fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.7, margin: 0 }}>
            {ar
              ? 'نزل بيئية (كرشيف)، مخيمات صحراوية، تخييم فاخر، فنادق، منتجعات، فلل خاصة، وبيوت ضيافة — تواصل مباشر مع المالك، أو أضف منشأتك واحصل على موقع مصغّر متكامل.'
              : 'Eco-lodges, desert camps, luxury glamping, boutique hotels, resorts, private pool villas, and homestays — direct WhatsApp booking or launch your own minisite in minutes.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link
            href="/accommodations"
            style={{
              padding: '0.75rem 1.3rem',
              borderRadius: '14px',
              background: '#D4AF37',
              color: '#0f172a',
              fontWeight: 800,
              fontSize: '0.84rem',
              textDecoration: 'none',
            }}
          >
            {ar ? 'تصفح كل الإقامات' : 'Browse All Stays'}
          </Link>
          <Link
            href="/vendor/login"
            style={{
              padding: '0.75rem 1.3rem',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.84rem',
              textDecoration: 'none',
            }}
          >
            {ar ? '+ أضف فندقك أو مخيمك' : '+ List Your Property'}
          </Link>
        </div>
      </div>

      {/* Interactive Accommodation Types Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '0.9rem',
          marginBottom: '1.75rem',
        }}
      >
        <button
          type="button"
          onClick={() => setSelectedType('all')}
          style={{
            textAlign: ar ? 'right' : 'left',
            padding: '1rem',
            borderRadius: '18px',
            border: selectedType === 'all' ? '2px solid #D4AF37' : '1px solid #e2e8f0',
            background: selectedType === 'all' ? '#1c2820' : '#ffffff',
            color: selectedType === 'all' ? '#ffffff' : '#0f172a',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '0.4rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.35rem' }}>✨</span>
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#D4AF37' }}>
              {ar ? 'الكل' : 'ALL'}
            </span>
          </div>
          <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
            {ar ? 'جميع أنواع الإقامة في سيوة' : 'All Siwa Stay Types'}
          </div>
          <div style={{ fontSize: '0.75rem', opacity: 0.78 }}>
            {ar ? 'عرض كل المنشآت والأنشطة المتاحة' : 'View every registered stay & lodge'}
          </div>
        </button>

        {displayTypes.map((type) => {
          const meta = STAY_TYPE_META[type.id] || {
            icon: '🏨',
            badgeAr: 'إقامة سيوة',
            badgeEn: 'Siwa Stay',
            descAr: 'إقامة مميزة في واحة سيوة.',
            descEn: 'Authentic stay experience in Siwa Oasis.',
          };
          const active = selectedType === type.id;
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => setSelectedType(type.id)}
              style={{
                textAlign: ar ? 'right' : 'left',
                padding: '1rem',
                borderRadius: '18px',
                border: active ? '2px solid #D4AF37' : '1px solid #e2e8f0',
                background: active ? '#1c2820' : '#ffffff',
                color: active ? '#ffffff' : '#0f172a',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.4rem',
                transition: 'all 0.18s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.35rem' }}>{meta.icon}</span>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    padding: '0.18rem 0.55rem',
                    borderRadius: 999,
                    background: active ? 'rgba(212,175,55,0.22)' : '#f1f5f9',
                    color: active ? '#f5d061' : '#475569',
                  }}
                >
                  {ar ? meta.badgeAr : meta.badgeEn}
                </span>
              </div>
              <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                {ar ? type.nameAr || type.name : type.name}
              </div>
              <div style={{ fontSize: '0.74rem', opacity: 0.78, lineHeight: 1.45 }}>
                {ar ? meta.descAr : meta.descEn}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Siwa Stays or Partner Onboarding Cards */}
      {filteredListings.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.15rem',
          }}
        >
          {filteredListings.map((item) => (
            <Link
              key={item.id}
              href={`/${item.slug}`}
              style={{
                borderRadius: '20px',
                overflow: 'hidden',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                textDecoration: 'none',
                color: '#0f172a',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', height: 175, background: '#0f172a' }}>
                <img
                  src={item.coverImage}
                  alt={ar ? item.nameAr || item.name : item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    padding: '0.25rem 0.65rem',
                    borderRadius: 999,
                    background: 'rgba(15,23,42,0.82)',
                    color: '#f8fafc',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                  }}
                >
                  {ar ? item.typeNameAr || item.typeName : item.typeName}
                </span>
              </div>
              <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ fontWeight: 800, fontSize: '1rem' }}>
                  {ar ? item.nameAr || item.name : item.name}
                </div>
                {item.tagline && (
                  <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.5 }}>
                    {item.tagline}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div
          style={{
            borderRadius: '20px',
            background: '#ffffff',
            border: '1px dashed #cbd5e1',
            padding: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a', marginBottom: '0.25rem' }}>
              {ar
                ? 'هل تمتلك نزلاً بيئياً، مخيماً، فندقاً، أو فيلا في سيوة؟'
                : 'Own an Eco-Lodge, Camp, Hotel, or Villa in Siwa?'}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.6 }}>
              {ar
                ? 'احصل على موقعك المصغّر (كاروسيل، مدونة، باقات، وربط دومين خاص) واظهر في هذا القسم أمام الزوار والمستثمرين بدون عمولة.'
                : 'Get your own minisite with carousel, blog, room inventory, and custom domain — featured here with 0% commission.'}
            </div>
          </div>
          <Link
            href="/vendor/login"
            style={{
              padding: '0.65rem 1.2rem',
              borderRadius: '12px',
              background: '#1c2820',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 800,
              textDecoration: 'none',
            }}
          >
            {ar ? 'سجّل منشأتك الآن' : 'Register Your Stay Now'}
          </Link>
        </div>
      )}
    </section>
  );
}
