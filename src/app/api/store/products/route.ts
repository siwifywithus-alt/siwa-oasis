import { NextRequest, NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ensureStoreTables } from '@/lib/store-db';

export async function GET(req: NextRequest) {
  try {
    await ensureStoreTables();
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get('mine') === '1';
    let businessId = searchParams.get('businessId') || '';

    if (mine) {
      const user = await getCurrentUser();
      if (!user || (!user.businessId && user.role !== 'admin')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (!businessId) businessId = user.businessId || '';
      const rows = await query<any>(
        `SELECT * FROM minisite_products WHERE business_id = ? ORDER BY sort_order ASC, created_at DESC`,
        [businessId],
      );
      return NextResponse.json({ products: rows });
    }

    if (!businessId) {
      return NextResponse.json({ error: 'Missing businessId' }, { status: 400 });
    }

    const rows = await query<any>(
      `SELECT * FROM minisite_products WHERE business_id = ? AND is_active = 1 ORDER BY sort_order ASC, created_at DESC`,
      [businessId],
    );
    return NextResponse.json({ products: rows });
  } catch (e: any) {
    console.error('[GET /api/store/products]', e);
    return NextResponse.json({ error: e?.message || 'Failed to load products' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureStoreTables();
    const user = await getCurrentUser();
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const businessId = user.role === 'admin' && body.business_id ? String(body.business_id) : user.businessId;
    if (!businessId) {
      return NextResponse.json({ error: 'No business linked' }, { status: 400 });
    }

    const title = String(body.title || '').trim();
    if (!title) {
      return NextResponse.json({ error: 'Product title is required' }, { status: 400 });
    }

    const id = body.id ? String(body.id) : `prd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const price = Number(body.price) || 0;
    const compareAt = body.compare_at_price ? Number(body.compare_at_price) : null;
    const stockQty = Number.isFinite(Number(body.stock_qty)) ? Number(body.stock_qty) : 100;
    const isActive = body.is_active === false ? 0 : 1;

    await execute(
      `INSERT INTO minisite_products
        (id, business_id, title, title_ar, description, category, price, compare_at_price, currency, image_url, stock_qty, variants_json, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         title_ar = VALUES(title_ar),
         description = VALUES(description),
         category = VALUES(category),
         price = VALUES(price),
         compare_at_price = VALUES(compare_at_price),
         currency = VALUES(currency),
         image_url = VALUES(image_url),
         stock_qty = VALUES(stock_qty),
         variants_json = VALUES(variants_json),
         is_active = VALUES(is_active),
         sort_order = VALUES(sort_order)`,
      [
        id,
        businessId,
        title,
        body.title_ar ? String(body.title_ar).trim() : null,
        body.description ? String(body.description).trim() : null,
        body.category ? String(body.category).trim() : 'General',
        price,
        compareAt,
        String(body.currency || 'EGP').slice(0, 12),
        body.image_url ? String(body.image_url).trim() : null,
        stockQty,
        body.variants ? JSON.stringify(body.variants) : null,
        isActive,
        Number(body.sort_order) || 0,
      ],
    );

    return NextResponse.json({ success: true, id });
  } catch (e: any) {
    console.error('[POST /api/store/products]', e);
    return NextResponse.json({ error: e?.message || 'Failed to save product' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await ensureStoreTables();
    const user = await getCurrentUser();
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

    if (user.role === 'admin') {
      await execute(`DELETE FROM minisite_products WHERE id = ?`, [id]);
    } else {
      await execute(`DELETE FROM minisite_products WHERE id = ? AND business_id = ?`, [id, user.businessId]);
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('[DELETE /api/store/products]', e);
    return NextResponse.json({ error: e?.message || 'Failed to delete product' }, { status: 500 });
  }
}
