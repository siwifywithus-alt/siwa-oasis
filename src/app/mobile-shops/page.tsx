'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

interface MobileProduct {
  title: string;
  titleAr: string | null;
  price: number;
  currency: string;
  imageUrl: string | null;
  stockQty: number;
  category: string | null;
}

interface MobileShop {
  id: string;
  name: string;
  nameAr: string | null;
  slug: string;
  phone: string | null;
  whatsapp: string | null;
  tier: string;
  address: string | null;
  mapUrl: string | null;
  products: MobileProduct[];
}

export default function MobileShopsPage() {
  const [query, setQuery] = useState('');
  const [shops, setShops] = useState<MobileShop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchError, setSearchError] = useState('');

  const search = useCallback(async (value: string) => {
    setLoading(true);
    setSearchError('');
    try {
      const response = await fetch(`/api/mobile-shops/search?q=${encodeURIComponent(value)}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Search failed (${response.status})`);
      }
      setShops(Array.isArray(data.shops) ? data.shops : []);
    } catch (error) {
      console.error('[Mobile Shops] Search failed:', error);
      setShops([]);
      setSearchError('We could not load mobile shops right now. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void search('');
  }, [search]);

  return (
    <main className="min-h-screen bg-[#f4f1e8] px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-amber-700">Siwa Oasis</p>
        <h1 className="mt-2 text-4xl font-black">Where can I find a mobile phone?</h1>
        <p className="mt-3 text-slate-600">
          Search shops and live catalog items registered in the SiWiFy mobile marketplace.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Category:{' '}
          <Link href="/siwa-craft" className="font-semibold text-amber-800 underline">
            Trade &amp; Crafts
          </Link>
          {' '}→ Mobile Phones &amp; Accessories Shop
        </p>

        <form
          className="mt-8 flex max-w-3xl gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void search(query);
          }}
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search iPhone, Samsung, accessories..."
            className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3"
          />
          <button type="submit" className="rounded-xl bg-slate-950 px-5 py-3 font-bold text-white">
            Search
          </button>
        </form>

        {loading ? (
          <p className="mt-8 text-slate-500">Searching shops...</p>
        ) : searchError ? (
          <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
            <p>{searchError}</p>
            <button type="button" onClick={() => void search(query)} className="mt-3 font-bold underline">
              Try again
            </button>
          </div>
        ) : shops.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
            <p>No matching mobile shops or in-stock products were found.</p>
            <Link href="/signup?market=siwa&typeId=mobile_shop" className="mt-3 inline-flex font-bold text-amber-800 underline">
              Register your mobile shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {shops.map((shop) => (
              <article key={shop.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">{shop.name}</h2>
                    {shop.address && <p className="mt-1 text-sm text-slate-500">{shop.address}</p>}
                  </div>
                  {shop.tier !== 'free' && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-800">
                      {shop.tier.toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="mt-4 grid gap-2">
                  {shop.products.slice(0, 4).map((product, index) => (
                    <div key={`${shop.id}-${index}`} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                      <div>
                        <p className="font-bold">{product.title}</p>
                        <p className="text-xs text-slate-500">{product.stockQty} in stock</p>
                      </div>
                      {product.price > 0 && (
                        <strong>{product.price.toLocaleString()} {product.currency}</strong>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <a href={`/${shop.slug}`} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold">
                    Shop profile
                  </a>
                  {shop.whatsapp && (
                    <a
                      href={`https://wa.me/${String(shop.whatsapp).replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white"
                    >
                      WhatsApp
                    </a>
                  )}
                  {shop.mapUrl && (
                    <a href={shop.mapUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-sky-600 px-3 py-2 text-sm font-bold text-white">
                      Directions
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
