'use client';

import React from 'react';
import { extractYouTubeId } from '@/components/YouTubeFacade';

export interface LiveSlidePreviewProps {
  type?: string;
  mediaUrl?: string | null;
  title?: string;
  subtitle?: string;
  caption?: string;
  ctaText?: string;
  overlayOpacity?: number;
  imageFit?: 'cover' | 'contain';
  imagePosition?: string;
  titleColor?: string;
  subtitleColor?: string;
  captionColor?: string;
  ctaColor?: string;
  ctaBgColor?: string;
  fontFamily?: string;
  titleDir?: string;
  ytCaptionsEnabled?: boolean;
  ytCaptionLang?: string;
  ytTranslationLang?: string;
  label?: string;
}

export default function LiveSlidePreview({
  type = 'image',
  mediaUrl,
  title,
  subtitle,
  caption,
  ctaText,
  overlayOpacity = 0.45,
  imageFit = 'cover',
  imagePosition = 'center',
  titleColor = '#ffffff',
  subtitleColor = 'rgba(255,255,255,0.88)',
  captionColor = '#F5E6AD',
  ctaColor = '#0f172a',
  ctaBgColor = '#D4AF37',
  fontFamily,
  titleDir = 'auto',
  ytCaptionsEnabled = true,
  ytCaptionLang = 'en',
  ytTranslationLang = '',
  label = 'Live Slide Preview',
}: LiveSlidePreviewProps) {
  const cleanUrl = (mediaUrl || '').trim();
  const ytId = type === 'youtube' ? extractYouTubeId(cleanUrl) : null;
  const ccLang = (ytTranslationLang && ytTranslationLang !== 'none' ? ytTranslationLang : ytCaptionLang && ytCaptionLang !== 'auto' ? ytCaptionLang : 'en').slice(0, 2);

  return (
    <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(212, 175, 55, 0.35)', background: '#070b14' }}>
      <div style={{ padding: '0.45rem 0.85rem', background: 'rgba(212, 175, 55, 0.12)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', fontWeight: 800, color: '#F5E6AD' }}>
        <span>👁️ {label}</span>
        <span style={{ opacity: 0.75, textTransform: 'uppercase' }}>{type}</span>
      </div>
      <div style={{ position: 'relative', minHeight: 230, display: 'flex', alignItems: 'flex-end', overflow: 'hidden', fontFamily: fontFamily || 'inherit' }}>
        {type === 'youtube' && ytId ? (
          <iframe
            key={`${ytId}-${ccLang}-${ytCaptionsEnabled ? 'cc' : 'nocc'}`}
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=0&mute=1&playsinline=1&controls=1&modestbranding=1&rel=0&cc_load_policy=${ytCaptionsEnabled ? '1' : '0'}&cc_lang_pref=${encodeURIComponent(ccLang)}&hl=${encodeURIComponent(ccLang)}`}
            title={title || 'YouTube Slide Preview'}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        ) : type === 'video' && cleanUrl ? (
          <video
            src={cleanUrl}
            muted
            loop
            playsInline
            controls
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: imageFit }}
          />
        ) : cleanUrl ? (
          <img
            src={cleanUrl}
            alt={title || 'Slide Preview'}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: imageFit, objectPosition: imagePosition }}
          />
        ) : (
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #102018 0%, #1d3528 55%, #0b1220 100%)' }} />
        )}

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, rgba(7,11,20,${Math.max(0.1, overlayOpacity * 0.45)}) 0%, rgba(7,11,20,${Math.min(0.92, overlayOpacity + 0.35)}) 100%)`,
            pointerEvents: 'none',
          }}
        />

        <div dir={titleDir as any} style={{ position: 'relative', zIndex: 2, padding: '1.35rem', width: '100%', pointerEvents: 'none' }}>
          {caption && (
            <div style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '1px', textTransform: 'uppercase', color: captionColor, marginBottom: '0.35rem' }}>
              {caption}
            </div>
          )}
          <div style={{ fontSize: '1.25rem', fontWeight: 900, color: titleColor, lineHeight: 1.25, marginBottom: '0.35rem' }}>
            {title || 'Slide Title Preview'}
          </div>
          {subtitle && (
            <div style={{ fontSize: '0.85rem', color: subtitleColor, lineHeight: 1.5, maxWidth: 640, marginBottom: ctaText ? '0.75rem' : 0 }}>
              {subtitle}
            </div>
          )}
          {ctaText && (
            <span style={{ display: 'inline-block', padding: '0.45rem 0.95rem', borderRadius: 10, background: ctaBgColor, color: ctaColor, fontWeight: 800, fontSize: '0.78rem' }}>
              {ctaText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
