import { NextRequest, NextResponse } from 'next/server';
import { execute, query, queryOne } from '@/lib/db';
import { DEFAULT_FARMAWI_BUSINESS_ID, isFarmawiAdminAuthorized, newId } from '@/lib/farmawi';

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const requests = await query<any>(
      `SELECT id, business_id AS businessId, ref_code AS refCode, request_type AS requestType,
              owner_name AS ownerName, contact, location, area, listing_type AS listingType,
              legal_status AS legalStatus, unit_slug AS unitSlug, notes, status, created_at AS createdAt
       FROM farmawi_requests WHERE business_id = ? ORDER BY created_at DESC LIMIT 100`,
      [businessId]
    );
    return NextResponse.json({ requests });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load requests' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    const requestType = body.requestType === 'advisory' ? 'advisory' : 'intake';
    const ownerName = String(body.ownerName || body.clientName || '').trim();
    const contact = String(body.contact || body.phone || '').trim();

    if (!ownerName || !contact) {
      return NextResponse.json({ error: 'ownerName and contact are required' }, { status: 400 });
    }

    const prefix = requestType === 'advisory' ? 'ADV' : 'INQ';
    const refCode = `${prefix}-${Date.now().toString().slice(-6)}`;

    await execute(
      `INSERT INTO farmawi_requests (
        id, business_id, ref_code, request_type, owner_name, contact,
        location, area, listing_type, legal_status, unit_slug, notes, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_review')`,
      [
        newId('fw-req'),
        businessId,
        refCode,
        requestType,
        ownerName,
        contact,
        body.location ? String(body.location).trim() : null,
        body.area ? String(body.area).trim() : null,
        body.listingType === 'subscription' ? 'subscription' : 'managed',
        String(body.legalStatus || 'under_licensing'),
        body.unitSlug ? String(body.unitSlug).trim() : null,
        body.notes || body.vision ? String(body.notes || body.vision).trim() : null,
      ]
    );

    return NextResponse.json({ ok: true, refCode, status: 'pending_review' });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to submit request' }, { status: 500 });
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

    const reqRow = await queryOne<any>(
      `SELECT * FROM farmawi_requests WHERE id = ? AND business_id = ? LIMIT 1`,
      [id, businessId]
    );
    if (!reqRow) return NextResponse.json({ error: 'Request not found' }, { status: 404 });

    if (reqRow.request_type === 'intake' && reqRow.status !== 'approved') {
      const slug = `unit-${Date.now().toString().slice(-5)}`;
      const title = `${reqRow.area || 'وحدة'} — ${reqRow.location || 'سيوة'}`;
      await execute(
        `INSERT INTO farmawi_units (
          id, business_id, slug, title, location,
          land_form, land_form_label, legal_status, legal_status_label, status_label,
          listing_type, is_recommended, soil_type, current_title, current_desc, vision_title, vision_desc,
          media, verification_status, verification_checks, active
        ) VALUES (?, ?, ?, ?, ?, 'space', 'أرض فضاء', ?, 'تحت التقنين', 'للبيع أو الاستثمار', ?, 0, ?, 'الوضع الحالي', ?, 'خارج الصندوق', 'تطوير زراعي تكاملي.', ?, 'unverified', ?, 1)`,
        [
          newId('fw-unit'),
          businessId,
          slug,
          title,
          `${reqRow.location || 'سيوة'}، واحة سيوة`,
          reqRow.legal_status || 'under_licensing',
          reqRow.listing_type === 'subscription' ? 'subscription' : 'managed',
          reqRow.notes || 'سيوة',
          reqRow.notes || 'معتمدة من طلب الإدخال.',
          JSON.stringify([{ label: title, src: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1200&auto=format&fit=crop' }]),
          JSON.stringify({ identity: false, legal: false, boundaries: false, waterSoil: false, access: false, media: false }),
        ]
      );
      await execute(`UPDATE farmawi_requests SET status = 'approved', unit_slug = ? WHERE id = ?`, [slug, id]);
      return NextResponse.json({ ok: true, slug });
    }

    await execute(`UPDATE farmawi_requests SET status = 'approved' WHERE id = ?`, [id]);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to approve request' }, { status: 500 });
  }
}
