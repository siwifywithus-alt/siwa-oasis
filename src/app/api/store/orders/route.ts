import { NextRequest, NextResponse } from 'next/server';
import { query, execute } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ensureStoreTables } from '@/lib/store-db';

export async function GET(req: NextRequest) {
  try {
    await ensureStoreTables();
    const user = await getCurrentUser();
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const businessId = user.role === 'admin' && searchParams.get('businessId')
      ? String(searchParams.get('businessId'))
      : user.businessId;

    if (!businessId) {
      return NextResponse.json({ error: 'No business linked' }, { status: 400 });
    }

    const rows = await query<any>(
      `SELECT * FROM minisite_orders WHERE business_id = ? ORDER BY created_at DESC LIMIT 200`,
      [businessId],
    );
    return NextResponse.json({ orders: rows });
  } catch (e: any) {
    console.error('[GET /api/store/orders]', e);
    return NextResponse.json({ error: e?.message || 'Failed to load orders' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureStoreTables();
    const body = await req.json();
    const businessId = String(body.business_id || '').trim();
    const customerName = String(body.customer_name || '').trim();
    const customerPhone = String(body.customer_phone || '').trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!businessId || !customerName || !customerPhone || items.length === 0) {
      return NextResponse.json(
        { error: 'Customer name, phone, business_id, and at least one item are required' },
        { status: 400 },
      );
    }

    const subtotal = items.reduce((sum: number, it: any) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);
    const shippingFee = Number(body.shipping_fee) || 0;
    const total = subtotal + shippingFee;
    const id = `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const orderCode = `SW-${Math.floor(100000 + Math.random() * 900000)}`;
    const paymentMethod = String(body.payment_method || 'cod').slice(0, 40);
    const paymentStatus = paymentMethod === 'cod' ? 'cod' : (body.payment_reference ? 'submitted' : 'pending');

    await execute(
      `INSERT INTO minisite_orders
        (id, order_code, business_id, customer_name, customer_phone, customer_address, items_json, subtotal, shipping_fee, total, currency, payment_method, payment_reference, payment_status, order_status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`,
      [
        id,
        orderCode,
        businessId,
        customerName,
        customerPhone,
        body.customer_address ? String(body.customer_address).trim() : null,
        JSON.stringify(items),
        subtotal,
        shippingFee,
        total,
        String(body.currency || 'EGP').slice(0, 12),
        paymentMethod,
        body.payment_reference ? String(body.payment_reference).trim().slice(0, 255) : null,
        paymentStatus,
        body.notes ? String(body.notes).trim() : null,
      ],
    );

    return NextResponse.json({
      success: true,
      id,
      order_code: orderCode,
      total,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
    });
  } catch (e: any) {
    console.error('[POST /api/store/orders]', e);
    return NextResponse.json({ error: e?.message || 'Failed to place order' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await ensureStoreTables();
    const user = await getCurrentUser();
    if (!user || (user.role !== 'vendor' && user.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const id = String(body.id || '').trim();
    if (!id) return NextResponse.json({ error: 'Missing order id' }, { status: 400 });

    const orderStatus = body.order_status ? String(body.order_status).slice(0, 32) : null;
    const paymentStatus = body.payment_status ? String(body.payment_status).slice(0, 32) : null;

    if (user.role === 'admin') {
      await execute(
        `UPDATE minisite_orders SET
          order_status = COALESCE(?, order_status),
          payment_status = COALESCE(?, payment_status)
         WHERE id = ?`,
        [orderStatus, paymentStatus, id],
      );
    } else {
      await execute(
        `UPDATE minisite_orders SET
          order_status = COALESCE(?, order_status),
          payment_status = COALESCE(?, payment_status)
         WHERE id = ? AND business_id = ?`,
        [orderStatus, paymentStatus, id, user.businessId],
      );
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error('[PATCH /api/store/orders]', e);
    return NextResponse.json({ error: e?.message || 'Failed to update order' }, { status: 500 });
  }
}
