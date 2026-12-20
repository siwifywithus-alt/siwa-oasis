import { NextRequest, NextResponse } from 'next/server';
import { execute, queryOne } from '@/lib/db';
import {
  DEFAULT_FARMAWI_BUSINESS_ID,
  allChecksPassed,
  isFarmawiAdminAuthorized,
  listFarmawiUnits,
  newId,
  type FarmawiVerificationChecks,
} from '@/lib/farmawi';

export async function GET(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    const isAdmin = await isFarmawiAdminAuthorized(req, businessId);
    const units = await listFarmawiUnits(businessId, isAdmin);
    return NextResponse.json({ units, isAdmin });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load units' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const businessId = String(body.businessId || DEFAULT_FARMAWI_BUSINESS_ID);
    const authorized = await isFarmawiAdminAuthorized(req, businessId);
    if (!authorized) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const slug = String(body.slug || '').trim();
    const title = String(body.title || '').trim();
    const location = String(body.location || '').trim();
    if (!slug || !title || !location) {
      return NextResponse.json({ error: 'slug, title, and location are required' }, { status: 400 });
    }

    const existing = await queryOne<any>(
      `SELECT id, verification_status, verification_checks, override_recommendation FROM farmawi_units WHERE business_id = ? AND (id = ? OR slug = ?) LIMIT 1`,
      [businessId, String(body.id || ''), slug]
    );

    const checks: FarmawiVerificationChecks = {
      identity: Boolean(body.verification?.checks?.identity),
      legal: Boolean(body.verification?.checks?.legal),
      boundaries: Boolean(body.verification?.checks?.boundaries),
      waterSoil: Boolean(body.verification?.checks?.waterSoil),
      access: Boolean(body.verification?.checks?.access),
      media: Boolean(body.verification?.checks?.media),
    };

    const verificationStatus = String(
      body.verification?.verificationStatus || existing?.verification_status || 'unverified'
    );
    const overrideRecommendation = Boolean(
      body.verification?.overrideRecommendation ?? existing?.override_recommendation ?? false
    );

    const eligibleForRec =
      (verificationStatus === 'verified' && allChecksPassed(checks)) || overrideRecommendation;

    const wantsRecommended = Boolean(body.isRecommended);
    if (wantsRecommended && !eligibleForRec) {
      return NextResponse.json(
        { error: 'قفل الترشيح يمنع التفعيل قبل استيفاء التحقق (verified + 6/6) أو التجاوز الإداري الموثق.' },
        { status: 422 }
      );
    }

    const isRecommended = wantsRecommended && eligibleForRec ? 1 : 0;
    const verifiedAt = body.verification?.verifiedAt ? String(body.verification.verifiedAt).slice(0, 10) : null;
    const verificationNotes = String(body.verification?.verificationNotes || '');
    const listingType = body.listingType === 'subscription' ? 'subscription' : 'managed';

    if (existing) {
      await execute(
        `UPDATE farmawi_units SET
          slug = ?, title = ?, location = ?,
          land_form = COALESCE(?, land_form),
          land_form_label = COALESCE(?, land_form_label),
          legal_status = COALESCE(?, legal_status),
          legal_status_label = COALESCE(?, legal_status_label),
          status_label = COALESCE(?, status_label),
          listing_type = ?, is_recommended = ?,
          soil_type = COALESCE(?, soil_type),
          coordinates = ?, contact_phone = ?,
          show_coordinates = ?, show_contact_button = ?,
          current_title = COALESCE(?, current_title),
          current_desc = COALESCE(?, current_desc),
          vision_title = COALESCE(?, vision_title),
          vision_desc = COALESCE(?, vision_desc),
          media = COALESCE(?, media),
          verification_status = ?, verified_at = ?, verification_notes = ?,
          override_recommendation = ?, verification_checks = ?
         WHERE id = ? AND business_id = ?`,
        [
          slug,
          title,
          location,
          body.landForm || null,
          body.landFormLabel || null,
          body.legalStatus || null,
          body.legalStatusLabel || null,
          body.statusLabel || null,
          listingType,
          isRecommended,
          body.soilType || null,
          body.coordinates ? String(body.coordinates).trim() : null,
          body.contactPhone ? String(body.contactPhone).trim() : null,
          body.showCoordinates ? 1 : 0,
          body.showContactButton ? 1 : 0,
          body.current?.title || null,
          body.current?.desc ?? null,
          body.vision?.title || null,
          body.vision?.desc ?? null,
          Array.isArray(body.media) && body.media.length > 0 ? JSON.stringify(body.media) : null,
          verificationStatus,
          verifiedAt,
          verificationNotes,
          overrideRecommendation ? 1 : 0,
          JSON.stringify(checks),
          existing.id,
          businessId,
        ]
      );
    } else {
      await execute(
        `INSERT INTO farmawi_units (
          id, business_id, slug, title, location,
          land_form, land_form_label, legal_status, legal_status_label, status_label,
          listing_type, is_recommended, soil_type, coordinates, contact_phone,
          show_coordinates, show_contact_button, current_title, current_desc, vision_title, vision_desc,
          media, verification_status, verified_at, verification_notes, override_recommendation, verification_checks, active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          newId('fw-unit'),
          businessId,
          slug,
          title,
          location,
          body.landForm || 'space',
          body.landFormLabel || 'أرض فضاء',
          body.legalStatus || 'under_licensing',
          body.legalStatusLabel || 'تحت التقنين',
          body.statusLabel || 'للبيع أو الاستثمار',
          listingType,
          isRecommended,
          body.soilType || 'سيوة',
          body.coordinates ? String(body.coordinates).trim() : null,
          body.contactPhone ? String(body.contactPhone).trim() : null,
          body.showCoordinates ? 1 : 0,
          body.showContactButton ? 1 : 0,
          body.current?.title || 'الوضع الحالي (كما هي)',
          body.current?.desc || '',
          body.vision?.title || 'رؤية بلا حدود (خارج الصندوق)',
          body.vision?.desc || '',
          JSON.stringify(Array.isArray(body.media) ? body.media : []),
          verificationStatus,
          verifiedAt,
          verificationNotes,
          overrideRecommendation ? 1 : 0,
          JSON.stringify(checks),
        ]
      );
    }

    const units = await listFarmawiUnits(businessId, true);
    return NextResponse.json({ ok: true, units });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to save unit' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const businessId = req.nextUrl.searchParams.get('businessId') || DEFAULT_FARMAWI_BUSINESS_ID;
    const id = req.nextUrl.searchParams.get('id') || '';
    if (!(await isFarmawiAdminAuthorized(req, businessId))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 });
    }
    await execute(`UPDATE farmawi_units SET active = 0 WHERE id = ? AND business_id = ?`, [id, businessId]);
    const units = await listFarmawiUnits(businessId, true);
    return NextResponse.json({ ok: true, units });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to archive unit' }, { status: 500 });
  }
}
