import { NextRequest, NextResponse } from 'next/server';
import { execute, normalizeCustomData, queryOne } from '@/lib/db';
import {
  DEFAULT_FARMAWI_BUSINESS_ID,
  DEFAULT_FARMAWI_SLIDES,
  isFarmawiAdminAuthorized,
  type FarmawiSlideItem,
} from '@/lib/farmawi';

function isFarmawiSlideItem(value: unknown): value is FarmawiSlideItem {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const slide = value as Record<string, unknown>;
  return (
    typeof slide.id === 'string' &&
    slide.id.trim().length > 0 &&
    (slide.type === 'image' || slide.type === 'youtube') &&
    typeof slide.mediaUrl === 'string' &&
    slide.mediaUrl.trim().length > 0 &&
    typeof slide.title === 'string' &&
    typeof slide.subtitle === 'string' &&
    (slide.caption === undefined || typeof slide.caption === 'string') &&
    (slide.ctaText === undefined || typeof slide.ctaText === 'string') &&
    (slide.ctaLink === undefined || typeof slide.ctaLink === 'string') &&
    (slide.animation === undefined || ['fade', 'zoom', 'slide', 'kenburns'].includes(String(slide.animation))) &&
    (slide.overlayOpacity === undefined ||
      (typeof slide.overlayOpacity === 'number' &&
        Number.isFinite(slide.overlayOpacity) &&
        slide.overlayOpacity >= 0 &&
        slide.overlayOpacity <= 1))
  );
}

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    const row = await queryOne<any>('SELECT custom_data FROM businesses WHERE id = ? LIMIT 1', [businessId]);
    const cd = normalizeCustomData(row?.custom_data);
    const slides = Array.isArray(cd?.farmawi_slides)
      ? cd.farmawi_slides
      : DEFAULT_FARMAWI_SLIDES;
    return NextResponse.json({ slides });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load slides' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload: unknown = await req.json();
    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    const body = payload as Record<string, unknown>;
    const businessId = typeof body.businessId === 'string' && body.businessId.trim()
      ? body.businessId.trim()
      : DEFAULT_FARMAWI_BUSINESS_ID;
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!Array.isArray(body.slides) || !body.slides.every(isFarmawiSlideItem)) {
      return NextResponse.json({ error: 'Slides must be a valid array of slides' }, { status: 400 });
    }
    const slides = body.slides;
    const row = await queryOne<any>('SELECT custom_data FROM businesses WHERE id = ? LIMIT 1', [businessId]);
    if (!row) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }
    const existing = normalizeCustomData(row.custom_data);
    const updated = { ...existing, farmawi_slides: slides };
    await execute('UPDATE businesses SET custom_data = ? WHERE id = ?', [JSON.stringify(updated), businessId]);
    return NextResponse.json({ ok: true, slides });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to save slides' }, { status: 500 });
  }
}
