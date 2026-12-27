const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export interface YouTubeEmbedOptions {
  autoplay?: boolean;
  mute?: boolean;
  captions?: boolean;
  lang?: string;
}

export function youtubeEmbedUrl(value: string, options?: YouTubeEmbedOptions): string {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.port || url.username || url.password ||
        !YOUTUBE_HOSTS.has(url.hostname.toLowerCase())) return '';

    const parts = url.pathname.split('/').filter(Boolean);
    let id = '';
    if (url.hostname === 'youtu.be' || url.hostname === 'www.youtu.be') {
      id = parts[0] || '';
    } else if (parts[0] === 'watch') {
      id = url.searchParams.get('v') || '';
    } else if (['embed', 'shorts', 'live', 'v'].includes(parts[0] || '')) {
      id = parts[1] || '';
    }

    if (!/^[\w-]{11}$/.test(id)) return '';
    const base = `https://www.youtube-nocookie.com/embed/${id}`;
    if (!options) return base;

    const lang = (options.lang || 'en').slice(0, 2);
    const params = new URLSearchParams({
      autoplay: options.autoplay ? '1' : '0',
      mute: options.mute === false ? '0' : '1',
      playsinline: '1',
      controls: '1',
      modestbranding: '1',
      rel: '0',
      enablejsapi: '1',
      cc_load_policy: options.captions === false ? '0' : '1',
      cc_lang_pref: lang,
      hl: lang,
    });
    return `${base}?${params.toString()}`;
  } catch {
    return '';
  }
}
