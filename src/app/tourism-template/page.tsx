import type { Metadata } from 'next';
import TourismPortalClient from '@/components/tourism-template/TourismPortalClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'SIWAWE | Luxury Siwa Oasis Tours, Retreats, Eco-Lodges, Dining & Glory Nights',
  description:
    'Bespoke Siwa Oasis luxury tourism: private 4x4 Great Sand Sea safaris, healing salt-lake retreats, Kershef eco-lodges, fine oasis dining & stargazing nights. Tailored for European, Chinese & Arab travelers.',
  keywords: [
    'Siwa Oasis luxury tours',
    'Siwa retreat',
    'Siwa eco lodge',
    'Great Sand Sea safari',
    'Siwa stargazing',
    '埃及锡瓦绿洲奢华旅游',
    '锡瓦盐湖疗愈静修',
    'سيوة سياحة فاخرة',
    'siwawe.com',
  ],
  alternates: {
    canonical: 'https://siwawe.com',
    languages: {
      en: 'https://siwawe.com',
      ar: 'https://siwawe.com/ar',
      zh: 'https://siwawe.com/zh',
      fr: 'https://siwawe.com',
      de: 'https://siwawe.com',
      'x-default': 'https://siwawe.com',
    },
  },
  openGraph: {
    title: 'SIWAWE — Luxury Siwa Oasis Tours, Retreats & Glory Nights Under Stars',
    description:
      'Private Siwa safaris, eco-lodges, wellness retreats, fine desert dining & astronomical stargazing nights.',
    url: 'https://siwawe.com',
    type: 'website',
  },
};

export default function TourismTemplatePage() {
  return <TourismPortalClient businessName="SIWAWE" initialLang="en" domain="siwawe.com" />;
}
