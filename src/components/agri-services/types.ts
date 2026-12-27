export type Language = 'ar' | 'en' | 'nl';
export type SocialPlatform = 'facebook' | 'instagram' | 'telegram' | 'tiktok';

export interface SocialAccount {
  id: string;
  platform: SocialPlatform;
  label: string;
  profileUrl: string;
  isActive: boolean;
  createdAt: string;
}

export interface SocialPostRecord {
  id: string;
  content: string;
  accountIds: string[];
  scheduledAt: string;
  status: 'scheduled' | 'published' | 'cancelled';
  publishedAt: string | null;
  createdAt: string;
}

export interface Slide {
  id: string;
  position?: number;
  type: 'image' | 'youtube';
  mediaUrl: string;
  title: string;
  subtitle: string;
  caption?: string;
  ctaText?: string;
  ctaLink?: string;
  animation?: string;
  overlayOpacity?: number;
}

export interface MediaItem {
  label: string;
  src: string;
}

export interface VerificationChecks {
  identity: boolean;
  legal: boolean;
  boundaries: boolean;
  waterSoil: boolean;
  access: boolean;
  media: boolean;
}

export interface Unit {
  id: string;
  slug: string;
  title: string;
  location: string;
  landForm: string;
  legalStatus: string;
  statusLabel: string;
  listingType: 'managed' | 'subscription';
  isRecommended: boolean;
  soilType: string;
  coordinates: string | null;
  contactPhone: string | null;
  showCoordinates: boolean;
  showContactButton: boolean;
  current: { title: string; desc: string };
  vision: { title: string; desc: string };
  media: MediaItem[];
  verification: {
    verificationStatus: string;
    verifiedAt: string | null;
    verificationNotes: string;
    overrideRecommendation: boolean;
    checks: VerificationChecks;
  };
  active: boolean;
}

export interface RequestRecord {
  id: string;
  ref_code: string;
  request_type: 'intake' | 'advisory';
  owner_name: string;
  contact: string;
  location: string;
  area: string;
  listing_type: string;
  legal_status: string;
  unit_slug: string | null;
  notes: string;
  status: 'pending_review' | 'approved' | 'rejected';
  created_at: string;
}

export interface OtkToken {
  id: string;
  unit_slug: string;
  holder: string;
  status: string;
  used_at: string | null;
  created_at: string;
}

export interface ContractRecord {
  id: string;
  unit_slug: string | null;
  deal_value: number;
  commission_rate: number;
  status: string;
  notes: string;
  created_at: string;
}

export interface CrmContactRecord {
  id: string;
  owner_name: string;
  contact: string;
  email: string;
  source: 'manual' | 'facebook' | 'website' | 'whatsapp';
  whatsapp_opt_in: number;
  consent_at: string | null;
  consent_language: string;
  tags_json: string;
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
  notes: string;
  last_contacted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WhatsappTemplateRecord {
  id: string;
  name: string;
  language: 'ar' | 'en';
  body: string;
  status: 'draft' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface RecoveryRecord {
  id: string;
  unit_slug: string;
  amount: number;
  recorded_date: string;
  notes: string;
  created_at: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const PROTOTYPE_BOOTSTRAP = {
  units: [
    {
      id: 'proto-unit-1',
      slug: 'siwa-east-palm-grove',
      title: 'East Siwa Date Palm & Olive Estate (Prototype)',
      location: 'East Siwa Basin, Siwa Oasis',
      landForm: 'farm',
      legalStatus: 'licensed',
      statusLabel: 'Prototype Verified',
      listingType: 'managed' as const,
      isRecommended: true,
      soilType: 'Sandy loam with natural artesian access',
      coordinates: null,
      contactPhone: null,
      showCoordinates: false,
      showContactButton: true,
      current: {
        title: 'Established 25-Feddan Palm & Olive Block',
        desc: 'Solar-pumped drip network with soil salinity baseline and seasonal harvest schedule.',
      },
      vision: {
        title: 'Value-Added Organic Processing & Export',
        desc: 'Expand organic Siwi date grading, cold-press olive oil line, and agritourism tasting.',
      },
      media: [],
      verification: {
        verificationStatus: 'verified',
        verifiedAt: null,
        verificationNotes: 'Prototype sample listing',
        overrideRecommendation: false,
        checks: { identity: true, legal: true, boundaries: true, waterSoil: true, access: true, media: true },
      },
      active: true,
    },
    {
      id: 'proto-unit-2',
      slug: 'siwa-solar-reclamation-parcel',
      title: 'West Siwa Solar Reclamation Parcel (Prototype)',
      location: 'West Siwa Corridor, Siwa Oasis',
      landForm: 'sandy',
      legalStatus: 'under_licensing',
      statusLabel: 'Prototype Sample',
      listingType: 'subscription' as const,
      isRecommended: false,
      soilType: 'Deep desert sand — suitable for medicinal herbs & jojoba',
      coordinates: null,
      contactPhone: null,
      showCoordinates: false,
      showContactButton: true,
      current: {
        title: 'Raw Reclamation Parcel (15 Feddans)',
        desc: 'Surveyed boundary with solar-well feasibility study and windbreak layout.',
      },
      vision: {
        title: 'Medicinal Herbs & Solar Drip Hub',
        desc: 'Phased chamomile, moringa, and desert-tolerant olive plantation.',
      },
      media: [],
      verification: {
        verificationStatus: 'pending',
        verifiedAt: null,
        verificationNotes: 'Prototype sample listing',
        overrideRecommendation: false,
        checks: { identity: true, legal: false, boundaries: true, waterSoil: true, access: true, media: false },
      },
      active: true,
    },
  ],
  slides: [
    {
      id: 'fw-slide-1',
      position: 1,
      type: 'image' as const,
      mediaUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80',
      title: 'Seeds, Soil & Water — Siwa Agriculture Prototype',
      subtitle: 'Reusable showcase template for Siwa Oasis agricultural service companies.',
      caption: 'Siwa Agriculture Services Prototype',
      ctaText: 'Explore prototype units',
    },
    {
      id: 'fw-slide-2',
      position: 2,
      type: 'image' as const,
      mediaUrl: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1600&q=80',
      title: 'Soil & Water Lab, Solar Irrigation & Farm Advisory',
      subtitle: 'Turnkey portal for agricultural contractors, consultants, and desert farm operators.',
      caption: 'Field advisory & planning tools',
      ctaText: 'Request advisory',
    },
  ],
  socialAccounts: [],
};

export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  if (url.startsWith('/api/bootstrap')) {
    return PROTOTYPE_BOOTSTRAP as unknown as T;
  }
  if (url.startsWith('/api/requests') && init?.method === 'POST') {
    const refCode = `AGRO-${Math.floor(100000 + Math.random() * 900000)}`;
    return { ok: true, refCode, id: refCode } as unknown as T;
  }
  const response = await fetch(url, init);
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiError('The server returned an unreadable response.', response.status);
  }
  if (!response.ok) {
    const message = typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
      ? body.error
      : `Request failed (${response.status}).`;
    throw new ApiError(message, response.status);
  }
  return body as T;
}
