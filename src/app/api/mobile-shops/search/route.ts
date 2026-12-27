import { NextRequest, NextResponse } from 'next/server';
import { ensureStoreTables } from '@/lib/store-db';
import { query } from '@/lib/db';

const TIER_RANK: Record<string, number> = {
  vip: 50,
  gold: 40,
  premium: 30,
  basic: 20,
  free: 10,
};

interface MobileShopSearchRow {
  id: string;
  name: string;
  name_ar: string | null;
  slug: string;
  vendor_phone: string | null;
  subscription_tier: string | null;
  location_id: string | null;
  custom_data: unknown;
  title: string;
  title_ar: string | null;
  description: string | null;
  category: string | null;
  price: string | number;
  compare_at_price: string | number | null;
  currency: string;
  image_url: string | null;
  stock_qty: string | number;
}

interface MobileShopProduct {
  title: string;
  titleAr: string | null;
  description: string | null;
  category: string | null;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  imageUrl: string | null;
  stockQty: number;
}

interface MobileShopResult {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  phone: string | null;
  tier: string;
  locationId: string | null;
  address: string | null;
  mapUrl: string | null;
  whatsapp: string | null;
  products: MobileShopProduct[];
}

function parseCustomData(value: unknown): Record<string, unknown> {
  let parsed = value;
  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return {};
    }
  }
  return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
    ? parsed as Record<string, unknown>
    : {};
}

function readText(data: Record<string, unknown>, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = data[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

export async function GET(request: NextRequest) {
  try {
    await ensureStoreTables();

    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get('q')?.trim().slice(0, 80) || '';

    const rows = await query<MobileShopSearchRow>(
      `SELECT
         b.id,
         b.name,
         b.name_ar,
         b.slug,
         b.vendor_phone,
         b.subscription_tier,
         b.location_id,
         b.custom_data,
         mp.title,
         mp.title_ar,
         mp.description,
         mp.category,
         mp.price,
         mp.compare_at_price,
         mp.currency,
         mp.image_url,
         mp.stock_qty,
         mp.variants_json
       FROM businesses b
       JOIN minisite_products mp ON mp.business_id = b.id
       WHERE b.status = 'active'
         AND b.published = 1
         AND b.type_id = 'mobile_shop'
         AND mp.is_active = 1
         AND mp.stock_qty > 0
         AND (
           ? = ''
           OR LOWER(mp.title) LIKE LOWER(CONCAT('%', ?, '%'))
           OR LOWER(COALESCE(mp.title_ar, '')) LIKE LOWER(CONCAT('%', ?, '%'))
           OR LOWER(COALESCE(mp.category, '')) LIKE LOWER(CONCAT('%', ?, '%'))
           OR LOWER(b.name) LIKE LOWER(CONCAT('%', ?, '%'))
           OR LOWER(COALESCE(b.name_ar, '')) LIKE LOWER(CONCAT('%', ?, '%'))
         )
       ORDER BY mp.updated_at DESC
       LIMIT 200`,
      [q, q, q, q, q, q],
    );

    const shops = new Map<string, { tierRank: number; shop: MobileShopResult }>();

    for (const row of rows) {
      const customData = parseCustomData(row.custom_data);

      if (!shops.has(row.id)) {
        shops.set(row.id, {
          tierRank: TIER_RANK[row.subscription_tier || 'free'] || 10,
          shop: {
            id: row.id,
            name: row.name,
            nameAr: row.name_ar || null,
            slug: row.slug,
            phone: row.vendor_phone || null,
            tier: row.subscription_tier || 'free',
            locationId: row.location_id || null,
            address: readText(customData, 'address', 'location_address'),
            mapUrl: readText(customData, 'map_url', 'google_maps_url'),
            whatsapp: readText(customData, 'whatsapp') || row.vendor_phone || null,
            products: [],
          },
        });
      }

      const shop = shops.get(row.id)?.shop;
      if (!shop) continue;
      shop.products.push({
        title: row.title,
        titleAr: row.title_ar || null,
        description: row.description || null,
        category: row.category || null,
        price: Number(row.price || 0),
        compareAtPrice: row.compare_at_price == null ? null : Number(row.compare_at_price),
        currency: row.currency || 'EGP',
        imageUrl: row.image_url || null,
        stockQty: Number(row.stock_qty || 0),
      });
    }

    const results = Array.from(shops.values())
      .sort((a, b) => b.tierRank - a.tierRank)
      .map(({ shop }) => shop);

    return NextResponse.json({
      query: q,
      count: results.length,
      shops: results,
    });
  } catch (error: unknown) {
    console.error('[GET /api/mobile-shops/search]', error);
    return NextResponse.json(
      { error: 'Failed to search mobile shops', detail: error instanceof Error ? error.message : null },
      { status: 500 },
    );
  }
}
