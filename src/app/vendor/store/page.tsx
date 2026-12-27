'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface Product {
  id: string;
  title: string;
  title_ar?: string;
  description?: string;
  category?: string;
  price: number;
  compare_at_price?: number | null;
  currency: string;
  image_url?: string;
  stock_qty: number;
  is_active: number;
}

interface Order {
  id: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  items_json: string;
  total: number;
  currency: string;
  payment_method: string;
  payment_reference?: string;
  payment_status: string;
  order_status: string;
  created_at: string;
}

export default function VendorStoreManagerPage() {
  const [tab, setTab] = useState<'products' | 'orders' | 'shopify'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shopDomain, setShopDomain] = useState('');
  const [shopToken, setShopToken] = useState('');
  const [hasShopToken, setHasShopToken] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);

  const [form, setForm] = useState({
    id: '',
    title: '',
    title_ar: '',
    description: '',
    category: 'Mobile Phones',
    price: '',
    compare_at_price: '',
    currency: 'EGP',
    image_url: '',
    stock_qty: '50',
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [pRes, oRes, sRes] = await Promise.all([
        fetch('/api/store/products?mine=1'),
        fetch('/api/store/orders'),
        fetch('/api/store/shopify-sync'),
      ]);
      if (pRes.ok) {
        const pd = await pRes.json();
        setProducts(pd.products || []);
      }
      if (oRes.ok) {
        const od = await oRes.json();
        setOrders(od.orders || []);
      }
      if (sRes.ok) {
        const sd = await sRes.json();
        setShopDomain(sd.shop_domain || '');
        setHasShopToken(Boolean(sd.has_token));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAll(); }, []);

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/store/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: form.id || undefined,
          title: form.title,
          title_ar: form.title_ar,
          description: form.description,
          category: form.category,
          price: parseFloat(form.price) || 0,
          compare_at_price: form.compare_at_price ? parseFloat(form.compare_at_price) : null,
          currency: form.currency,
          image_url: form.image_url,
          stock_qty: parseInt(form.stock_qty, 10) || 0,
        }),
      });
      if (res.ok) {
        setForm({ id: '', title: '', title_ar: '', description: '', category: 'Mobile Phones', price: '', compare_at_price: '', currency: 'EGP', image_url: '', stock_qty: '50' });
        await loadAll();
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id: string) {
    await fetch(`/api/store/products?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadAll();
  }

  async function updateOrder(id: string, patch: { order_status?: string; payment_status?: string }) {
    await fetch('/api/store/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...patch }),
    });
    await loadAll();
  }

  async function handleShopifyAction(action: 'save_config' | 'pull_from_shopify' | 'push_to_shopify') {
    setSyncing(true);
    setSyncMsg('');
    try {
      const res = await fetch('/api/store/shopify-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          shop_domain: shopDomain,
          ...(shopToken ? { access_token: shopToken } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSyncMsg(`⚠️ ${data.error || 'Sync failed'}`);
      } else if (action === 'save_config') {
        setHasShopToken(Boolean(data.has_token));
        setShopToken('');
        setSyncMsg('✅ Shopify store connected and saved.');
      } else if (action === 'pull_from_shopify') {
        setSyncMsg(`✅ Imported ${data.imported} product(s) from Shopify into your SiWiFy store.`);
        await loadAll();
      } else if (action === 'push_to_shopify') {
        setSyncMsg(`✅ Published ${data.pushed} product(s) from SiWiFy to your Shopify store.`);
      }
    } catch {
      setSyncMsg('⚠️ Network error during Shopify sync.');
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '1.5rem 1rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 900, margin: 0, color: '#0f172a' }}>🛍️ Store Products & Orders</h1>
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.25rem 0 0' }}>
            Manage your Shopify-style product catalog and incoming Vodafone Cash / InstaPay / COD orders.
          </p>
        </div>
        <Link href="/vendor/minisite" style={{ padding: '0.5rem 1rem', borderRadius: 10, background: '#f1f5f9', color: '#0f172a', fontWeight: 700, fontSize: '0.78rem', textDecoration: 'none' }}>
          ← Store & Payment Settings
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        <button type="button" onClick={() => setTab('products')} style={{ padding: '0.55rem 1.1rem', borderRadius: 10, border: 'none', background: tab === 'products' ? '#0f172a' : '#e2e8f0', color: tab === 'products' ? '#fff' : '#0f172a', fontWeight: 800, cursor: 'pointer' }}>
          Products ({products.length})
        </button>
        <button type="button" onClick={() => setTab('orders')} style={{ padding: '0.55rem 1.1rem', borderRadius: 10, border: 'none', background: tab === 'orders' ? '#0f172a' : '#e2e8f0', color: tab === 'orders' ? '#fff' : '#0f172a', fontWeight: 800, cursor: 'pointer' }}>
          Orders ({orders.length})
        </button>
        <button type="button" onClick={() => setTab('shopify')} style={{ padding: '0.55rem 1.1rem', borderRadius: 10, border: 'none', background: tab === 'shopify' ? '#166534' : '#dcfce7', color: tab === 'shopify' ? '#fff' : '#166534', fontWeight: 800, cursor: 'pointer' }}>
          🔗 Shopify Bridge & Reach
        </button>
      </div>

      {tab === 'shopify' ? (
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 900, margin: 0, color: '#0f172a' }}>🔗 Connect to Shopify & Cross-Channel Reach</h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0.3rem 0 0' }}>
              Sync products both ways: pull your Shopify catalog into SiWiFy (with Vodafone Cash, InstaPay & 0% commission), or push SiWiFy products to Shopify to reach Facebook/Instagram Shop, Google Shopping & TikTok.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: 4 }}>Shopify Store Domain</label>
              <input value={shopDomain} onChange={e => setShopDomain(e.target.value)} placeholder="your-store.myshopify.com" style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: 4 }}>
                Shopify Admin API Token {hasShopToken ? '(Saved ✓ — leave blank to keep)' : ''}
              </label>
              <input type="password" value={shopToken} onChange={e => setShopToken(e.target.value)} placeholder="shpat_..." style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button type="button" disabled={syncing} onClick={() => handleShopifyAction('save_config')} style={{ padding: '0.55rem 1rem', borderRadius: 10, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>
              Save Shopify Connection
            </button>
            <button type="button" disabled={syncing} onClick={() => handleShopifyAction('pull_from_shopify')} style={{ padding: '0.55rem 1rem', borderRadius: 10, border: 'none', background: '#166534', color: '#fff', fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}>
              ⬇ Pull Products from Shopify → SiWiFy
            </button>
            <button type="button" disabled={syncing} onClick={() => handleShopifyAction('push_to_shopify')} style={{ padding: '0.55rem 1rem', borderRadius: 10, border: 'none', background: '#D4AF37', color: '#0f172a', fontWeight: 900, fontSize: '0.78rem', cursor: 'pointer' }}>
              ⬆ Push SiWiFy Products → Shopify
            </button>
          </div>
          {syncMsg && <div style={{ fontSize: '0.82rem', fontWeight: 700, color: syncMsg.startsWith('⚠️') ? '#dc2626' : '#166534' }}>{syncMsg}</div>}
        </div>
      ) : tab === 'products' ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
          <form onSubmit={saveProduct} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Product Title (EN) *" style={{ padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
            <input value={form.title_ar} onChange={e => setForm(p => ({ ...p, title_ar: e.target.value }))} placeholder="اسم المنتج (عربي)" style={{ padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
            <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={{ padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }}>
              <option value="Mobile Phones">Mobile Phones</option>
              <option value="Accessories">Accessories</option>
              <option value="Mobile Repairs">Mobile Repairs</option>
              <option value="Used Phones">Used Phones</option>
              <option value="Siwa Products">Siwa Products</option>
            </select>
            <input required type="number" step="0.01" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} placeholder="Price *" style={{ padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
            <input type="number" step="0.01" value={form.compare_at_price} onChange={e => setForm(p => ({ ...p, compare_at_price: e.target.value }))} placeholder="Old Price (optional)" style={{ padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
            <input type="number" value={form.stock_qty} onChange={e => setForm(p => ({ ...p, stock_qty: e.target.value }))} placeholder="Stock Qty" style={{ padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
            <div style={{ display: 'flex', gap: '0.4rem', gridColumn: '1 / -1' }}>
              <input value={form.image_url} onChange={e => setForm(p => ({ ...p, image_url: e.target.value }))} placeholder="Product Image URL or upload" style={{ flex: 1, padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
              <label style={{ background: '#334155', color: '#fff', padding: '0.55rem 0.9rem', borderRadius: 8, fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}>
                ⬆ Upload
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const fd = new FormData();
                    fd.append('file', file);
                    const r = await fetch('/api/vendor/gallery/upload', { method: 'POST', body: fd });
                    const d = await r.json();
                    const u = d?.url || d?.fileUrl || d?.localUrl;
                    if (u) setForm(p => ({ ...p, image_url: u }));
                  }}
                />
              </label>
            </div>
            <textarea rows={2} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Product description..." style={{ gridColumn: '1 / -1', padding: '0.55rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
            <button type="submit" disabled={saving} style={{ gridColumn: '1 / -1', padding: '0.65rem', borderRadius: 10, border: 'none', background: '#D4AF37', color: '#0f172a', fontWeight: 900, cursor: 'pointer' }}>
              {saving ? 'Saving...' : form.id ? 'Update Product' : '+ Add Product'}
            </button>
          </form>

          {loading ? (
            <div style={{ color: '#64748b' }}>Loading products...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.85rem' }}>
              {products.map(p => (
                <div key={p.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {p.image_url && <img src={p.image_url} alt={p.title} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 10 }} />}
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>{p.title} {p.title_ar ? `• ${p.title_ar}` : ''}</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 900, color: '#0f172a' }}>{Number(p.price).toLocaleString()} {p.currency} <span style={{ color: '#64748b', fontWeight: 600 }}>(Stock: {p.stock_qty})</span></div>
                  <div style={{ display: 'flex', gap: '0.45rem', marginTop: 'auto' }}>
                    <button type="button" onClick={() => setForm({ id: p.id, title: p.title, title_ar: p.title_ar || '', description: p.description || '', category: p.category || '', price: String(p.price), compare_at_price: p.compare_at_price ? String(p.compare_at_price) : '', currency: p.currency, image_url: p.image_url || '', stock_qty: String(p.stock_qty) })} style={{ flex: 1, padding: '0.4rem', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>Edit</button>
                    <button type="button" onClick={() => deleteProduct(p.id)} style={{ padding: '0.4rem 0.7rem', borderRadius: 8, border: 'none', background: '#fee2e2', color: '#b91c1c', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {orders.length === 0 ? (
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              No orders received yet.
            </div>
          ) : orders.map(o => (
            <div key={o.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: '1rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 900, fontSize: '0.92rem' }}>{o.order_code} · {o.customer_name} ({o.customer_phone})</div>
                <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: 2 }}>
                  Total: <strong>{Number(o.total).toLocaleString()} {o.currency}</strong> · Method: <strong>{o.payment_method}</strong>
                  {o.payment_reference ? ` · Ref: ${o.payment_reference}` : ''}
                </div>
                {o.customer_address && <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{o.customer_address}</div>}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <select value={o.payment_status} onChange={e => updateOrder(o.id, { payment_status: e.target.value })} style={{ padding: '0.4rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}>
                  <option value="pending">Payment: Pending</option>
                  <option value="submitted">Payment: Submitted</option>
                  <option value="paid">Payment: Paid</option>
                  <option value="cod">Payment: COD</option>
                </select>
                <select value={o.order_status} onChange={e => updateOrder(o.id, { order_status: e.target.value })} style={{ padding: '0.4rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}>
                  <option value="new">Order: New</option>
                  <option value="confirmed">Order: Confirmed</option>
                  <option value="shipped">Order: Shipped</option>
                  <option value="completed">Order: Completed</option>
                  <option value="cancelled">Order: Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
