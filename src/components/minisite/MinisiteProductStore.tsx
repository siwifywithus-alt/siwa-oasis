'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useMinisiteLang } from '@/components/minisite/MinisiteLang';
import type { StorePaymentMethodId, StorePaymentSettings } from '@/lib/store-db';

export interface ProductVariant {
  name: string;
  nameAr?: string;
  price: number;
  compareAtPrice?: number;
}

export interface StoreProduct {
  id: string;
  title: string;
  title_ar?: string | null;
  description?: string | null;
  category?: string | null;
  price: number;
  compare_at_price?: number | null;
  currency: string;
  image_url?: string | null;
  stock_qty: number;
  variants_json?: string | ProductVariant[] | null;
}

interface CartItem {
  key: string;
  product: StoreProduct;
  variantLabel?: string;
  unitPrice: number;
  qty: number;
}

interface MinisiteProductStoreProps {
  businessId: string;
  businessName: string;
  whatsappDigits?: string;
  phone?: string;
  storeTitle?: string;
  storeTitleAr?: string;
  currency?: string;
  shippingFee?: number;
  payments?: StorePaymentSettings;
  accent?: string;
}

function parseVariants(raw: StoreProduct['variants_json']): ProductVariant[] {
  if (!raw) return [];
  try {
    const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(arr)) return [];
    return arr.filter((v) => v && typeof v.name === 'string' && Number.isFinite(Number(v.price)));
  } catch {
    return [];
  }
}

export default function MinisiteProductStore({
  businessId,
  businessName,
  whatsappDigits = '',
  phone = '',
  storeTitle,
  storeTitleAr,
  currency = 'EGP',
  shippingFee = 0,
  payments = { cod: { enabled: true } },
  accent = '#D4AF37',
}: MinisiteProductStoreProps) {
  const { ar } = useMinisiteLang();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<Record<string, number>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Checkout state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState<{ orderCode: string; total: number; method: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const availableMethods = useMemo(() => {
    const list: Array<{ id: StorePaymentMethodId; labelAr: string; labelEn: string; info?: string; needsRef?: boolean }> = [];
    if (payments?.vodafone_cash?.enabled) {
      list.push({ id: 'vodafone_cash', labelAr: 'فودافون كاش', labelEn: 'Vodafone Cash', info: payments.vodafone_cash.number, needsRef: true });
    }
    if (payments?.instapay?.enabled) {
      list.push({ id: 'instapay', labelAr: 'إنستاباي (InstaPay)', labelEn: 'InstaPay', info: payments.instapay.handle, needsRef: true });
    }
    if (payments?.orange_cash?.enabled) {
      list.push({ id: 'orange_cash', labelAr: 'أورنج كاش', labelEn: 'Orange Cash', info: payments.orange_cash.number, needsRef: true });
    }
    if (payments?.etisalat_cash?.enabled) {
      list.push({ id: 'etisalat_cash', labelAr: 'اتصالات كاش', labelEn: 'Etisalat Cash', info: payments.etisalat_cash.number, needsRef: true });
    }
    if (payments?.bank_transfer?.enabled) {
      list.push({ id: 'bank_transfer', labelAr: 'تحويل بنكي', labelEn: 'Bank Transfer', info: payments.bank_transfer.details, needsRef: true });
    }
    if (payments?.cod?.enabled !== false) {
      list.push({ id: 'cod', labelAr: 'الدفع عند الاستلام', labelEn: 'Cash on Delivery', needsRef: false });
    }
    return list;
  }, [payments]);

  const [paymentMethod, setPaymentMethod] = useState<StorePaymentMethodId>(
    availableMethods[0]?.id || 'cod',
  );

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.some(m => m.id === paymentMethod)) {
      setPaymentMethod(availableMethods[0].id);
    }
  }, [availableMethods, paymentMethod]);

  useEffect(() => {
    if (!businessId) return;
    setLoading(true);
    fetch(`/api/store/products?businessId=${encodeURIComponent(businessId)}`)
      .then(r => (r.ok ? r.json() : { products: [] }))
      .then(d => setProducts(Array.isArray(d.products) ? d.products : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [businessId]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach(p => { if (p.category) set.add(p.category); });
    return ['ALL', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(p => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (!q) return true;
      return `${p.title} ${p.title_ar || ''} ${p.description || ''} ${p.category || ''}`.toLowerCase().includes(q);
    });
  }, [products, category, search]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + Number(i.unitPrice) * i.qty, 0);
  const total = subtotal + (cart.length > 0 ? Number(shippingFee || 0) : 0);

  function addToCart(product: StoreProduct, variant?: ProductVariant) {
    setOrderResult(null);
    const variantLabel = variant ? (ar && variant.nameAr ? variant.nameAr : variant.name) : undefined;
    const unitPrice = variant ? Number(variant.price) : Number(product.price);
    const key = variant ? `${product.id}::${variant.name}` : product.id;

    setCart(prev => {
      const idx = prev.findIndex(i => i.key === key);
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { key, product, variantLabel, unitPrice, qty: 1 }];
    });
    setDrawerOpen(true);
  }

  function updateQty(itemKey: string, delta: number) {
    setCart(prev =>
      prev
        .map(item => (item.key === itemKey ? { ...item, qty: item.qty + delta } : item))
        .filter(item => item.qty > 0),
    );
  }

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    if (!customerName.trim() || !customerPhone.trim() || cart.length === 0) {
      setErrorMsg(ar ? 'يرجى إدخال الاسم ورقم الهاتف.' : 'Please enter your name and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/store/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_id: businessId,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_address: customerAddress,
          notes,
          shipping_fee: shippingFee,
          currency,
          payment_method: paymentMethod,
          payment_reference: paymentRef,
          items: cart.map(c => ({
            id: c.product.id,
            title: `${ar && c.product.title_ar ? c.product.title_ar : c.product.title}${c.variantLabel ? ` (${c.variantLabel})` : ''}`,
            price: Number(c.unitPrice),
            qty: c.qty,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Order failed');
      } else {
        setOrderResult({ orderCode: data.order_code, total: data.total, method: paymentMethod });
        setCart([]);
      }
    } catch {
      setErrorMsg(ar ? 'تعذر إرسال الطلب.' : 'Could not place order.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || products.length === 0) {
    return null;
  }

  const activeMethodObj = availableMethods.find(m => m.id === paymentMethod);
  const heading = ar ? (storeTitleAr || 'المتجر الإلكتروني') : (storeTitle || 'Online Store');

  return (
    <section
      id="minisite-store"
      dir={ar ? 'rtl' : 'ltr'}
      style={{ maxWidth: 1240, margin: '0 auto', padding: '2rem clamp(1rem, 3vw, 2rem)' }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.9rem)', fontWeight: 900, color: '#0f172a', margin: 0 }}>
            🛍️ {heading}
          </h2>
          <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0.25rem 0 0' }}>
            {ar ? 'اطلب مباشرة مع الدفع عبر فودافون كاش أو إنستاباي أو عند الاستلام' : 'Order directly with Vodafone Cash, InstaPay, or Cash on Delivery'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          {phone && (
            <a
              href={`tel:${phone}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1rem',
                borderRadius: 999,
                background: '#f1f5f9',
                color: '#0f172a',
                border: '1px solid #cbd5e1',
                fontWeight: 800,
                fontSize: '0.8rem',
                textDecoration: 'none',
              }}
            >
              📞 {ar ? 'اتصال مباشر' : 'Call Direct'}
            </a>
          )}
          {whatsappDigits && (
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.6rem 1rem',
                borderRadius: 999,
                background: '#16a34a',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.8rem',
                textDecoration: 'none',
              }}
            >
              💬 {ar ? 'طلب واتساب' : 'WhatsApp'}
            </a>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.65rem 1.2rem',
              borderRadius: 999,
              background: '#0f172a',
              color: '#fff',
              border: `1.5px solid ${accent}`,
              fontWeight: 800,
              fontSize: '0.82rem',
              cursor: 'pointer',
            }}
          >
            <span>🛒 {ar ? 'السلة' : 'Cart'}</span>
            <span style={{ background: accent, color: '#0f172a', borderRadius: 999, padding: '0.1rem 0.5rem', fontSize: '0.75rem', fontWeight: 900 }}>
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {categories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              style={{
                padding: '0.4rem 0.9rem',
                borderRadius: 999,
                border: `1px solid ${category === cat ? accent : '#cbd5e1'}`,
                background: category === cat ? accent : '#fff',
                color: category === cat ? '#0f172a' : '#475569',
                fontWeight: 800,
                fontSize: '0.76rem',
                cursor: 'pointer',
              }}
            >
              {cat === 'ALL' ? (ar ? 'الكل' : 'All') : cat}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={ar ? 'ابحث في المنتجات...' : 'Search products...'}
          style={{ padding: '0.5rem 0.9rem', borderRadius: 999, border: '1px solid #cbd5e1', fontSize: '0.8rem', minWidth: 220 }}
        />
      </div>

      {/* Product Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.1rem' }}>
        {filtered.map(product => {
          const title = ar && product.title_ar ? product.title_ar : product.title;
          const outOfStock = product.stock_qty <= 0;
          const variants = parseVariants(product.variants_json);
          const activeVarIdx = selectedVariantIdx[product.id] ?? 0;
          const activeVariant = variants[activeVarIdx];
          const displayPrice = activeVariant ? Number(activeVariant.price) : Number(product.price);
          const displayCompare = activeVariant?.compareAtPrice ?? product.compare_at_price;
          return (
            <div
              key={product.id}
              style={{
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 2px 10px rgba(15,23,42,0.04)',
              }}
            >
              <div style={{ aspectRatio: '4 / 3', background: '#f1f5f9', position: 'relative', overflow: 'hidden' }}>
                {product.image_url ? (
                  <img src={product.image_url} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '2rem' }}>
                    🛍️
                  </div>
                )}
                {product.category && (
                  <span style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(15,23,42,0.78)', color: '#fff', padding: '0.2rem 0.55rem', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700 }}>
                    {product.category}
                  </span>
                )}
              </div>

              <div style={{ padding: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#0f172a' }}>{title}</div>
                {product.description && (
                  <div style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.45, flex: 1 }}>
                    {product.description.slice(0, 110)}
                  </div>
                )}

                {variants.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.25rem' }}>
                    {variants.map((v, vIdx) => {
                      const active = vIdx === activeVarIdx;
                      return (
                        <button
                          key={v.name}
                          type="button"
                          onClick={() => setSelectedVariantIdx(prev => ({ ...prev, [product.id]: vIdx }))}
                          style={{
                            padding: '0.25rem 0.55rem',
                            borderRadius: 999,
                            border: `1px solid ${active ? accent : '#cbd5e1'}`,
                            background: active ? `${accent}28` : '#f8fafc',
                            color: '#0f172a',
                            fontSize: '0.7rem',
                            fontWeight: active ? 800 : 600,
                            cursor: 'pointer',
                          }}
                        >
                          {ar && v.nameAr ? v.nameAr : v.name}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.35rem' }}>
                  <span style={{ fontWeight: 900, fontSize: '1.05rem', color: '#0f172a' }}>
                    {displayPrice.toLocaleString()} {product.currency || currency}
                  </span>
                  {displayCompare && Number(displayCompare) > displayPrice && (
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                      {Number(displayCompare).toLocaleString()}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product, activeVariant)}
                  style={{
                    marginTop: '0.4rem',
                    width: '100%',
                    padding: '0.6rem',
                    borderRadius: 10,
                    border: 'none',
                    background: outOfStock ? '#cbd5e1' : accent,
                    color: '#0f172a',
                    fontWeight: 900,
                    fontSize: '0.8rem',
                    cursor: outOfStock ? 'not-allowed' : 'pointer',
                  }}
                >
                  {outOfStock ? (ar ? 'نفدت الكمية' : 'Out of Stock') : (ar ? '+ أضف للسلة' : '+ Add to Basket')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide-over Cart & Checkout Drawer */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 1200, background: 'rgba(15,23,42,0.55)', display: 'flex', justifyContent: ar ? 'flex-start' : 'flex-end' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ width: 'min(440px, 100vw)', height: '100%', background: '#fff', padding: '1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
              <strong style={{ fontSize: '1.05rem' }}>🛒 {ar ? 'سلة المشتريات والدفع' : 'Your Cart & Checkout'}</strong>
              <button type="button" onClick={() => setDrawerOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            {orderResult ? (
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 14, padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ fontWeight: 900, color: '#166534', fontSize: '1rem' }}>
                  ✅ {ar ? 'تم تسجيل طلبك بنجاح!' : 'Order Placed Successfully!'}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#1e293b' }}>
                  {ar ? 'رقم الطلب:' : 'Order Code:'} <strong>{orderResult.orderCode}</strong>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#1e293b' }}>
                  {ar ? 'الإجمالي:' : 'Total:'} <strong>{orderResult.total.toLocaleString()} {currency}</strong>
                </div>
                {whatsappDigits && (
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello ${businessName}, I placed order ${orderResult.orderCode} (Total: ${orderResult.total} ${currency}, Method: ${orderResult.method}).`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textAlign: 'center', padding: '0.65rem', borderRadius: 10, background: '#16a34a', color: '#fff', fontWeight: 800, textDecoration: 'none', fontSize: '0.82rem' }}
                  >
                    <i className="fab fa-whatsapp" /> {ar ? 'تأكيد الطلب عبر واتساب' : 'Confirm Order via WhatsApp'}
                  </a>
                )}
              </div>
            ) : cart.length === 0 ? (
              <div style={{ color: '#64748b', textAlign: 'center', padding: '2rem 0' }}>
                {ar ? 'السلة فارغة حالياً.' : 'Your cart is currently empty.'}
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {cart.map(({ key, product, variantLabel, unitPrice, qty }) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', padding: '0.6rem', background: '#f8fafc', borderRadius: 10 }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                          {ar && product.title_ar ? product.title_ar : product.title}
                          {variantLabel ? <span style={{ color: '#64748b', fontWeight: 600 }}> ({variantLabel})</span> : null}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{Number(unitPrice).toLocaleString()} {currency}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <button type="button" onClick={() => updateQty(key, -1)} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>-</button>
                        <span style={{ fontWeight: 800, fontSize: '0.82rem', minWidth: 18, textAlign: 'center' }}>{qty}</span>
                        <button type="button" onClick={() => updateQty(key, 1)} style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{ar ? 'المجموع الفرعي' : 'Subtotal'}</span>
                    <strong>{subtotal.toLocaleString()} {currency}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{ar ? 'الشحن' : 'Shipping'}</span>
                    <strong>{Number(shippingFee || 0).toLocaleString()} {currency}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 900, marginTop: '0.25rem' }}>
                    <span>{ar ? 'الإجمالي' : 'Total'}</span>
                    <span>{total.toLocaleString()} {currency}</span>
                  </div>
                </div>

                <form onSubmit={submitOrder} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.85rem' }}>
                  <input required value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder={ar ? 'الاسم الكامل *' : 'Full Name *'} style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
                  <input required value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder={ar ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'} style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />
                  <input value={customerAddress} onChange={e => setCustomerAddress(e.target.value)} placeholder={ar ? 'عنوان التوصيل' : 'Delivery Address'} style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />

                  <div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 800, marginBottom: '0.35rem' }}>
                      {ar ? 'طريقة الدفع:' : 'Payment Method:'}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                      {availableMethods.map(m => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          style={{
                            padding: '0.4rem 0.7rem',
                            borderRadius: 8,
                            border: `1.5px solid ${paymentMethod === m.id ? accent : '#cbd5e1'}`,
                            background: paymentMethod === m.id ? `${accent}22` : '#fff',
                            fontSize: '0.74rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {ar ? m.labelAr : m.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>

                  {activeMethodObj?.info && (
                    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '0.65rem', fontSize: '0.78rem', color: '#78350f' }}>
                      <div>{ar ? 'بيانات التحويل:' : 'Transfer To:'}</div>
                      <strong style={{ fontSize: '0.88rem' }}>{activeMethodObj.info}</strong>
                    </div>
                  )}

                  {activeMethodObj?.needsRef && (
                    <input
                      value={paymentRef}
                      onChange={e => setPaymentRef(e.target.value)}
                      placeholder={ar ? 'رقم المحفظة المحوّل منها / رقم العملية' : 'Sender Wallet Number / Transfer Reference'}
                      style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }}
                    />
                  )}

                  <input value={notes} onChange={e => setNotes(e.target.value)} placeholder={ar ? 'ملاحظات إضافية' : 'Order notes'} style={{ padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.8rem' }} />

                  {errorMsg && <div style={{ color: '#dc2626', fontSize: '0.78rem', fontWeight: 700 }}>{errorMsg}</div>}

                  <button
                    type="submit"
                    disabled={submitting}
                    style={{ padding: '0.75rem', borderRadius: 10, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 900, fontSize: '0.86rem', cursor: 'pointer' }}
                  >
                    {submitting ? (ar ? 'جاري إرسال الطلب...' : 'Placing Order...') : (ar ? `تأكيد الطلب (${total.toLocaleString()} ${currency})` : `Place Order (${total.toLocaleString()} ${currency})`)}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
