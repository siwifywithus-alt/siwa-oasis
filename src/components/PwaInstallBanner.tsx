'use client';

import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function PwaInstallBanner({ ar = true }: { ar?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    try {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true;
      if (standalone) {
        setIsStandalone(true);
        return;
      }
      if (localStorage.getItem('siwify_pwa_dismissed') !== '1') {
        const ua = window.navigator.userAgent.toLowerCase();
        const isIos = /iphone|ipad|ipod/.test(ua) && !/crios|fxios/.test(ua);
        if (isIos) {
          setIosHint(true);
          setDismissed(false);
        }
      }
    } catch {
      // ignore
    }

    const ua = window.navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua) && !/crios|fxios/.test(ua)) {
      setIosHint(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      try {
        if (localStorage.getItem('siwify_pwa_dismissed') !== '1') {
          setDismissed(false);
        }
      } catch {
        setDismissed(false);
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    const onOpenInstall = () => {
      if (deferredPrompt) {
        deferredPrompt.prompt().catch(() => {});
      } else {
        setGuideOpen(true);
      }
    };
    window.addEventListener('siwify:install-app', onOpenInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('siwify:install-app', onOpenInstall);
    };
  }, [deferredPrompt]);

  if (isStandalone) return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem('siwify_pwa_dismissed', '1');
    } catch {
      // ignore
    }
  }

  async function install() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDismissed(true);
        setGuideOpen(false);
      }
      setDeferredPrompt(null);
      return;
    }
    setGuideOpen(true);
  }

  // Always show a compact "App" button on every website when full banner is collapsed
  if (dismissed || (!deferredPrompt && !iosHint)) {
    return (
      <>
        <button
          type="button"
          onClick={install}
          dir={ar ? 'rtl' : 'ltr'}
          aria-label={ar ? 'تثبيت التطبيق' : 'Install App'}
          style={{
            position: 'fixed',
            bottom: '1rem',
            left: '1rem',
            zIndex: 9990,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.5rem 0.9rem',
            borderRadius: '999px',
            background: '#0f172a',
            color: '#D4AF37',
            border: '1.5px solid rgba(212,175,55,0.65)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.28)',
            fontSize: '0.76rem',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <img
            src="/icons/icon-192x192.png?v=siwify-gold-2026"
            alt=""
            style={{ width: 20, height: 20, borderRadius: '5px' }}
          />
          <span>{ar ? 'تطبيق الجوال' : 'App'}</span>
        </button>

        {guideOpen && (
          <div
            onClick={() => setGuideOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9995,
              background: 'rgba(15,23,42,0.65)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              dir={ar ? 'rtl' : 'ltr'}
              style={{
                maxWidth: 420,
                width: '100%',
                background: '#0f172a',
                color: '#f8fafc',
                border: '1.5px solid #D4AF37',
                borderRadius: '20px',
                padding: '1.25rem',
                boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
                fontSize: '0.82rem',
                lineHeight: 1.6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <strong style={{ color: '#D4AF37', fontSize: '0.95rem' }}>
                  📲 {ar ? 'تثبيت التطبيق على جهازك أو جوالك' : 'Install App on Device or Mobile'}
                </strong>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none', borderRadius: 8, padding: '0.25rem 0.55rem', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>
              <ul style={{ margin: 0, paddingInlineStart: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', color: '#e2e8f0' }}>
                <li>
                  <strong>{ar ? 'أندرويد (Chrome):' : 'Android (Chrome):'}</strong>{' '}
                  {ar ? 'اضغط قائمة المتصفح (⋮) ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' : 'Tap browser menu (⋮) → "Install app" or "Add to Home screen".'}
                </li>
                <li>
                  <strong>{ar ? 'آيفون / آيباد (Safari):' : 'iPhone / iPad (Safari):'}</strong>{' '}
                  {ar ? 'اضغط زر المشاركة (⬆) ثم اختر «إضافة إلى الشاشة الرئيسية».' : 'Tap Share (⬆) → "Add to Home Screen".'}
                </li>
                <li>
                  <strong>{ar ? 'الكمبيوتر (Chrome / Edge):' : 'PC / Laptop (Chrome / Edge):'}</strong>{' '}
                  {ar ? 'اضغط أيقونة التثبيت في شريط العنوان أعلى المتصفح.' : 'Click the Install icon in the browser address bar.'}
                </li>
              </ul>
            </div>
          </div>
        )}
      </>
    );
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
