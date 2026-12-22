import { NextRequest, NextResponse } from 'next/server';
import { query, execute, normalizeCustomData } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ensureStoreTables } from '@/lib/store-db';

function normalizeShopDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');
}

async function getShopifyCreds(businessId: string) {
  const rows = await query<any>(
    `SELECT custom_data FROM businesses WHERE id = ? LIMIT 1`,
    [businessId],
  );
  if (!rows.length) return { shopDomain: '', accessToken: '', customData: {} };
  const cd = normalizeCustomData(rows[0].custom_data);
  return {
    shopDomain: normalizeShopDomain(String(cd?.shopify_domain || '')),
    accessToken: String(cd?.shopify_access_token || '').trim(),
    customData: cd,
  };
}

/**
 * POST /api/store/shopify-sync
 * Body:
 *   - action: 'save_config' | 'pull_from_shopify' | 'push_to_shopify'
 *   - shop_domain?: string
 *   - access_token?: string
 *   - product_id?: string (for push_to_shopify; omits = push all active products)
 */
export async function POST(req: NextRequest) {
  try {
    await ensureStoreTables();
    const user = await getCurrentUser();
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const businessId =
      user.role === 'admin' && body.business_id
        ? String(body.business_id)
        : user.businessId;

    if (!businessId) {
      return NextResponse.json({ error: 'No business linked' }, { status: 400 });
    }

    const action = String(body.action || 'pull_from_shopify');
    const existing = await getShopifyCreds(businessId);
    const shopDomain = body.shop_domain
      ? normalizeShopDomain(String(body.shop_domain))
      : existing.shopDomain;
    const accessToken = body.access_token
      ? String(body.access_token).trim()
      : existing.accessToken;

    if (action === 'save_config') {
      const updated = {
        ...existing.customData,
        shopify_domain: shopDomain,
        ...(body.access_token ? { shopify_access_token: accessToken } : {}),
        shopify_sync_enabled: Boolean(body.shopify_sync_enabled ?? true),
      };
      await execute(
        `UPDATE businesses SET custom_data = ?, updated_at = NOW() WHERE id = ?`,
        [JSON.stringify(updated), businessId],
      );
      return NextResponse.json({
        success: true,
        shop_domain: shopDomain,
        has_token: Boolean(accessToken),
      });
    }

    if (!shopDomain || !accessToken) {
      return NextResponse.json(
        { error: 'Please save your Shopify store domain (*.myshopify.com) and Admin API Access Token first.' },
        { status: 400 },
      );
    }

    const apiBase = `https://${shopDomain}/admin/api/2024-10`;
    const headers = {
      'X-Shopify-Access-Token': accessToken,
      'Content-Type': 'application/json',
    };

    if (action === 'pull_from_shopify') {
      const res = await fetch(`${apiBase}/products.json?limit=100`, {
        headers,
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        const errTxt = await res.text().catch(() => '');
        return NextResponse.json(
          { error: `Shopify API error (${res.status}): ${errTxt.slice(0, 180)}` },
          { status: 502 },
        );
      }

      const data = await res.json();
      const shopifyProducts: any[] = Array.isArray(data?.products) ? data.products : [];
      let imported = 0;

      for (const sp of shopifyProducts) {
        const v = Array.isArray(sp.variants) && sp.variants[0] ? sp.variants[0] : {};
        const img = Array.isArray(sp.images) && sp.images[0] ? sp.images[0].src : (sp.image?.src || null);
        const prodId = `shp_${sp.id}`;
        const price = parseFloat(v.price || '0') || 0;
        const compareAt = v.compare_at_price ? parseFloat(v.compare_at_price) : null;
        const stockQty = Number.isFinite(Number(v.inventory_quantity)) ? Number(v.inventory_quantity) : 50;
        const cleanDesc = String(sp.body_html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

        await execute(
          `INSERT INTO minisite_products
            (id, business_id, title, description, category, price, compare_at_price, currency, image_url, stock_qty, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'EGP', ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             title = VALUES(title),
             description = VALUES(description),
             category = VALUES(category),
             price = VALUES(price),
             compare_at_price = VALUES(compare_at_price),
             image_url = VALUES(image_url),
             stock_qty = VALUES(stock_qty),
             is_active = VALUES(is_active)`,
          [
            prodId,
            businessId,
            String(sp.title || 'Shopify Product').slice(0, 255),
            cleanDesc || null,
            sp.product_type ? String(sp.product_type).slice(0, 120) : 'Shopify',
            price,
            compareAt,
            img,
            stockQty,
            sp.status === 'active' ? 1 : 0,
          ],
        );
        imported++;
      }

      return NextResponse.json({ success: true, imported, totalFound: shopifyProducts.length });
    }

    if (action === 'push_to_shopify') {
      const targetId = body.product_id ? String(body.product_id) : null;
      const rows = targetId
        ? await query<any>(`SELECT * FROM minisite_products WHERE business_id = ? AND id = ?`, [businessId, targetId])
        : await query<any>(`SELECT * FROM minisite_products WHERE business_id = ? AND is_active = 1`, [businessId]);

      let pushed = 0;
      const errors: string[] = [];

      for (const p of rows) {
        const payload = {
          product: {
            title: p.title,
            body_html: p.description || '',
            product_type: p.category || 'SiWiFy',
            status: p.is_active ? 'active' : 'draft',
            variants: [
              {
                price: String(p.price || 0),
                ...(p.compare_at_price ? { compare_at_price: String(p.compare_at_price) } : {}),
              },
            ],
            ...(p.image_url ? { images: [{ src: p.image_url }] } : {}),
          },
        };

        const res = await fetch(`${apiBase}/products.json`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(10000),
        });

        if (res.ok) {
          pushed++;
        } else {
          errors.push(`${p.title}: HTTP ${res.status}`);
        }
      }

      return NextResponse.json({ success: true, pushed, errors });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (e: any) {
    console.error('[POST /api/store/shopify-sync]', e);
    return NextResponse.json({ error: e?.message || 'Shopify sync failed' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || (!user.businessId && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!user.businessId) {
      return NextResponse.json({ shop_domain: '', has_token: false });
    }
    const creds = await getShopifyCreds(user.businessId);
    return NextResponse.json({
      shop_domain: creds.shopDomain,
      has_token: Boolean(creds.accessToken),
      shopify_sync_enabled: Boolean(creds.customData?.shopify_sync_enabled),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: 500 });
  }
}
