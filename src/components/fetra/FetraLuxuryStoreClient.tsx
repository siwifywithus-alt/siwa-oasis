'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';
import MinisiteProductStore from '@/components/minisite/MinisiteProductStore';
import { MinisiteLangProvider } from '@/components/minisite/MinisiteLang';
import SocialShareBar from '@/components/SocialShareBar';
import type { StorePaymentSettings } from '@/lib/store-db';

interface FetraLuxuryStoreClientProps {
  businessId: string;
  businessSlug: string;
  businessName: string;
  phone?: string;
  whatsappDigits?: string;
  payments?: StorePaymentSettings;
  currency?: string;
  shippingFee?: number;
  initialLang?: 'ar' | 'en';
}

export default function FetraLuxuryStoreClient({
  businessId,
  businessSlug,
  businessName,
  phone = '+201000000000',
  whatsappDigits = '201000000000',
  payments,
  currency = 'EGP',
  shippingFee = 75,
  initialLang = 'ar',
}: FetraLuxuryStoreClientProps) {
  const [lang, setLang] = useState<'ar' | 'en'>(initialLang);
  const ar = lang === 'ar';

  const heroSlides = ar
    ? [
        {
          id: 'fetra-oil',
          type: 'image' as const,
          mediaUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=1600&auto=format&fit=crop',
          caption: 'فطرة • عصر على البارد من قلب سيوة',
          title: 'زيت زيتون بكر ممتاز — نقاء سيوة الأصيل',
          subtitle: 'أجود سلالات الزيتون السيوي والكالاماتا والبيكوال، معصور على البارد تحت 27°C للحفاظ على كامل القيمة الغذائية والنكهة الملكية.',
          ctaText: 'تسوق زيوت الزيتون',
          ctaLink: '#fetra-store-section',
          overlayOpacity: 0.48,
          animation: 'kenburns' as const,
        },
        {
          id: 'fetra-olives',
          type: 'image' as const,
          mediaUrl: 'https://images.unsplash.com/photo-1593001872095-7d5b3868fb1d?q=80&w=1600&auto=format&fit=crop',
          caption: 'أصناف فاخرة • محشي ومخلل طبيعي',
          title: 'تشكيلة زيتون سيوة المتنوعة — كل صنف بمذاقه الخاص',
          subtitle: 'زيتون عزيزي، كالاماتا، دولسي، وزيتون محشي باللوز والفلفل والليمون السيوي بتخمير طبيعي خالٍ من المواد الحافظة.',
          ctaText: 'استكشف الأصناف',
          ctaLink: '#fetra-store-section',
          overlayOpacity: 0.48,
          animation: 'zoom' as const,
        },
        {
          id: 'fetra-dates',
          type: 'image' as const,
          mediaUrl: 'https://images.unsplash.com/photo-1597854710119-a5a38aaae0dd?q=80&w=1600&auto=format&fit=crop',
          caption: 'تمور سيوة الملكية • صعيدي ومجدول',
          title: 'تمور واحة سيوة الفاخرة وعجوة ومكسرات الواحة',
          subtitle: 'قطف يدوي من بساتين النخيل العضوية في سيوة، متوفرة بأوزان وتشكيلات فاخرة للهدايا والتصدير.',
          ctaText: 'أضف للسلة الآن',
          ctaLink: '#fetra-store-section',
          overlayOpacity: 0.46,
          animation: 'fade' as const,
        },
      ]
    : [
        {
          id: 'fetra-oil',
          type: 'image' as const,
          mediaUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=1600&auto=format&fit=crop',
          caption: 'FETRA • COLD-PRESSED SIWA RESERVE',
          title: 'Royal Extra Virgin Olive Oil — Pure Siwa Heritage',
          subtitle: 'Single-origin Kalamata, Picual, and Siwi olives cold-pressed below 27°C for peak polyphenols and unmistakable oasis richness.',
          ctaText: 'Shop Olive Oils',
          ctaLink: '#fetra-store-section',
          overlayOpacity: 0.48,
          animation: 'kenburns' as const,
        },
        {
          id: 'fetra-olives',
          type: 'image' as const,
          mediaUrl: 'https://images.unsplash.com/photo-1593001872095-7d5b3868fb1d?q=80&w=1600&auto=format&fit=crop',
          caption: 'GOURMET OLIVES • MULTIPLE VARIETIES',
          title: 'Curated Siwa Olives — Every Variety, Crafted Naturally',
          subtitle: 'Azizy, Kalamata, Dolce, and artisan stuffed olives cured naturally with zero artificial preservatives.',
          ctaText: 'Explore Varieties',
          ctaLink: '#fetra-store-section',
          overlayOpacity: 0.48,
          animation: 'zoom' as const,
        },
        {
          id: 'fetra-dates',
          type: 'image' as const,
          mediaUrl: 'https://images.unsplash.com/photo-1597854710119-a5a38aaae0dd?q=80&w=1600&auto=format&fit=crop',
          caption: 'ROYAL SIWA DATES • HARVEST SELECTION',
          title: 'Organic Siwi, Medjool & Stuffed Artisan Dates',
          subtitle: 'Hand-picked from sun-drenched Siwa palm groves, packed in luxury jars and gift boxes.',
          ctaText: 'Add to Basket',
          ctaLink: '#fetra-store-section',
          overlayOpacity: 0.46,
          animation: 'fade' as const,
        },
      ];

  const pillars = ar
    ? [
        { icon: '🫒', title: 'أصل واحد من واحة سيوة', desc: 'كل قطرة زيت وكل حبة زيتون وتمر تأتي مباشرة من مزارع سيوة البكر.' },
        { icon: '❄️', title: 'عصر على البارد < 27°C', desc: 'استخلاص ميكانيكي بارد يحفظ مضادات الأكسدة والفيتامينات والنكهة الطبيعية.' },
        { icon: '✨', title: 'تنوّع فاخر لكل منتج', desc: 'أصناف وأحجام متعددة (زجاج فاخر، عبوات عائلية، وصناديق هدايا).' },
        { icon: '💳', title: 'سلة تسوق + فودافون كاش', desc: 'دفع مرن عبر فودافون كاش أو إنستاباي أو عند الاستلام، وتكامل مع Shopify.' },
      ]
    : [
        { icon: '🫒', title: 'Single-Origin Siwa Oasis', desc: 'Every bottle of oil, olive jar, and date harvest comes straight from Siwa groves.' },
        { icon: '❄️', title: 'Cold-Pressed Below 27°C', desc: 'Pure mechanical extraction preserving natural antioxidants and aroma.' },
        { icon: '✨', title: 'Multiple Varieties Per Product', desc: 'Distinct cultivars, flavors, jar sizes, and luxury gift editions.' },
        { icon: '💳', title: 'Basket + Vodafone Cash & Shopify', desc: 'Checkout with Vodafone Cash, InstaPay, or COD, plus Shopify catalog sync.' },
      ];

  return (
    <MinisiteLangProvider initialLang={lang}>
      <div
        dir={ar ? 'rtl' : 'ltr'}
        style={{
          minHeight: '100vh',
          background: '#FAF7F0',
          color: '#141B17',
          fontFamily: ar ? "'Cairo', system-ui, sans-serif" : "'Inter', system-ui, sans-serif",
        }}
      >
        {/* Luxury Sticky Header */}
        <header
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 60,
            background: 'rgba(13, 20, 16, 0.94)',
            backdropFilter: 'blur(14px)',
            borderBottom: '1px solid rgba(212, 175, 55, 0.35)',
            color: '#F8FAFC',
          }}
        >
          <div
            style={{
              maxWidth: 1280,
              margin: '0 auto',
              padding: '0.8rem 1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #D4AF37, #9A7420)',
                  color: '#0D1410',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '1.15rem',
                  boxShadow: '0 4px 16px rgba(212,175,55,0.35)',
                }}
              >
                {ar ? 'ف' : 'F'}
              </div>
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.05rem', letterSpacing: ar ? '0' : '0.06em', color: '#FDE68A' }}>
                  {ar ? 'فطرة — خيرات سيوة الفاخرة' : 'FETRA · LUXURY SIWA HARVEST'}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#CBD5E1' }}>
                  {ar ? 'زيتون • زيت زيتون • تمور • أعشاب وملح سيوة' : 'Olives • Extra Virgin Oil • Dates • Desert Herbs'}
                </div>
              </div>
            </div>

            <nav style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem', fontSize: '0.76rem', fontWeight: 800 }}>
              <a href="#fetra-store-section" style={{ padding: '0.45rem 0.85rem', borderRadius: 999, background: '#D4AF37', color: '#0D1410', textDecoration: 'none' }}>
                🛍️ {ar ? 'المتجر' : 'Store'}
              </a>
              <a href="#fetra-vision" style={{ padding: '0.45rem 0.8rem', borderRadius: 999, background: 'rgba(255,255,255,0.08)', color: '#F8FAFC', textDecoration: 'none' }}>
                {ar ? 'الرؤية' : 'Vision'}
              </a>
              <a href="#fetra-about" style={{ padding: '0.45rem 0.8rem', borderRadius: 999, background: 'rgba(255,255,255,0.08)', color: '#F8FAFC', textDecoration: 'none' }}>
                {ar ? 'من نحن' : 'About Us'}
              </a>
              {phone && (
                <a href={`tel:${phone}`} style={{ padding: '0.45rem 0.85rem', borderRadius: 999, background: 'rgba(255,255,255,0.12)', color: '#FDE68A', textDecoration: 'none' }}>
                  📞 {ar ? 'اتصال' : 'Call'}
                </a>
              )}
              {whatsappDigits && (
                <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer" style={{ padding: '0.45rem 0.85rem', borderRadius: 999, background: '#16a34a', color: '#fff', textDecoration: 'none' }}>
                  💬 {ar ? 'واتساب' : 'WhatsApp'}
                </a>
              )}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('siwify:install-app'))}
                style={{ padding: '0.45rem 0.8rem', borderRadius: 999, background: 'rgba(255,255,255,0.1)', color: '#FDE68A', border: '1px solid rgba(212,175,55,0.45)', cursor: 'pointer', fontWeight: 800 }}
              >
                📲 {ar ? 'التطبيق' : 'App'}
              </button>
              <button
                type="button"
                onClick={() => setLang(ar ? 'en' : 'ar')}
                style={{ padding: '0.45rem 0.75rem', borderRadius: 999, background: '#1E293B', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', fontWeight: 800 }}
              >
                {ar ? 'EN' : 'عربي'}
              </button>
            </nav>
          </div>
        </header>

        {/* Luxury Hero Carousel */}
        <div style={{ width: '100%', background: '#0D1410' }}>
          <AdvancedHeroCarousel
            slides={heroSlides}
            autoPlayInterval={6500}
            showIndicators
            showArrows
            showProgress
            height="clamp(420px, 60vh, 620px)"
            blocksRtl={ar}
            blocksAr={ar}
            blocksAccent="#D4AF37"
            visualSettings={{
              titleColor: '#FFFFFF',
              contentAlign: ar ? 'right' : 'left',
              contentDir: ar ? 'rtl' : 'ltr',
              watermarkText: 'FETRA • SIWA OASIS',
            }}
          />
        </div>

        {/* Purity & Craft Strip */}
        <section style={{ background: '#0D1410', color: '#F8FAFC', borderTop: '1px solid rgba(212,175,55,0.25)', padding: '2rem 1.25rem' }}>
          <div style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            {pillars.map((p) => (
              <div key={p.title} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(212,175,55,0.25)', borderRadius: 18, padding: '1.15rem' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{p.icon}</div>
                <div style={{ fontWeight: 900, fontSize: '0.95rem', color: '#FDE68A', marginBottom: '0.25rem' }}>{p.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#CBD5E1', lineHeight: 1.55 }}>{p.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Multi-Variety Luxury Store (SiWiFy + Shopify Bridge) */}
        <div id="fetra-store-section" style={{ paddingTop: '1rem' }}>
          <MinisiteProductStore
            businessId={businessId}
            businessName={businessName}
            whatsappDigits={whatsappDigits}
            phone={phone}
            storeTitle="Fetra Luxury Siwa Boutique"
            storeTitleAr="متجر فطرة الفاخر لمنتجات سيوة"
            currency={currency}
            shippingFee={shippingFee}
            payments={payments}
            accent="#D4AF37"
          />
        </div>

        {/* Vision & About Us */}
        <section style={{ maxWidth: 1240, margin: '0 auto', padding: '1.5rem 1.25rem 2.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          <article id="fetra-vision" style={{ background: 'linear-gradient(135deg, #131C18, #0D1410)', color: '#F8FAFC', borderRadius: 24, padding: '2rem', border: '1px solid rgba(212,175,55,0.4)' }}>
            <div style={{ color: '#D4AF37', fontSize: '0.76rem', fontWeight: 900, letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
              {ar ? 'رؤيتنا • OUR VISION' : 'OUR VISION'}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, margin: '0 0 0.85rem', color: '#FFFFFF' }}>
              {ar ? 'أن تصبح خيرات سيوة البكر معيار الفخامة الغذائية عالمياً' : 'Making Pure Siwa Harvests the Benchmark of Culinary Luxury'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#CBD5E1', lineHeight: 1.8, margin: 0 }}>
              {ar
                ? 'في «فطرة»، نؤمن أن الطبيعة لا تحتاج إلى إضافات؛ رؤيتنا هي نقل خيرات واحة سيوة من بساتين الزيتون والنخيل مباشرة إلى مائدتك بأعلى معايير الفرز والعصر على البارد والتعبئة الفاخرة، مع تجربة تسوق رقمية سلسة محلياً وعالمياً.'
                : 'At Fetra, we believe pure nature needs no additives. Our vision is to bring Siwa Oasis olive groves and date palms straight to your table through cold-pressed craft, luxury packaging, and seamless digital commerce.'}
            </p>
          </article>

          <article id="fetra-about" style={{ background: '#FFFFFF', color: '#141B17', borderRadius: 24, padding: '2rem', border: '1px solid #E5DEC9', boxShadow: '0 6px 24px rgba(15,23,42,0.05)' }}>
            <div style={{ color: '#9A7420', fontSize: '0.76rem', fontWeight: 900, letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
              {ar ? 'من نحن • ABOUT FETRA' : 'ABOUT US'}
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 900, margin: '0 0 0.85rem', color: '#0D1410' }}>
              {ar ? 'شركة فطرة لمنتجات واحة سيوة الطبيعية' : 'Fetra — Artisanal Siwa Natural Products House'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.8, margin: '0 0 1.15rem' }}>
              {ar
                ? 'تتخصص شركة فطرة في إنتاج وتعبئة تشكيلة متكاملة من زيتون سيوة المتنوع (كالاماتا، عزيزي، بيكوال، محشي)، زيت الزيتون البكر الممتاز، التمور السيوية والمجدول، والأعشاب والملح الصخري — مع توفير خدمة التوصيل والبيع عبر سلة المتجر وربط Shopify.'
                : 'Fetra curates an authentic collection of Siwa olives (Kalamata, Azizy, Picual, stuffed varieties), extra virgin olive oil, Siwi & Medjool dates, and desert herbs — backed by direct WhatsApp, Call, Vodafone Cash, and Shopify sync.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {phone && (
                <a href={`tel:${phone}`} style={{ padding: '0.6rem 1.1rem', borderRadius: 12, background: '#0D1410', color: '#FDE68A', fontWeight: 800, fontSize: '0.8rem', textDecoration: 'none' }}>
                  📞 {ar ? `اتصال مباشر: ${phone}` : `Call Direct: ${phone}`}
                </a>
              )}
              <Link href="/vendor/store" style={{ padding: '0.6rem 1.1rem', borderRadius: 12, background: '#F6F2E9', color: '#0D1410', border: '1px solid #D4AF37', fontWeight: 800, fontSize: '0.8rem', textDecoration: 'none' }}>
                🔗 {ar ? 'إدارة المتجر و Shopify' : 'Manage Store & Shopify'}
              </Link>
            </div>
          </article>
        </section>

        {/* Social Share Bar */}
        <SocialShareBar
          ar={ar}
          title={ar ? 'فطرة — منتجات سيوة الفاخرة (زيتون، زيت زيتون، تمور)' : 'Fetra — Luxury Siwa Olives, Extra Virgin Olive Oil & Dates'}
          subtitle={ar ? 'تسوق أصناف سيوة الفاخرة مباشرة من المزرعة عبر فودافون كاش أو عند الاستلام' : 'Shop single-origin Siwa olive oils, olives & dates'}
          path={`/${businessSlug}`}
        />

        {/* Luxury Footer */}
        <footer style={{ background: '#0D1410', color: '#CBD5E1', borderTop: '1px solid rgba(212,175,55,0.3)', padding: '2rem 1.25rem', marginTop: '1rem' }}>
          <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', fontSize: '0.82rem' }}>
            <div>
              <strong style={{ color: '#FDE68A' }}>{ar ? 'فطرة — خيرات واحة سيوة' : 'FETRA — SIWA OASIS'}</strong>
              <span style={{ marginInlineStart: '0.75rem', color: '#94A3B8' }}>siwify.com/{businessSlug}</span>
            </div>
            <div style={{ color: '#94A3B8' }}>
              Powered by <Link href="/" style={{ color: '#D4AF37', fontWeight: 800, textDecoration: 'none' }}>SiWiFy.com</Link>
            </div>
          </div>
        </footer>
      </div>
    </MinisiteLangProvider>
  );
}
