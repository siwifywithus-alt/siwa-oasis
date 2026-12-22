import { NextRequest, NextResponse } from 'next/server';

interface CaptionTrackInfo {
  baseUrl: string;
  languageCode: string;
  name: string;
  kind?: string;
  isTranslatable: boolean;
}

export interface YouTubeCue {
  startSec: number;
  endSec: number;
  text: string;
  translatedText?: string;
}

function extractYouTubeId(input: string): string | null {
  if (!input) return null;
  const patterns = [
    /(?:v=|v\/|vi\/|vi=|video\/|embed\/|youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/shorts\/)([^#&?\s]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = input.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}

function extractJsonObjectAfter(source: string, marker: string): any | null {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf('{', idx + marker.length);
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(source.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function parseJson3Events(payload: any): Array<{ startSec: number; endSec: number; text: string }> {
  const events = Array.isArray(payload?.events) ? payload.events : [];
  const cues: Array<{ startSec: number; endSec: number; text: string }> = [];

  for (const ev of events) {
    if (!ev || typeof ev.tStartMs !== 'number' || !Array.isArray(ev.segs)) continue;
    const text = ev.segs
      .map((s: any) => (typeof s?.utf8 === 'string' ? s.utf8 : ''))
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text) continue;
    const startSec = ev.tStartMs / 1000;
    const durationSec = typeof ev.dDurationMs === 'number' && ev.dDurationMs > 0 ? ev.dDurationMs / 1000 : 3.5;
    cues.push({
      startSec,
      endSec: startSec + durationSec,
      text,
    });
  }

  return cues;
}

function mergeCues(
  original: Array<{ startSec: number; endSec: number; text: string }>,
  translated: Array<{ startSec: number; endSec: number; text: string }>,
): YouTubeCue[] {
  if (translated.length === 0) {
    return original.map((c) => ({ ...c }));
  }
  if (original.length === 0) {
    return translated.map((c) => ({
      startSec: c.startSec,
      endSec: c.endSec,
      text: '',
      translatedText: c.text,
    }));
  }

  return original.map((orig) => {
    const match = translated.find(
      (tr) => Math.abs(tr.startSec - orig.startSec) <= 1.2 || (orig.startSec >= tr.startSec && orig.startSec < tr.endSec),
    );
    return {
      ...orig,
      translatedText: match?.text || undefined,
    };
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawVideo = searchParams.get('videoId') || searchParams.get('url') || '';
  const videoId = extractYouTubeId(rawVideo.trim());
  const requestedLang = (searchParams.get('lang') || 'auto').trim().toLowerCase();
  const requestedTlang = (searchParams.get('tlang') || '').trim().toLowerCase();

  if (!videoId) {
    return NextResponse.json({ error: 'Invalid or missing YouTube videoId' }, { status: 400 });
  }

  try {
    const watchRes = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=en`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9,ar;q=0.8',
        Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+999',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!watchRes.ok) {
      return NextResponse.json({
        videoId,
        hasCaptions: false,
        tracks: [],
        cues: [],
        error: `YouTube returned HTTP ${watchRes.status}`,
      });
    }

    const html = await watchRes.text();
    const playerResponse =
      extractJsonObjectAfter(html, 'var ytInitialPlayerResponse = ') ||
      extractJsonObjectAfter(html, 'ytInitialPlayerResponse = ');

    const rawTracks: any[] =
      playerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];

    const tracks: CaptionTrackInfo[] = rawTracks
      .filter((t) => t && typeof t.baseUrl === 'string' && typeof t.languageCode === 'string')
      .map((t) => ({
        baseUrl: t.baseUrl,
        languageCode: t.languageCode,
        name: t.name?.simpleText || t.name?.runs?.[0]?.text || t.languageCode,
        kind: t.kind,
        isTranslatable: Boolean(t.isTranslatable ?? true),
      }));

    if (tracks.length === 0) {
      return NextResponse.json(
        { videoId, hasCaptions: false, tracks: [], cues: [] },
        { headers: { 'Cache-Control': 'public, max-age=1800' } },
      );
    }

    // Pick best matching source track
    let selectedTrack: CaptionTrackInfo | undefined;
    if (requestedLang && requestedLang !== 'auto') {
      selectedTrack =
        tracks.find((t) => t.languageCode.toLowerCase() === requestedLang && t.kind !== 'asr') ||
        tracks.find((t) => t.languageCode.toLowerCase().startsWith(requestedLang)) ||
        tracks[0];
    } else {
      selectedTrack = tracks.find((t) => t.kind !== 'asr') || tracks[0];
    }

    const origUrl = `${selectedTrack.baseUrl}&fmt=json3`;
    const origRes = await fetch(origUrl, { signal: AbortSignal.timeout(8000) });
    const origJson = origRes.ok ? await origRes.json().catch(() => null) : null;
    const origCues = parseJson3Events(origJson);

    let translatedCues: Array<{ startSec: number; endSec: number; text: string }> = [];
    const shouldTranslate =
      Boolean(requestedTlang) &&
      requestedTlang !== 'none' &&
      selectedTrack.isTranslatable &&
      !selectedTrack.languageCode.toLowerCase().startsWith(requestedTlang);

    if (shouldTranslate) {
      // Check if an exact native track already exists in the target language first
      const nativeTargetTrack = tracks.find(
        (t) => t.languageCode.toLowerCase() === requestedTlang || t.languageCode.toLowerCase().startsWith(requestedTlang),
      );
      const transUrl = nativeTargetTrack
        ? `${nativeTargetTrack.baseUrl}&fmt=json3`
        : `${selectedTrack.baseUrl}&fmt=json3&tlang=${encodeURIComponent(requestedTlang)}`;

      const transRes = await fetch(transUrl, { signal: AbortSignal.timeout(8000) });
      const transJson = transRes.ok ? await transRes.json().catch(() => null) : null;
      translatedCues = parseJson3Events(transJson);
    }

    const cues = mergeCues(origCues, translatedCues);

    return NextResponse.json(
      {
        videoId,
        hasCaptions: cues.length > 0,
        sourceLang: selectedTrack.languageCode,
        targetLang: shouldTranslate ? requestedTlang : null,
        tracks: tracks.map(({ languageCode, name, kind, isTranslatable }) => ({
          languageCode,
          name,
          kind,
          isTranslatable,
        })),
        cues,
        fullTranscript: cues.map((c) => c.text).filter(Boolean).join(' '),
        fullTranslation: cues.map((c) => c.translatedText).filter(Boolean).join(' '),
      },
      { headers: { 'Cache-Control': 'public, max-age=3600' } },
    );
  } catch (error: any) {
    console.error('YouTube captions fetch error:', error);
    return NextResponse.json(
      {
        videoId,
        hasCaptions: false,
        tracks: [],
        cues: [],
        error: error?.message || 'Failed to fetch YouTube captions',
      },
      { status: 200 },
    );
  }
}
