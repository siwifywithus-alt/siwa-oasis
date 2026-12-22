'use client';

import React, { useState } from 'react';

interface SocialShareBarProps {
  ar: boolean;
  title: string;
  subtitle: string;
  path: string;
}

export default function SocialShareBar({ ar, title, subtitle, path }: SocialShareBarProps) {
  const [copied, setCopied] = useState(false);

  function currentUrl() {
    if (typeof window === 'undefined') return `https://siwify.com${path}`;
    return `${window.location.origin}${path}`;
  }

  function handleCopy() {
    const url = currentUrl();
    navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  }

  async function handleNativeShare() {
    const url = currentUrl();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text: subtitle, url });
        return;
      } catch {
        // User cancelled or unsupported — fall back to copy
      }
    }
    handleCopy();
  }

  function downloadInstagramStory() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#0b1116');
    grad.addColorStop(0.55, '#1c2820');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.strokeStyle = 'rgba(212,175,55,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 984, 1824);

    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 46px Cairo, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SIWIFY • SIWA OASIS', 540, 220);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 64px Cairo, Inter, sans-serif';
    const words = title.split(' ');
    let line = '';
    let y = 780;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (test.length > 26) {
        ctx.fillText(line, 540, y);
        line = w;
        y += 88;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 540, y);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '34px Cairo, Inter, sans-serif';
    ctx.fillText(subtitle.slice(0, 56), 540, y + 110);

    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(240, 1540, 600, 96);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 38px Cairo, Inter, sans-serif';
    ctx.fillText(`siwify.com${path}`, 540, 1602);

    const a = document.createElement('a');
    a.download = `siwify-story-${path.replace(/[^a-z0-9]+/gi, '-') || 'home'}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  const encodedUrl = encodeURIComponent(`https://siwify.com${path}`);
  const encodedTitle = encodeURIComponent(title);

  return (
    <section
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        maxWidth: 1240,
        margin: '0 auto',
        padding: '0.75rem 1rem',
      }}
    >
      <div
        style={{
          borderRadius: '18px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          padding: '0.9rem 1.2rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>
          {ar
            ? 'شارك الصفحة على فيسبوك وإنستغرام وواتساب:'
            : 'Share on Facebook, Instagram & WhatsApp:'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.76rem', fontWeight: 700 }}>
          <button
            type="button"
            onClick={handleNativeShare}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '10px',
              background: '#0f172a',
              color: '#D4AF37',
              border: '1px solid #D4AF37',
              cursor: 'pointer',
              fontWeight: 800,
            }}
          >
            {ar ? '📤 مشاركة مباشرة' : '📤 Share Now'}
          </button>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '10px',
              background: '#1877F2',
              color: '#ffffff',
              textDecoration: 'none',
            }}
          >
            Facebook
          </a>
          <a
            href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '10px',
              background: '#16a34a',
              color: '#ffffff',
              textDecoration: 'none',
            }}
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={downloadInstagramStory}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #f58529, #dd2a7b, #8134af)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            {ar ? 'تنزيل ستوري إنستغرام (PNG)' : 'Instagram Story PNG'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            style={{
              padding: '0.45rem 0.9rem',
              borderRadius: '10px',
              background: '#f1f5f9',
              color: '#0f172a',
              border: '1px solid #cbd5e1',
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            {copied ? (ar ? '✓ تم النسخ' : '✓ Copied') : ar ? 'نسخ الرابط للبايو' : 'Copy Bio Link'}
          </button>
        </div>
      </div>
    </section>
  );
}
