import { NextRequest, NextResponse } from 'next/server';
import { execute, queryOne, normalizeCustomData } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID, isFarmawiAdminAuthorized } from '@/lib/farmawi';
import { normalizePhoneValue } from '@/lib/egypt-phone';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const phone = String(body.phone || '').trim();
    const whatsapp = String(body.whatsapp || phone).trim();

    const row = await queryOne<any>(`SELECT custom_data FROM businesses WHERE id = ? LIMIT 1`, [businessId]);
    const cd = normalizeCustomData(row?.custom_data);
    const updated = {
      ...cd,
      phone,
      whatsapp,
      social_whatsapp: normalizePhoneValue(whatsapp) || whatsapp,
    };

    await execute(
      `UPDATE businesses SET vendor_phone = ?, custom_data = ?, updated_at = NOW() WHERE id = ?`,
      [phone || null, JSON.stringify(updated), businessId],
    );

    return NextResponse.json({ ok: true, phone, whatsapp });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to save contact' }, { status: 500 });
  }
}
