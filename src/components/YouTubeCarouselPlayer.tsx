'use client';
// ELITE REBUILD: 2026-05-05-23:55 (Cache Purge)

import React, { useState, useRef, useEffect, useCallback, useId, useImperativeHandle, forwardRef } from 'react';
import type { TextDirection } from '@/lib/slide-typography';

export interface YouTubePlayerHandle {
  setMutedSync: (nextMuted: boolean) => void;
  togglePlaySync: () => void;
}

interface YouTubeCue {
  startSec: number;
  endSec: number;
  text: string;
  translatedText?: string;
}

interface YouTubeCarouselPlayerProps {
  videoId: string;
  isActive: boolean;
  title?: string;
  showControls?: boolean;
  autoplay?: boolean;
  muted?: boolean;
  maxDuration?: number;
  captionsEnabled?: boolean;
  captionLang?: string;
  translationLang?: string;
  showOriginalCaption?: boolean;
  captionPosition?: 'bottom' | 'top' | 'middle';
  captionSize?: number;
  captionColor?: string;
  captionBgColor?: string;
  captionFont?: string;
  captionDir?: TextDirection;
  translationSize?: number;
  translationColor?: string;
  translationFont?: string;
  translationDir?: TextDirection;
}

declare global {
  interface Window {
    onYouTubeIframeAPIReady: () => void;
    YT: any;
    __ytInitQueue: Array<() => void>;
  }
}

const YouTubeCarouselPlayer = forwardRef<YouTubePlayerHandle, YouTubeCarouselPlayerProps>(function YouTubeCarouselPlayer({
  videoId,
  isActive,
  title = 'Video',
  showControls = true,
  autoplay = true,
  muted = true,
  maxDuration,
  captionsEnabled = false,
  captionLang = 'auto',
  translationLang = '',
  showOriginalCaption = true,
  captionPosition = 'bottom',
  captionSize,
  captionColor = '#FFFFFF',
  captionBgColor = 'rgba(15, 23, 42, 0.78)',
  captionFont,
  captionDir = 'auto',
  translationSize,
  translationColor = '#FDE68A',
  translationFont,
  translationDir = 'auto',
}, ref) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ccActive, setCcActive] = useState(captionsEnabled);
  const [cues, setCues] = useState<YouTubeCue[]>([]);
  const [activeCue, setActiveCue] = useState<YouTubeCue | null>(null);
  const playerRef = useRef<any>(null);
  const skipNextMuteEffectRef = useRef(false);
  const reactId = useId().replace(/:/g, '_');
  const containerId = useRef(`yt-player-${reactId}`);

  // Resolve target caption/translation language for YouTube's native CC engine
  const siteLang = typeof document !== 'undefined' ? (document.documentElement.lang || 'en').slice(0, 2) : 'en';
  const effectiveCaptionLang =
    (translationLang && translationLang !== 'none' ? translationLang : '') ||
    (captionLang && captionLang !== 'auto' ? captionLang : '') ||
    siteLang ||
    'en';

  useEffect(() => {
    setCcActive(captionsEnabled);
  }, [captionsEnabled]);

  // Sync YouTube native captions module when ccActive or language changes
  useEffect(() => {
    const p = playerRef.current;
    if (!p || !isLoaded) return;
    try {
      if (ccActive) {
        p.loadModule?.('captions');
        p.setOption?.('captions', 'track', { languageCode: effectiveCaptionLang });
      } else {
        p.unloadModule?.('captions');
      }
    } catch { /* ignore */ }
  }, [ccActive, effectiveCaptionLang, isLoaded]);

  // Fetch captions + optional translation from our server endpoint
  useEffect(() => {
    if (!videoId || !ccActive) return;
    let cancelled = false;
    const params = new URLSearchParams({ videoId });
    if (captionLang && captionLang !== 'auto') params.set('lang', captionLang);
    if (translationLang && translationLang !== 'none') params.set('tlang', translationLang);

    fetch(`/api/youtube/captions?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.cues)) {
          setCues(data.cues);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [videoId, ccActive, captionLang, translationLang]);

  // Sync active subtitle cue with YouTube player playback time
  useEffect(() => {
    if (!ccActive || !isActive || !isLoaded || cues.length === 0) {
      setActiveCue(null);
      return;
    }
    const syncTimer = setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;
      const t = p.getCurrentTime();
      const match = cues.find((c) => t >= c.startSec && t <= c.endSec) || null;
      setActiveCue(match);
    }, 250);
    return () => clearInterval(syncTimer);
  }, [ccActive, isActive, isLoaded, cues]);

  // 1. Load YouTube API (only once per page)
  useEffect(() => {
    if (!window.YT) {
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    }
  }, []);

  // 2. Initialize Player — uses a queue so multiple players on the same page all init
  const initPlayer = useCallback(() => {
    if (playerRef.current) return;
    if (!window.YT || !window.YT.Player) return;
    const el = document.getElementById(containerId.current);
    if (!el) return;
    
      // Always use exact browser origin so YouTube enablejsapi postMessage commands never mismatch host
      const origin = typeof window !== 'undefined'
        ? window.location.origin
        : (process.env.NEXT_PUBLIC_APP_URL || '');
    
    playerRef.current = new window.YT.Player(containerId.current, {
      videoId: videoId,
      playerVars: {
        autoplay: autoplay && isActive ? 1 : 0,
        controls: 1,
        modestbranding: 1,
        rel: 0,
        showinfo: 0,
        iv_load_policy: 3,
        cc_load_policy: ccActive ? 1 : 0,
        cc_lang_pref: effectiveCaptionLang,
        hl: effectiveCaptionLang,
        mute: muted ? 1 : 0, // Respect current mute state (muted=1 only for initial autoplay)
        enablejsapi: 1,
        origin: origin,
        playsinline: 1
      },
      events: {
        onReady: (event: any) => {
          setIsLoaded(true);
          try {
            const iframe = event.target.getIframe?.();
            if (iframe) {
              iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
              iframe.setAttribute('playsinline', '1');
            }
          } catch { /* ignore */ }
          console.log('✓ YouTube Player Ready:', videoId);
          if (isActive && autoplay) {
            if (muted) {
              event.target.mute();
            } else {
              event.target.unMute();
              event.target.setVolume(100);
            }
            event.target.playVideo();
            setIsPlaying(true);
          } else {
            // SILENT PRE-WARM: Play for 1ms and pause to force buffering
            event.target.mute();
            event.target.playVideo();
            setTimeout(() => {
              if (!isActive) event.target.pauseVideo();
            }, 100);
          }
        },
          onError: (event: any) => {
            const errorCode = event.data;
            const errors: Record<number, string> = {
              2: 'Invalid parameter',
              5: 'HTML5 player error',
              100: 'Video not found',
              101: 'Video owner does not allow embedding',
              150: 'Same as 101 (embedding disabled)'
            };
            const errorMsg = errors[errorCode] || `Unknown error (${errorCode})`;
            setError(errorMsg);
            console.error('❌ YouTube Player Error:', errorMsg, '- Video ID:', videoId);
          },
        onStateChange: (event: any) => {
          if (event.data === window.YT.PlayerState.PLAYING) setIsPlaying(true);
          if (event.data === window.YT.PlayerState.PAUSED) setIsPlaying(false);
          // Auto-loop for cinematic background effect
          if (event.data === window.YT.PlayerState.ENDED) {
             event.target.playVideo();
          }
        }
      }
    });
  }, [videoId, isActive, autoplay]);

  useEffect(() => {
    if (window.YT && window.YT.Player) {
      // API already loaded — init immediately
      initPlayer();
    } else {
      // Queue this player's init using a global callback list
      if (!window.__ytInitQueue) window.__ytInitQueue = [];
      window.__ytInitQueue.push(initPlayer);
      
      // Set (or chain) the global ready callback
      if (!window.onYouTubeIframeAPIReady) {
        window.onYouTubeIframeAPIReady = () => {
          (window.__ytInitQueue || []).forEach((fn: any) => fn());
          window.__ytInitQueue = [];
        };
      }
    }
    return () => {
      // Remove from queue on unmount
      if (window.__ytInitQueue) {
        window.__ytInitQueue = (window.__ytInitQueue || []).filter((fn: any) => fn !== initPlayer);
      }
    };
  }, [initPlayer]);

  // 3. Handle Active State Changes (Play/Pause)
  useEffect(() => {
    if (isLoaded && playerRef.current) {
      if (isActive) {
        playerRef.current.playVideo();
        setIsPlaying(true);
      } else {
        playerRef.current.pauseVideo();
        setIsPlaying(false);
      }
    }
  }, [isActive, isLoaded]);

  // 4. Handle Mute State Changes
  useEffect(() => {
    if (skipNextMuteEffectRef.current) {
      skipNextMuteEffectRef.current = false;
      return;
    }
    if (isLoaded && playerRef.current) {
      if (muted) {
        playerRef.current.mute?.();
      } else {
        playerRef.current.unMute?.();
        playerRef.current.setVolume?.(100);
      }
    }
  }, [muted, isLoaded]);

  useImperativeHandle(ref, () => ({
    setMutedSync: (nextMuted: boolean) => {
      const p = playerRef.current;
      if (!p) return;
      try {
        // Unlock mobile audio context synchronously inside user gesture
        if (!nextMuted && typeof window !== 'undefined') {
          const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});
          }
        }
        if (nextMuted) {
          p.mute?.();
        } else {
          p.unMute?.();
          p.setVolume?.(100);
          p.playVideo?.();
          setIsPlaying(true);

          // On Android Chrome / iOS Safari, cross-origin postMessage unMute() is often
          // ignored because the user gesture doesn't cross into the youtube.com iframe.
          // Synchronously reloading the iframe src inside the click handler with mute=0
          // carries the user gesture so Android Chrome plays with full sound immediately.
          const isTouchDevice =
            typeof window !== 'undefined' &&
            ('ontouchstart' in window || navigator.maxTouchPoints > 0);
          if (isTouchDevice) {
            skipNextMuteEffectRef.current = true;
            const t = typeof p.getCurrentTime === 'function' ? Math.floor(p.getCurrentTime()) : 0;
            const iframe = typeof p.getIframe === 'function' ? p.getIframe() : null;
            if (iframe && typeof iframe.src === 'string') {
              const origin = encodeURIComponent(window.location.origin);
              const ccParams = `&cc_load_policy=${ccActive ? 1 : 0}&cc_lang_pref=${encodeURIComponent(effectiveCaptionLang)}&hl=${encodeURIComponent(effectiveCaptionLang)}`;
              iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
              iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&playsinline=1&controls=1&modestbranding=1&rel=0&enablejsapi=1&origin=${origin}&start=${t}${ccParams}`;
            }
          }
        }
      } catch { /* ignore */ }
    },
    togglePlaySync: () => {
      const p = playerRef.current;
      if (!p) return;
      try {
        if (isPlaying) {
          p.pauseVideo?.();
        } else {
          p.playVideo?.();
        }
      } catch { /* ignore */ }
    },
  }), [isPlaying]);

  const togglePlay = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.unMute();
      playerRef.current.playVideo();
    }
  };

  const unmute = (e?: React.MouseEvent) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (playerRef.current) {
      playerRef.current.unMute();
      playerRef.current.setVolume(100);
      setIsPlaying(true);
      playerRef.current.playVideo();
    }
  };

  const [showUpgradeOverlay, setShowUpgradeOverlay] = useState(false);
  const timeCheckInterval = useRef<any>(null);

  useEffect(() => {
    // Only enforce the limit if maxDuration is a positive number
    if (isPlaying && maxDuration && maxDuration > 0 && playerRef.current) {
      timeCheckInterval.current = setInterval(() => {
        if (!playerRef.current || !playerRef.current.getCurrentTime) return;
        const currentTime = playerRef.current.getCurrentTime();
        if (currentTime >= maxDuration) {
          playerRef.current.pauseVideo();
          setIsPlaying(false);
          setShowUpgradeOverlay(true);
          clearInterval(timeCheckInterval.current);
        }
      }, 1000);
    } else {
      clearInterval(timeCheckInterval.current);
    }
    return () => clearInterval(timeCheckInterval.current);
  }, [isPlaying, maxDuration]);

  const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', clipPath: 'inset(0)', background: '#000', zIndex: 0 }}>
      <div id={containerId.current} style={{ 
        position: 'absolute', 
        inset: 0,
        width: '100%', 
        height: '100%', 
        pointerEvents: showControls && isActive ? 'auto' : 'none',
        filter: showUpgradeOverlay ? 'blur(10px) brightness(0.4)' : 'none',
        transition: 'filter 0.8s ease'
      }}></div>

      {/* 🔇 MINIMALIST AUDIO & CC CONTROLS (Only when showControls=true; parent carousel renders unified bar when false) */}
      {!showUpgradeOverlay && showControls && (
        <div
          style={{
            position: 'absolute',
            bottom: '40px',
            right: '40px',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setCcActive((prev) => !prev);
            }}
            title={ccActive ? 'Hide YouTube Captions' : 'Show YouTube Captions & Translation'}
            style={{
              cursor: 'pointer',
              background: ccActive ? '#D4AF37' : 'rgba(255,255,255,0.1)',
              color: ccActive ? '#0f172a' : '#fff',
              backdropFilter: 'blur(10px)',
              height: '44px',
              padding: '0 14px',
              borderRadius: '999px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.2)',
              fontWeight: 900,
              fontSize: '0.75rem',
              letterSpacing: '0.5px',
            }}
          >
            CC
          </button>
          <div
            onClick={unmute}
            style={{
              cursor: 'pointer',
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.2)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
          >
            <i className="fas fa-volume-up" style={{ color: '#fff', fontSize: '0.8rem' }}></i>
          </div>
        </div>
      )}

      {/* 💬 LIVE YOUTUBE CAPTIONS & TRANSLATION OVERLAY */}
      {!showUpgradeOverlay && ccActive && activeCue && (activeCue.text || activeCue.translatedText) && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            ...(captionPosition === 'top'
              ? { top: '4.5rem' }
              : captionPosition === 'middle'
                ? { top: '50%', transform: 'translate(-50%, -50%)' }
                : { bottom: '5.5rem' }),
            zIndex: 95,
            maxWidth: 'min(880px, 90vw)',
            padding: '0.65rem 1.25rem',
            borderRadius: '14px',
            background: captionBgColor || 'rgba(15, 23, 42, 0.78)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.16)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
            pointerEvents: 'none',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.3rem',
          }}
        >
          {(showOriginalCaption || !activeCue.translatedText) && activeCue.text && (
            <div
              dir={captionDir}
              style={{
                color: captionColor || '#FFFFFF',
                fontSize: captionSize && captionSize > 0 ? `${captionSize}rem` : 'clamp(0.9rem, 1.5vw, 1.15rem)',
                fontFamily: captionFont || 'inherit',
                fontWeight: 600,
                lineHeight: 1.45,
                textShadow: '0 1px 4px rgba(0,0,0,0.65)',
              }}
            >
              {activeCue.text}
            </div>
          )}
          {activeCue.translatedText && (
            <div
              dir={translationDir}
              style={{
                color: translationColor || '#FDE68A',
                fontSize: translationSize && translationSize > 0 ? `${translationSize}rem` : 'clamp(0.95rem, 1.65vw, 1.25rem)',
                fontFamily: translationFont || captionFont || 'inherit',
                fontWeight: 800,
                lineHeight: 1.45,
                textShadow: '0 1px 4px rgba(0,0,0,0.75)',
              }}
            >
              {activeCue.translatedText}
            </div>
          )}
        </div>
      )}

      {showUpgradeOverlay && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(4px)' }}>
          <div style={{ 
            background: '#1e293b', padding: '3rem', borderRadius: '24px', border: '1px solid #D4AF37', 
            textAlign: 'center', maxWidth: '400px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
            animation: 'slide-up-fade 0.5s ease-out'
          }}>
            <div style={{ width: '60px', height: '60px', background: 'rgba(212,175,55,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', color: '#D4AF37' }}>
              <i className="fas fa-crown fa-2x"></i>
            </div>
            <h3 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 900, marginBottom: '1rem' }}>TEASER COMPLETE</h3>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              You are experiencing a 30-second Free Trial preview. Upgrade to **Gold Premier** to unlock full-length cinematic stories.
            </p>
            <button style={{ background: '#D4AF37', color: '#1a1a2e', border: 'none', padding: '1rem 2rem', borderRadius: '12px', fontWeight: 900, cursor: 'pointer', width: '100%', fontSize: '0.8rem', letterSpacing: '1px' }}>
              UPGRADE TO GOLD
            </button>
          </div>
          <style>{`
            @keyframes slide-up-fade {
              from { transform: translateY(20px); opacity: 0; }
              to { transform: translateY(0); opacity: 1; }
            }
          `}</style>
        </div>
      )}

      {!isLoaded && (
        <div style={{ position: 'absolute', inset: 0, background: `url(${thumbnailUrl}) center/cover`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <div style={{ color: '#fff', background: 'rgba(0,0,0,0.5)', padding: '1rem 2rem', borderRadius: '4px' }}>
              <i className="fas fa-spinner fa-spin"></i> LOADING STORY...
           </div>
        </div>
      )}

    </div>
  );
});

export default YouTubeCarouselPlayer;
