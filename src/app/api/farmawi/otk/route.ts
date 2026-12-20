import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { execute, query } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID, isFarmawiAdminAuthorized, newId } from '@/lib/farmawi';

function randomSegment(len = 4): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = crypto.randomBytes(len);
  for (let i = 0; i < len; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const tokens = await query<any>(
      `SELECT id, business_id AS businessId, unit_slug AS unitSlug, code, holder, status, used_at AS usedAt, created_at AS createdAt
       FROM farmawi_otk_tokens WHERE business_id = ? ORDER BY created_at DESC LIMIT 100`,
      [businessId]
    );
    return NextResponse.json({ tokens });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load OTK tokens' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const unitSlug = String(body.unitSlug || '').trim();
    const holder = String(body.holder || 'عميل معاينة').trim();
    if (!unitSlug) {
      return NextResponse.json({ error: 'unitSlug is required' }, { status: 400 });
    }
    const code = `OTK-${randomSegment(4)}-${randomSegment(4)}`;
    await execute(
      `INSERT INTO farmawi_otk_tokens (id, business_id, unit_slug, code, holder, status) VALUES (?, ?, ?, ?, ?, 'active')`,
      [newId('fw-otk'), businessId, unitSlug, code, holder]
    );
    return NextResponse.json({ ok: true, code });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to generate OTK' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const id = String(body.id || '').trim();
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
    await execute(
      `UPDATE farmawi_otk_tokens SET status = 'revoked' WHERE id = ? AND business_id = ?`,
      [id, businessId]
    );
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to revoke OTK' }, { status: 500 });
  }
}
