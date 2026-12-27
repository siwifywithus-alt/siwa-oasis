'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Compact 3-language switcher (English / العربية / 中文).
 *
 * Host default:
 * - siwify.com (Vercel) defaults to English ('en') on bare paths
 * - siwafy.com (Cloudflare) defaults to Arabic ('ar') on bare paths
 * Explicit prefixes (/en, /ar, /zh) work on both domains.
 */
export default function LanguageSwitch({
  labelAr = 'عربي',
  labelEn = 'EN',
  labelZh = '中文',
  color,
  borderColor,
}: {
  labelAr?: string;
  labelEn?: string;
  labelZh?: string;
  color?: string;
  borderColor?: string;
} = {}) {
  const pathname = usePathname() || '/';
  const [hostDefault, setHostDefault] = useState<'en' | 'ar'>('en');

  useEffect(() => {
    const h = window.location.hostname.toLowerCase();
    if (h === 'siwafy.com' || h.endsWith('.siwafy.com') || h.endsWith('.workers.dev')) {
      setHostDefault('ar');
    } else {
      setHostDefault('en');
    }
  }, []);

  let activeLocale: 'en' | 'ar' | 'zh' = hostDefault;
  let barePath = pathname;
  if (pathname === '/en' || pathname.startsWith('/en/')) {
    activeLocale = 'en';
    barePath = pathname.slice(3) || '/';
  } else if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    activeLocale = 'ar';
    barePath = pathname.slice(3) || '/';
  } else if (pathname === '/zh' || pathname.startsWith('/zh/')) {
    activeLocale = 'zh';
    barePath = pathname.slice(3) || '/';
  }

  const hrefFor = (loc: 'en' | 'ar' | 'zh') => {
    if (loc === hostDefault) return barePath;
    return `/${loc}${barePath === '/' ? '' : barePath}`;
  };

  const options: Array<{ code: 'en' | 'ar' | 'zh'; label: string }> = [
    { code: 'en', label: labelEn },
    { code: 'ar', label: labelAr },
    { code: 'zh', label: labelZh },
  ];

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        borderRadius: '999px',
        border: `1px solid ${borderColor || 'rgba(212, 175, 55, 0.35)'}`,
        padding: '2px',
        gap: '2px',
        flexShrink: 0,
      }}
    >
      {options.map((opt) => {
        const isActive = activeLocale === opt.code;
        return (
          <Link
            key={opt.code}
            href={hrefFor(opt.code)}
            aria-label={opt.label}
            title={opt.label}
            style={{
              textDecoration: 'none',
              fontWeight: 800,
              fontSize: '0.72rem',
              letterSpacing: '0.2px',
              padding: '0.35rem 0.6rem',
              borderRadius: '999px',
              background: isActive ? 'rgba(212, 175, 55, 0.25)' : 'transparent',
              color: isActive ? '#D4AF37' : (color || 'inherit'),
              whiteSpace: 'nowrap',
              transition: 'background 0.2s ease',
            }}
          >
            {opt.label}
          </Link>
        );
      })}
    </div>
  );
}
