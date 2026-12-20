import { NextRequest, NextResponse } from 'next/server';
import { dayOnly, execute, query } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID, isFarmawiAdminAuthorized, newId } from '@/lib/farmawi';

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const rows = await query<any>(
      `SELECT id, business_id AS businessId, unit_slug AS unitSlug, amount, recorded_date AS recordedDate, notes
       FROM farmawi_ad_recovery_logs WHERE business_id = ? ORDER BY recorded_date DESC LIMIT 100`,
      [businessId]
    );
    const logs = rows.map((r) => ({ ...r, amount: Number(r.amount), recordedDate: dayOnly(r.recordedDate) }));
    return NextResponse.json({ logs });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load recovery logs' }, { status: 500 });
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
    const amount = Number(body.amount || 0);
    if (!unitSlug || amount <= 0) {
      return NextResponse.json({ error: 'unitSlug and positive amount are required' }, { status: 400 });
    }
    const today = new Date().toISOString().slice(0, 10);
    await execute(
      `INSERT INTO farmawi_ad_recovery_logs (id, business_id, unit_slug, amount, recorded_date, notes) VALUES (?, ?, ?, ?, ?, ?)`,
      [newId('fw-rec'), businessId, unitSlug, amount, today, body.notes ? String(body.notes) : null]
    );
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to add recovery log' }, { status: 500 });
  }
}
