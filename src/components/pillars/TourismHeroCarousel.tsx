'use client';

import React, { useMemo } from 'react';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';

interface TourismHeroCarouselProps {
  ar: boolean;
}

export default function TourismHeroCarousel({ ar }: TourismHeroCarouselProps) {
  const slides = useMemo(
    () =>
      ar
        ? [
            {
              id: 'tr-retreats',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop',
              caption: 'برامج الاستشفاء والخلوات في سيوة',
              title: 'خلوات سيوة، الحمام الرملي، وكهوف الملح العلاجية',
              subtitle: 'برامج استشفاء وتأمل متكاملة مع مراكز العافية والنزل البيئية في قلب الواحة.',
              ctaText: 'اكتشف برامج الخلوات',
              ctaLink: '/siwa-retreats',
              animation: 'kenburns' as const,
              overlayOpacity: 0.46,
            },
            {
              id: 'tr-trips',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1600&auto=format&fit=crop',
              caption: 'الرحلات والسفاري وتنظيم البرامج',
              title: 'وكالات السفر، رحلات السفاري 4x4، وبحيرات الملح',
              subtitle: 'تواصل مباشر مع الشركات المنظمة للرحلات والبرامج المخصصة في بحر الرمال الأعظم.',
              ctaText: 'تصفح منظمي الرحلات',
              ctaLink: '/activities',
              animation: 'zoom' as const,
              overlayOpacity: 0.48,
            },
            {
              id: 'tr-transport',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1600&auto=format&fit=crop',
              caption: 'النقل والمواصلات السياحية',
              title: 'تحويلات القاهرة ومرسى مطروح، دفع رباعي، وتنقلات الواحة',
              subtitle: 'شركات النقل السياحي وسيارات الدفع الرباعي والتنقلات المحلية المباشرة.',
              ctaText: 'خدمات النقل',
              ctaLink: '/transportation',
              animation: 'fade' as const,
              overlayOpacity: 0.48,
            },
            {
              id: 'tr-dining',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1600&auto=format&fit=crop',
              caption: 'المطبخ السيوي والطعام',
              title: 'مطاعم سيوة التقليدية وتجارب الطعام البدوي',
              subtitle: 'تذوق المأكولات السيوية العضوية وسط حدائق النخيل وتحت النجوم.',
              ctaText: 'اكتشف المطاعم',
              ctaLink: '/restaurants',
              animation: 'kenburns' as const,
              overlayOpacity: 0.48,
            },
          ]
        : [
            {
              id: 'tr-retreats',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop',
              caption: 'Siwa Retreats & Wellness Programs',
              title: 'Healing Retreats, Sand Baths & Salt Cave Therapy',
              subtitle: 'Curated wellness and mindfulness retreats hosted by verified Siwa lodges and retreat operators.',
              ctaText: 'Explore Retreats',
              ctaLink: '/siwa-retreats',
              animation: 'kenburns' as const,
              overlayOpacity: 0.46,
            },
            {
              id: 'tr-trips',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1600&auto=format&fit=crop',
              caption: 'Trips, Journeys & 4x4 Safaris',
              title: 'Travel Agencies, Desert Safaris & Custom Journeys',
              subtitle: 'Connect directly with licensed Siwa tour operators for Great Sand Sea and salt-lake expeditions.',
              ctaText: 'Explore Activities',
              ctaLink: '/activities',
              animation: 'zoom' as const,
              overlayOpacity: 0.48,
            },
            {
              id: 'tr-transport',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1600&auto=format&fit=crop',
              caption: 'Transfers & Desert Mobility',
              title: 'Cairo & Matruh Transfers, 4x4 & Local Rides',
              subtitle: 'Direct booking with local transport providers, 4x4 drivers, and private transfer services.',
              ctaText: 'Explore Transport',
              ctaLink: '/transportation',
              animation: 'fade' as const,
              overlayOpacity: 0.48,
            },
            {
              id: 'tr-dining',
              type: 'image' as const,
              mediaUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1600&auto=format&fit=crop',
              caption: 'Siwan Dining & Bedouin Feasts',
              title: 'Traditional Siwan Kitchens & Organic Cafes',
              subtitle: 'Authentic farm-to-table dining powered by Siwa olives, dates, and desert herbs.',
              ctaText: 'Explore Dining',
              ctaLink: '/restaurants',
              animation: 'kenburns' as const,
              overlayOpacity: 0.48,
            },
          ],
    [ar]
  );

  return (
    <div style={{ width: '100%', background: '#0b1116' }}>
      <AdvancedHeroCarousel
        slides={slides}
        carouselName={ar ? 'السياحة والبرامج في واحة سيوة' : 'Siwa Tourism, Retreats & Activities'}
        autoPlayInterval={6500}
        showIndicators
        showArrows
        showProgress
        height="clamp(360px, 48vh, 520px)"
        blocksRtl={ar}
        blocksAr={ar}
        blocksAccent="#0ea5e9"
        visualSettings={{
          titleColor: '#FFFFFF',
          contentAlign: ar ? 'right' : 'left',
          watermarkText: 'SIWIFY • SIWA TOURISM',
        }}
      />
    </div>
  );
}
