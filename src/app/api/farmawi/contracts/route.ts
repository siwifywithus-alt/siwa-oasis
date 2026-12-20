import { NextRequest, NextResponse } from 'next/server';
import { execute, query, queryOne } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID, isFarmawiAdminAuthorized, newId } from '@/lib/farmawi';

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const rooms = await query<any>(
      `SELECT id, access_code AS accessCode, unit_slug AS unitSlug,
              deal_value AS dealValue, commission_rate AS commissionRate,
              status, notes, created_at AS createdAt
       FROM farmawi_contract_rooms
       WHERE business_id = ?
       ORDER BY created_at DESC LIMIT 100`,
      [businessId]
    );
    return NextResponse.json({
      rooms: rooms.map((r) => ({
        ...r,
        dealValue: Number(r.dealValue || 0),
        commissionRate: Number(r.commissionRate || 0),
      })),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load contract rooms' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    const action = String(body.action || 'unlock');

    if (action === 'create') {
      if (!(await isFarmawiAdminAuthorized(req, businessId))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      const rawCode = String(body.accessCode || '').trim().toUpperCase();
      const accessCode = rawCode.startsWith('CONTR-')
        ? rawCode
        : `CONTR-${Date.now().toString().slice(-6)}`;
      const dealValue = Number(body.dealValue ?? 2500000);
      const commissionRate = Number(body.commissionRate ?? 3);
      await execute(
        `INSERT INTO farmawi_contract_rooms (id, business_id, access_code, unit_slug, deal_value, commission_rate, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`,
        [
          newId('fw-contr'),
          businessId,
          accessCode,
          body.unitSlug ? String(body.unitSlug).trim() : null,
          dealValue,
          commissionRate,
          body.notes ? String(body.notes).trim() : 'غرفة عقد خاصة — بلا حدود',
        ]
      );
      return NextResponse.json({ ok: true, accessCode });
    }

    const accessCode = String(body.accessCode || '').trim().toUpperCase();
    if (!accessCode.startsWith('CONTR-')) {
      return NextResponse.json({ ok: false, error: 'الرمز يجب أن يبدأ بـ CONTR- (مثال: CONTR-2026).' }, { status: 400 });
    }

    const room = await queryOne<any>(
      `SELECT id, access_code AS accessCode, unit_slug AS unitSlug, deal_value AS dealValue,
              commission_rate AS commissionRate, status, notes
       FROM farmawi_contract_rooms
       WHERE business_id = ? AND access_code = ? AND status = 'active' LIMIT 1`,
      [businessId, accessCode]
    );

    if (!room) {
      return NextResponse.json({ ok: false, error: 'رمز غرفة العقد غير مسجل أو غير نشط.' }, { status: 403 });
    }

    if (action === 'save') {
      const dealValue = Number(body.dealValue ?? room.dealValue ?? 2500000);
      const commissionRate = Number(body.commissionRate ?? room.commissionRate ?? 3);
      await execute(
        `UPDATE farmawi_contract_rooms SET deal_value = ?, commission_rate = ? WHERE id = ?`,
        [dealValue, commissionRate, room.id]
      );
      return NextResponse.json({ ok: true, room: { ...room, dealValue, commissionRate } });
    }

    return NextResponse.json({ ok: true, room });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Contract room error' }, { status: 500 });
  }
}
