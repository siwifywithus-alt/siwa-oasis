import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { queryOne, normalizeCustomData } from '@/lib/db';
import { BRAND_CANONICAL_ORIGIN } from '@/lib/brand-assets';

export const runtime = 'nodejs';

function resolveAbsoluteUrl(raw: string | null | undefined, origin: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || /^(data|blob|file):/i.test(trimmed)) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return `${origin}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = (searchParams.get('slug') || '').trim();
  const origin = BRAND_CANONICAL_ORIGIN;

  let siteName = searchParams.get('title')?.trim() || '';
  let description = searchParams.get('desc')?.trim() || '';
  let logoUrl = resolveAbsoluteUrl(searchParams.get('logo'), origin);
  let accent = searchParams.get('color')?.trim() || '#D4AF37';
  let showSiwifyBadge = searchParams.get('showSiwify') !== '0';
  let categoryLabel = searchParams.get('tag')?.trim() || 'Siwa Oasis • Egypt';

  if (slug) {
    try {
      const biz = await queryOne<any>(
        `SELECT b.id, b.slug, b.name, b.name_ar, b.minisite_color, b.custom_data, t.name as type_name, t.name_ar as type_name_ar
         FROM businesses b
         LEFT JOIN business_types t ON t.id = b.type_id
         WHERE b.slug = ? OR b.id = ?
         LIMIT 1`,
        [slug, slug],
      );

      if (biz) {
        const cd = normalizeCustomData(biz.custom_data);
        const identity = { ...(cd?.business_info || {}), ...(cd?.sec_1_identity || {}), ...(cd?.basic || {}) };

        if (!siteName) {
          siteName =
            String(cd?.social_title || '').trim() ||
            String(biz.name_ar || biz.name || slug).trim();
        }
        if (!description) {
          description =
            String(cd?.social_description || '').trim() ||
            String(identity.tagline || cd?.tagline || identity.description || cd?.description || '')
              .replace(/<[^>]*>/g, ' ')
              .trim();
        }
        if (!logoUrl) {
          const candidate =
            cd?.brand_logo ||
            (biz as any).logo_url ||
            identity?.logo ||
            cd?.logo ||
            cd?.hero_image ||
            null;
          logoUrl = resolveAbsoluteUrl(candidate, origin);
        }
        if (!searchParams.get('color') && biz.minisite_color) {
          accent = String(biz.minisite_color).trim() || '#D4AF37';
        }
        if (searchParams.get('showSiwify') === null && cd?.social_show_siwify_badge === false) {
          showSiwifyBadge = false;
        }
        if (!searchParams.get('tag')) {
          categoryLabel = String(biz.type_name_ar || biz.type_name || 'SiWiFy Verified Site');
        }
      }
    } catch {
      // Fallback to query params / defaults
    }
  }

  if (!siteName) siteName = 'SiWiFy Marketplace';
  if (!description) {
    description = 'Verified presence on SiWiFy — Stays, Safaris, Retreats & Investment in Siwa Oasis.';
  }
  if (description.length > 155) {
    description = `${description.slice(0, 152)}...`;
  }

  const isArabic = /[\u0600-\u06FF]/.test(`${siteName} ${description}`);
  const siwifyEmblem = `${origin}/brand/siwify-emblem-128.png?v=siwify-gold-2026-v2`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #070b12 0%, #111927 55%, #090d14 100%)',
          padding: '48px 56px',
          position: 'relative',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Outer gold/brand border */}
        <div
          style={{
            position: 'absolute',
            inset: '20px',
            borderRadius: '24px',
            border: `2px solid ${accent}88`,
            display: 'flex',
          }}
        />

        {/* Top row: Category pill + Smaller SiWiFy Co-Brand Sign */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 18px',
              borderRadius: '999px',
              background: `${accent}22`,
              border: `1px solid ${accent}66`,
              color: '#FDE68A',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            {categoryLabel}
          </div>

          {showSiwifyBadge && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '8px 16px',
                borderRadius: '999px',
                background: 'rgba(15, 23, 42, 0.85)',
                border: '1px solid rgba(212, 175, 55, 0.45)',
              }}
            >
              <img
                src={siwifyEmblem}
                width={28}
                height={28}
                style={{ borderRadius: '6px', objectFit: 'contain' }}
              />
              <span style={{ fontSize: '16px', fontWeight: 800, color: '#D4AF37' }}>
                SiWiFy.com
              </span>
            </div>
          )}
        </div>

        {/* Center row: Website Logo + Title & Description */}
        <div
          style={{
            display: 'flex',
            flexDirection: isArabic ? 'row-reverse' : 'row',
            alignItems: 'center',
            gap: '42px',
            width: '100%',
            zIndex: 2,
          }}
        >
          <div
            style={{
              width: '210px',
              height: '210px',
              borderRadius: '28px',
              background: 'rgba(255,255,255,0.05)',
              border: `2px solid ${accent}99`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              overflow: 'hidden',
              padding: '14px',
            }}
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                width={180}
                height={180}
                style={{ objectFit: 'contain', borderRadius: '18px' }}
              />
            ) : (
              <div
                style={{
                  fontSize: '72px',
                  fontWeight: 900,
                  color: accent,
                  display: 'flex',
                }}
              >
                {siteName.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: isArabic ? 'flex-end' : 'flex-start',
              textAlign: isArabic ? 'right' : 'left',
              flex: 1,
              gap: '16px',
            }}
          >
            <div
              style={{
                fontSize: siteName.length > 28 ? '44px' : '54px',
                fontWeight: 900,
                lineHeight: 1.15,
                color: '#ffffff',
              }}
            >
              {siteName}
            </div>
            <div
              style={{
                fontSize: '24px',
                lineHeight: 1.45,
                color: '#cbd5e1',
                maxWidth: '780px',
              }}
            >
              {description}
            </div>
          </div>
        </div>

        {/* Bottom row: Direct link + 0% Commission */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '18px',
            fontSize: '18px',
            color: '#94a3b8',
            zIndex: 2,
          }}
        >
          <span style={{ color: accent, fontWeight: 700 }}>
            {slug ? `siwify.com/${slug}` : 'siwify.com'}
          </span>
          <span>Siwa Oasis • Direct Contact • 0% Commission</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
