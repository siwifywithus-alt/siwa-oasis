import { NextRequest, NextResponse } from 'next/server';
import { execute, normalizeCustomData, queryOne } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID, DEFAULT_FARMAWI_SLIDES, isFarmawiAdminAuthorized } from '@/lib/farmawi';

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    const row = await queryOne<any>('SELECT custom_data FROM businesses WHERE id = ? LIMIT 1', [businessId]);
    const cd = normalizeCustomData(row?.custom_data);
    const slides = Array.isArray(cd?.farmawi_slides) && cd.farmawi_slides.length > 0
      ? cd.farmawi_slides
      : DEFAULT_FARMAWI_SLIDES;
    return NextResponse.json({ slides });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load slides' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const slides = Array.isArray(body.slides) ? body.slides : [];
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
