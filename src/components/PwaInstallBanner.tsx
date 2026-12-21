'use client';

import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PwaInstallBanner({ ar = true }: { ar?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Register service worker for PWA / Google Play TWA readiness
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    try {
      if (localStorage.getItem('siwify_pwa_dismissed') === '1') return;
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      if (isStandalone) return;
    } catch {
      return;
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIos = /iphone|ipad|ipod/.test(ua) && !/crios|fxios/.test(ua);
    if (isIos) {
      setIosHint(true);
      setDismissed(false);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (dismissed || (!deferredPrompt && !iosHint)) return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem('siwify_pwa_dismissed', '1');
    } catch {
      // ignore
    }
  }

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDismissed(true);
    }
    setDeferredPrompt(null);
  }

  return (
    <div
      dir={ar ? 'rtl' : 'ltr'}
      style={{
        position: 'fixed',
        bottom: '1rem',
        left: '1rem',
        zIndex: 9980,
        maxWidth: 340,
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid rgba(212,175,55,0.45)',
        borderRadius: '18px',
        padding: '0.85rem 1rem',
        boxShadow: '0 14px 32px rgba(0,0,0,0.35)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '0.76rem',
      }}
    >
      <img
        src="/icons/icon-192x192.png?v=siwify-gold-2026"
        alt="SiWiFy"
        style={{ width: 38, height: 38, borderRadius: '10px', flexShrink: 0 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, color: '#D4AF37', marginBottom: '0.15rem' }}>
          {ar ? 'ثبّت تطبيق SiWiFy' : 'Install SiWiFy App'}
        </div>
        <div style={{ color: '#cbd5e1', lineHeight: 1.4 }}>
          {iosHint
            ? ar
              ? 'اضغط زر المشاركة ⬆ ثم "إضافة إلى الشاشة الرئيسية"'
              : 'Tap Share ⬆ then "Add to Home Screen"'
            : ar
              ? 'تصفح أسرع لسيوة والأنشطة مباشرة من شاشتك'
              : 'Quick access to Siwa stays, safaris & deals'}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        {deferredPrompt && (
          <button
            type="button"
            onClick={install}
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '10px',
              background: '#D4AF37',
              color: '#0f172a',
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            {ar ? 'تثبيت' : 'Install'}
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          style={{
            padding: '0.35rem 0.5rem',
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.1)',
            color: '#cbd5e1',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
