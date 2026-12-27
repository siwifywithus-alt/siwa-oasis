import type { Language } from './types';

const DEFAULTS: Record<Language, {
  brand: string;
  brandLabel: string;
  tagline: string;
  footer: string;
  title: string;
  description: string;
}> = {
  ar: {
    brand: 'سيوة أجرو',
    brandLabel: 'SIWA AGRO',
    tagline: 'نموذج خدمات واستثمارات الزراعة في واحة سيوة',
    footer: 'نموذج قطاع الخدمات الزراعية في سيوة — البذور والتربة والمياه',
    title: 'سيوة أجرو | نموذج شركات الخدمات الزراعية في واحة سيوة',
    description: 'نموذج متكامل لشركات الخدمات والاستثمارات الزراعية في واحة سيوة: تحليل التربة والمياه، الري بالطاقة الشمسية، وإدارة المزارع.',
  },
  en: {
    brand: 'Siwa Agro',
    brandLabel: 'SIWA AGRO',
    tagline: 'Siwa Oasis Agriculture Services & Farm Advisory Prototype',
    footer: 'Siwa Agriculture Services Prototype — Seeds, Soil & Solar Irrigation',
    title: 'Siwa Agro | Siwa Agriculture Services Prototype',
    description: 'Prototype portal for Siwa Oasis agricultural service companies: soil & water assessment, solar irrigation, and farm operations.',
  },
  nl: {
    brand: 'Siwa Agro',
    brandLabel: 'SIWA AGRO',
    tagline: 'Prototype voor agrarische dienstverlening in de Siwa-oase',
    footer: 'Siwa Agriculture Services Prototype — Zaden, bodem en zonne-irrigatie',
    title: 'Siwa Agro | Prototype voor agrarische diensten in Siwa',
    description: 'Prototypeportaal voor agrarische dienstverleners in de Siwa-oase: bodem- en wateronderzoek, zonne-irrigatie en bedrijfsbeheer.',
  },
};

export function siteBrand(language: Language, fallback: string): string {
  return DEFAULTS[language].brand || fallback;
}

export function brandLabel(language: Language): string {
  return DEFAULTS[language].brandLabel || 'SIWA AGRO';
}

export function siteTagline(language: Language, fallback: string): string {
  return DEFAULTS[language].tagline || fallback;
}

export function siteFooter(language: Language, fallback: string): string {
  return DEFAULTS[language].footer || fallback;
}

export function siteTitle(language: Language, fallback: string): string {
  return DEFAULTS[language].title || fallback;
}

export function siteDescription(language: Language, fallback: string): string {
  return DEFAULTS[language].description || fallback;
}

export function rebrandText(text: string, language: Language): string {
  const brand = DEFAULTS[language].brand;
  return text.replace(/Farmawi Without Limits|Farmawi Zonder Grenzen|Farmawi|فرماوي بلا حدود|فرماوي/g, brand);
}
