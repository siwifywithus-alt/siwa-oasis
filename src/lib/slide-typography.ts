export type TextDirection = 'auto' | 'rtl' | 'ltr';

export interface FontOption {
  value: string;
  label: string;
}

export const CAROUSEL_FONT_OPTIONS: FontOption[] = [
  { value: '', label: 'Default (Inherit)' },
  { value: "'Cairo', sans-serif", label: 'Cairo (Arabic / Modern)' },
  { value: "'Tajawal', sans-serif", label: 'Tajawal (Arabic / Clean)' },
  { value: "'Almarai', sans-serif", label: 'Almarai (Arabic / Geometric)' },
  { value: "'IBM Plex Sans Arabic', sans-serif", label: 'IBM Plex Sans Arabic' },
  { value: "'Amiri', serif", label: 'Amiri (Arabic / Classic Serif)' },
  { value: "'Inter', sans-serif", label: 'Inter (Modern)' },
  { value: "'Outfit', sans-serif", label: 'Outfit (Clean)' },
  { value: "'Montserrat', sans-serif", label: 'Montserrat (Bold)' },
  { value: "'Playfair Display', serif", label: 'Playfair Display (Elegant)' },
  { value: "'Cinzel', serif", label: 'Cinzel (Luxury)' },
  { value: "'Lora', serif", label: 'Lora (Classic)' },
];

export const YOUTUBE_CAPTION_LANGUAGES = [
  { code: 'auto', label: 'Auto (Video Default)' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'en', label: 'English' },
  { code: 'nl', label: 'Dutch (Nederlands)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'it', label: 'Italian (Italiano)' },
];

export const YOUTUBE_TRANSLATION_LANGUAGES = [
  { code: '', label: 'None (Original Only)' },
  { code: 'ar', label: 'Arabic (العربية)' },
  { code: 'en', label: 'English' },
  { code: 'nl', label: 'Dutch (Nederlands)' },
  { code: 'fr', label: 'French (Français)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'es', label: 'Spanish (Español)' },
  { code: 'it', label: 'Italian (Italiano)' },
];

export interface SlideTextStyling {
  textAlign?: 'center' | 'left' | 'right';
  textDir?: TextDirection;
  fontFamily?: string;

  titleColor?: string;
  titleSize?: number;
  titleFont?: string;
  titleDir?: TextDirection;

  subtitleColor?: string;
  subtitleSize?: number;
  subtitleFont?: string;
  subtitleDir?: TextDirection;

  captionColor?: string;
  captionBgColor?: string;
  captionSize?: number;
  captionFont?: string;
  captionDir?: TextDirection;

  ctaColor?: string;
  ctaBgColor?: string;
  ctaSize?: number;
  ctaFont?: string;
  ctaDir?: TextDirection;
}

export interface YouTubeCaptionSettings {
  ytCaptionsEnabled?: boolean;
  ytCaptionLang?: string;
  ytTranslationLang?: string;
  ytShowOriginal?: boolean;
  ytCaptionPosition?: 'bottom' | 'top' | 'middle';

  ytCaptionSize?: number;
  ytCaptionColor?: string;
  ytCaptionBgColor?: string;
  ytCaptionFont?: string;
  ytCaptionDir?: TextDirection;

  ytTranslationSize?: number;
  ytTranslationColor?: string;
  ytTranslationFont?: string;
  ytTranslationDir?: TextDirection;
}

export interface CarouselVisualSettings {
  titleSize?: number;
  subtitleSize?: number;
  titleColor?: string;
  subtitleColor?: string;
  captionColor?: string;
  captionSize?: number;
  ctaColor?: string;
  ctaBgColor?: string;
  ctaSize?: number;
  contentAlign?: 'center' | 'left' | 'right';
  contentDir?: TextDirection;
  primaryFont?: string;
  watermarkText?: string;
}

export function resolveDir(dir?: TextDirection, fallback: TextDirection = 'auto'): 'auto' | 'rtl' | 'ltr' {
  if (dir === 'rtl' || dir === 'ltr' || dir === 'auto') return dir;
  return fallback;
}
