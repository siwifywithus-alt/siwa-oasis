import { NextRequest, NextResponse } from 'next/server';
import { execute, queryOne } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID } from '@/lib/farmawi';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    const unitSlug = String(body.unitSlug || '').trim();
    const code = String(body.code || '').trim().toUpperCase();

    if (!unitSlug || !code) {
      return NextResponse.json({ error: 'unitSlug and code are required' }, { status: 400 });
    }

    // Atomic single-use claim so concurrent requests cannot reuse the same OTK
    const result = await execute(
      `UPDATE farmawi_otk_tokens
       SET status = 'used', used_at = CURRENT_TIMESTAMP
       WHERE business_id = ? AND unit_slug = ? AND code = ? AND status = 'active'`,
      [businessId, unitSlug, code]
    );

    if (!result.affectedRows) {
      return NextResponse.json(
        { ok: false, error: 'الرمز غير صالح أو مستخدم مسبقاً لهذه الوحدة.' },
        { status: 403 }
      );
    }

    const unit = await queryOne<{ coordinates: string | null; contact_phone: string | null }>(
      `SELECT coordinates, contact_phone FROM farmawi_units WHERE business_id = ? AND slug = ? LIMIT 1`,
      [businessId, unitSlug]
    );

    return NextResponse.json({
      ok: true,
      coordinates: unit?.coordinates || 'غير محددة',
      contactPhone: unit?.contact_phone || null,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'OTK verification failed' }, { status: 500 });
  }
}
