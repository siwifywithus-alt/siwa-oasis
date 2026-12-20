import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { dayOnly, query, queryOne } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { isAdminToken } from '@/lib/admin-auth';

export type FarmawiListingType = 'managed' | 'subscription';
export type FarmawiVerificationStatus = 'unverified' | 'pending_review' | 'verified' | 'suspended';

export interface FarmawiVerificationChecks {
  identity: boolean;
  legal: boolean;
  boundaries: boolean;
  waterSoil: boolean;
  access: boolean;
  media: boolean;
}

export interface FarmawiMediaItem {
  label: string;
  src: string;
}

export interface FarmawiUnit {
  id: string;
  businessId: string;
  slug: string;
  title: string;
  location: string;
  landForm: string;
  landFormLabel: string;
  legalStatus: string;
  legalStatusLabel: string;
  statusLabel: string;
  listingType: FarmawiListingType;
  isRecommended: boolean;
  soilType: string;
  coordinates: string | null;
  contactPhone: string | null;
  showCoordinates: boolean;
  showContactButton: boolean;
  current: { title: string; desc: string };
  vision: { title: string; desc: string };
  media: FarmawiMediaItem[];
  verification: {
    verificationStatus: FarmawiVerificationStatus;
    verifiedAt: string | null;
    verificationNotes: string;
    overrideRecommendation: boolean;
    checks: FarmawiVerificationChecks;
  };
  active: boolean;
}

export interface FarmawiOtkToken {
  id: string;
  businessId: string;
  unitSlug: string;
  code: string;
  holder: string;
  status: 'active' | 'used' | 'revoked';
  usedAt: string | null;
  createdAt: string;
}

export interface FarmawiRequestItem {
  id: string;
  businessId: string;
  refCode: string;
  requestType: 'intake' | 'advisory';
  ownerName: string;
  contact: string;
  location: string | null;
  area: string | null;
  listingType: FarmawiListingType;
  legalStatus: string;
  unitSlug: string | null;
  notes: string | null;
  status: 'pending_review' | 'approved' | 'rejected';
  createdAt: string;
}

export interface FarmawiAdRecoveryItem {
  id: string;
  businessId: string;
  unitSlug: string;
  amount: number;
  recordedDate: string | null;
  notes: string | null;
}

export interface FarmawiSlideItem {
  id: string;
  type: 'image' | 'youtube';
  mediaUrl: string;
  title: string;
  subtitle: string;
  caption?: string;
  ctaText?: string;
  ctaLink?: string;
  animation?: 'fade' | 'zoom' | 'slide' | 'kenburns';
  overlayOpacity?: number;
}

export const DEFAULT_FARMAWI_SLIDES: FarmawiSlideItem[] = [
  {
    id: 'fw-slide-1',
    type: 'youtube',
    mediaUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    title: 'البذور والتربة والمياه — العملة الحقيقية الجديدة',
    subtitle: 'أصول زراعية منتجة في واحة سيوة تنمو قيمتها وتدر عائداً مستمراً مع تغيرات السوق والتضخم',
    caption: 'رؤية بلا حدود • العملة الجديدة',
    ctaText: 'شغّل محاكي الاستثمار',
    ctaLink: '#simulator',
    animation: 'fade',
    overlayOpacity: 0.45,
  },
  {
    id: 'fw-slide-2',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop',
    title: 'الخبرة الزراعية والاستشارات الميدانية',
    subtitle: 'تحليل التربة والمياه، اختيار المحاصيل ذات القيمة المضافة، وخطط الري بالطاقة الشمسية',
    caption: 'استشارات زراعية متكاملة',
    ctaText: 'استكشف الوحدات الزراعية',
    ctaLink: '#catalog',
    animation: 'kenburns',
    overlayOpacity: 0.48,
  },
  {
    id: 'fw-slide-3',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=1600&auto=format&fit=crop',
    title: 'القيمة المضافة عبر الزمن مقابل العقار والذهب والودائع',
    subtitle: 'الأرض المنتجة تجمع بين حفظ رأس المال، العائد السنوي المتنامي، والتصنيع الزراعي',
    caption: 'محاكاة العائد الزمني',
    ctaText: 'قارن الأصول الآن',
    ctaLink: '#simulator',
    animation: 'zoom',
    overlayOpacity: 0.48,
  },
];

export const DEFAULT_FARMAWI_BUSINESS_ID = 'farmawi-without-limits';

const DEFAULT_CHECKS: FarmawiVerificationChecks = {
  identity: false,
  legal: false,
  boundaries: false,
  waterSoil: false,
  access: false,
  media: false,
};

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

export function allChecksPassed(checks: FarmawiVerificationChecks): boolean {
  return (
    Boolean(checks.identity) &&
    Boolean(checks.legal) &&
    Boolean(checks.boundaries) &&
    Boolean(checks.waterSoil) &&
    Boolean(checks.access) &&
    Boolean(checks.media)
  );
}

export function canShowRecommendation(unit: Pick<FarmawiUnit, 'isRecommended' | 'verification'>): boolean {
  if (!unit.isRecommended) return false;
  if (unit.verification.verificationStatus === 'verified' && allChecksPassed(unit.verification.checks)) {
    return true;
  }
  return Boolean(unit.verification.overrideRecommendation);
}

function mapUnitRow(row: any): FarmawiUnit {
  const checks = { ...DEFAULT_CHECKS, ...parseJsonField<Partial<FarmawiVerificationChecks>>(row.verification_checks, {}) };
  const media = parseJsonField<FarmawiMediaItem[]>(row.media, []);
  return {
    id: String(row.id),
    businessId: String(row.business_id),
    slug: String(row.slug),
    title: String(row.title),
    location: String(row.location),
    landForm: String(row.land_form || 'farm'),
    landFormLabel: String(row.land_form_label || 'مزرعة قائمة'),
    legalStatus: String(row.legal_status || 'licensed'),
    legalStatusLabel: String(row.legal_status_label || 'مقننة'),
    statusLabel: String(row.status_label || 'للبيع أو المشاركة'),
    listingType: row.listing_type === 'subscription' ? 'subscription' : 'managed',
    isRecommended: Boolean(row.is_recommended),
    soilType: String(row.soil_type || ''),
    coordinates: row.coordinates ? String(row.coordinates) : null,
    contactPhone: row.contact_phone ? String(row.contact_phone) : null,
    showCoordinates: Boolean(row.show_coordinates),
    showContactButton: Boolean(row.show_contact_button),
    current: {
      title: String(row.current_title || 'الوضع الحالي (كما هي)'),
      desc: String(row.current_desc || ''),
    },
    vision: {
      title: String(row.vision_title || 'رؤية بلا حدود (خارج الصندوق)'),
      desc: String(row.vision_desc || ''),
    },
    media: Array.isArray(media) && media.length > 0
      ? media
      : [{ label: String(row.title), src: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop' }],
    verification: {
      verificationStatus: (row.verification_status || 'unverified') as FarmawiVerificationStatus,
      verifiedAt: dayOnly(row.verified_at),
      verificationNotes: String(row.verification_notes || ''),
      overrideRecommendation: Boolean(row.override_recommendation),
      checks,
    },
    active: Boolean(row.active),
  };
}

/**
 * Strips protected coordinates and internal verification notes from public responses.
 * Managed (OTK) units never expose coordinates until verified via /api/farmawi/otk/verify.
 */
export function sanitizePublicUnit(unit: FarmawiUnit): FarmawiUnit {
  const showCoords = unit.listingType === 'subscription' && unit.showCoordinates;
  const showContact = unit.listingType === 'subscription' && unit.showContactButton;
  return {
    ...unit,
    isRecommended: canShowRecommendation(unit),
    coordinates: showCoords ? unit.coordinates : null,
    contactPhone: showContact ? unit.contactPhone : null,
    verification: {
      ...unit.verification,
      verificationNotes: '',
    },
  };
}

export async function listFarmawiUnits(businessId: string, includeSensitive = false): Promise<FarmawiUnit[]> {
  const rows = await query<any>(
    `SELECT * FROM farmawi_units WHERE business_id = ? AND active = 1 ORDER BY is_recommended DESC, created_at DESC`,
    [businessId]
  );
  const mapped = rows.map(mapUnitRow);
  return includeSensitive ? mapped : mapped.map(sanitizePublicUnit);
}

export async function getFarmawiUnitBySlug(businessId: string, slug: string, includeSensitive = false): Promise<FarmawiUnit | null> {
  const row = await queryOne<any>(
    `SELECT * FROM farmawi_units WHERE business_id = ? AND slug = ? AND active = 1 LIMIT 1`,
    [businessId, slug]
  );
  if (!row) return null;
  const mapped = mapUnitRow(row);
  return includeSensitive ? mapped : sanitizePublicUnit(mapped);
}

export async function isFarmawiAdminAuthorized(req: NextRequest, businessId: string): Promise<boolean> {
  if (isAdminToken(req.headers.get('authorization'))) return true;

  const pinHeader = req.headers.get('x-farmawi-pin')?.trim();
  const expectedPin = (process.env.FARMAWI_ADMIN_PIN || '2026').trim();
  if (pinHeader && pinHeader === expectedPin) return true;

  const user = await getCurrentUser();
  if (!user) return false;
  if (user.role === 'admin' || user.role === 'superadmin') return true;
  if (user.role === 'vendor' && user.businessId === businessId) return true;
  return false;
}

export function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
}
