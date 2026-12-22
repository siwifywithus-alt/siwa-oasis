'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { SOCIAL_PLATFORM_META, type SocialPlatform, type SlideSocialLink } from '@/lib/slide-typography';
import type { StorePaymentSettings } from '@/lib/store-db';

interface SectionControl {
  id: string;
  name: string;
  icon: string;
  visible: boolean;
  label: string;
  order: number;
  fieldCount: number;
  filledCount: number;
}

interface MinisiteSettings {
  is_published: boolean;
  slug: string;
  name?: string;
  minisite_color?: string;
  minisite_font?: string;
  section_label_edit_enabled?: boolean;
  brand_logo?: string;
  social_title?: string;
  social_description?: string;
  social_show_siwify_badge?: boolean;
  show_website_social_bar?: boolean;
  social_whatsapp?: string;
  website_social_links?: SlideSocialLink[];
  store_enabled?: boolean;
  store_title?: string;
  store_title_ar?: string;
  store_currency?: string;
  store_shipping_fee?: number;
  store_payments?: StorePaymentSettings;
}

const COLOR_PRESETS = [
  { label: 'Sand Gold',   value: '#D4AF37', bg: '#fdf8ee' },
  { label: 'Oasis Green', value: '#2d6a4f', bg: '#f0fdf4' },
  { label: 'Desert Terracotta', value: '#c1440e', bg: '#fff7ed' },
  { label: 'Royal Midnight',  value: '#1e3a5f', bg: '#eff6ff' },
  { label: 'Slate Charcoal',  value: '#475569', bg: '#f8fafc' },
];

const MS_CSS = `
  .ms-root {
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    color: #0f172a;
  }
  .ms-card {
    background: #ffffff; border: 1px solid #eef0f5; border-radius: 22px;
    padding: 1.75rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    margin-bottom: 1.5rem; transition: box-shadow 0.2s;
  }
  .ms-card:hover { box-shadow: 0 8px 32px rgba(0,0,0,0.07); }

  .ms-pub-banner {
    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
    gap: 1rem; padding: 1.25rem 1.5rem; border-radius: 18px; border: 1px solid;
    margin-bottom: 1.5rem; transition: all 0.2s;
  }
  .ms-pub-banner.live { background: rgba(34,197,94,0.05); border-color: rgba(34,197,94,0.25); }
  .ms-pub-banner.draft { background: #fdfbf5; border-color: rgba(212,175,55,0.25); }

  .ms-sec-item {
    display: flex; align-items: center; gap: 0.85rem;
    padding: 0.85rem 1rem; border-radius: 14px;
    background: #fafafa; border: 1.5px solid #f1f5f9;
    margin-bottom: 0.6rem; transition: all 0.18s;
  }
  .ms-sec-item:hover { background: #fff; border-color: #e2e8f0; }
  .ms-sec-item.is-dragging { opacity: 0.35; border-style: dashed; border-color: #D4AF37; }
  .ms-sec-item.drag-over { border-top: 3px solid #D4AF37; transform: translateY(-2px); }

  .ms-drag-handle {
    cursor: grab; color: #cbd5e1; font-size: 0.85rem; padding: 4px;
    transition: color 0.15s; flex-shrink: 0;
  }
  .ms-drag-handle:hover { color: #64748b; }
  .ms-drag-handle:active { cursor: grabbing; }

  .ms-toggle {
    width: 36px; height: 20px; border-radius: 10px;
    border: none; cursor: pointer; position: relative;
    transition: background 0.2s; flex-shrink: 0; padding: 0;
  }
  .ms-toggle.on { background: #10b981; }
  .ms-toggle.off { background: #cbd5e1; }
  .ms-toggle::after {
    content: ''; position: absolute; top: 2px; left: 2px;
    width: 16px; height: 16px; border-radius: 50%; background: #fff;
    transition: transform 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }
  .ms-toggle.on::after { transform: translateX(16px); }

  .ms-btn-icon {
    width: 30px; height: 30px; border-radius: 8px;
    border: 1px solid #e2e8f0; background: #fff; color: #64748b;
    display: flex; align-items: center; justify-content: center;
    font-size: 0.7rem; cursor: pointer; transition: all 0.15s;
  }
  .ms-btn-icon:hover { background: #f1f5f9; color: #0f172a; }
`;

export default function VendorMinisitePage() {
  const [settings, setSettings] = useState<MinisiteSettings | null>(null);
  const [sections, setSections] = useState<SectionControl[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const res = await fetch('/api/vendor/story');
      const data = await res.json();
      const biz = data.business || {};
      const customDataInit = typeof biz.custom_data === 'string' ? JSON.parse(biz.custom_data || '{}') : (biz.custom_data || {});
      setSettings({
        is_published: !!biz.is_published,
        slug: biz.slug || biz.id || '',
        name: biz.name_ar || biz.name || '',
        minisite_color: biz.minisite_color || '#D4AF37',
        minisite_font: biz.minisite_font || 'Inter',
        brand_logo: customDataInit.brand_logo || customDataInit.logo || '',
        social_title: customDataInit.social_title || biz.name_ar || biz.name || '',
        social_description: customDataInit.social_description || customDataInit.tagline || '',
        social_show_siwify_badge: customDataInit.social_show_siwify_badge !== false,
        show_website_social_bar: customDataInit.show_website_social_bar !== false,
        social_whatsapp: customDataInit.social_whatsapp || customDataInit.whatsapp || '',
        website_social_links: Array.isArray(customDataInit.website_social_links) ? customDataInit.website_social_links : [],
        store_enabled: !!customDataInit.store_enabled,
        store_title: customDataInit.store_title || '',
        store_title_ar: customDataInit.store_title_ar || '',
        store_currency: customDataInit.store_currency || 'EGP',
        store_shipping_fee: Number(customDataInit.store_shipping_fee) || 0,
        store_payments: customDataInit.store_payments || { cod: { enabled: true } },
      });

      const settingsResponse = await fetch('/api/vendor/minisite/settings');
      if (settingsResponse.ok) {
        const savedSettings = await settingsResponse.json();
        setSettings(current => current ? {
          ...current,
          section_label_edit_enabled: !!savedSettings.section_label_edit_enabled,
          brand_logo: savedSettings.brand_logo ?? current.brand_logo,
          social_title: savedSettings.social_title || current.social_title,
          social_description: savedSettings.social_description || current.social_description,
          social_show_siwify_badge: savedSettings.social_show_siwify_badge ?? current.social_show_siwify_badge,
          show_website_social_bar: savedSettings.show_website_social_bar ?? current.show_website_social_bar,
          social_whatsapp: savedSettings.social_whatsapp ?? current.social_whatsapp,
          website_social_links: Array.isArray(savedSettings.website_social_links) ? savedSettings.website_social_links : current.website_social_links,
          store_enabled: savedSettings.store_enabled ?? current.store_enabled,
          store_title: savedSettings.store_title ?? current.store_title,
          store_title_ar: savedSettings.store_title_ar ?? current.store_title_ar,
          store_currency: savedSettings.store_currency ?? current.store_currency,
          store_shipping_fee: savedSettings.store_shipping_fee ?? current.store_shipping_fee,
          store_payments: savedSettings.store_payments ?? current.store_payments,
        } : current);
      }

      if (data.structure) {
        const customData = typeof biz.custom_data === 'string' ? JSON.parse(biz.custom_data || '{}') : (biz.custom_data || {});
        const hiddenSections: string[] = customData.hidden_sections || [];
        const sectionLabels: Record<string, string> = customData.section_labels || {};
        const sectionOrder: string[] = customData.section_order || [];

        const mapped: SectionControl[] = data.structure.map((s: any, idx: number) => ({
          id: s.id,
          name: s.name,
          icon: s.icon || '📋',
          visible: !hiddenSections.includes(s.id),
          label: sectionLabels[s.id] || s.name,
          order: sectionOrder.indexOf(s.id) !== -1 ? sectionOrder.indexOf(s.id) : idx,
          fieldCount: s.fields.length,
          filledCount: s.fields.filter((f: any) => f.value !== null && f.value !== '' && f.value !== undefined).length,
        }));
        mapped.sort((a, b) => a.order - b.order);
        setSections(mapped);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function toggleSection(id: string) {
    setSections(prev => prev.map(s => s.id === id ? { ...s, visible: !s.visible } : s));
  }

  function moveSection(id: string, dir: 'up' | 'down') {
    setSections(prev => {
      const idx = prev.findIndex(s => s.id === id);
      if (dir === 'up' && idx === 0) return prev;
      if (dir === 'down' && idx === prev.length - 1) return prev;
      const next = [...prev];
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next.map((s, i) => ({ ...s, order: i }));
    });
  }

  function handleDropReorder(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    setSections(prev => {
      const next = [...prev];
      const [movedItem] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, movedItem);
      return next.map((s, i) => ({ ...s, order: i }));
    });
  }

  function updateLabel(id: string, label: string) {
    setSections(prev => prev.map(s => s.id === id ? { ...s, label } : s));
  }

  async function saveSettings() {
    setSaving(true);
    try {
      const hiddenSections = sections.filter(s => !s.visible).map(s => s.id);
      const sectionLabels: Record<string, string> = {};
      const sectionOrder = sections.map(s => s.id);
      sections.forEach(s => { sectionLabels[s.id] = s.label; });

      await fetch('/api/vendor/minisite/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hidden_sections: hiddenSections,
          section_labels: sectionLabels,
          section_order: sectionOrder,
          minisite_color: settings?.minisite_color,
          minisite_font: settings?.minisite_font,
          brand_logo: settings?.brand_logo,
          social_title: settings?.social_title,
          social_description: settings?.social_description,
          social_show_siwify_badge: settings?.social_show_siwify_badge !== false,
          show_website_social_bar: settings?.show_website_social_bar !== false,
          social_whatsapp: settings?.social_whatsapp || '',
          website_social_links: settings?.website_social_links || [],
          store_enabled: !!settings?.store_enabled,
          store_title: settings?.store_title || '',
          store_title_ar: settings?.store_title_ar || '',
          store_currency: settings?.store_currency || 'EGP',
          store_shipping_fee: Number(settings?.store_shipping_fee) || 0,
          store_payments: settings?.store_payments || { cod: { enabled: true } },
        }),
      });
      setSavedMsg('✓ Settings saved');
      setTimeout(() => setSavedMsg(''), 2500);
    } catch (e) {
      setSavedMsg('⚠️ Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish() {
    setPublishing(true);
    try {
      const newState = !settings?.is_published;
      await fetch('/api/vendor/minisite/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: newState }),
      });
      setSettings(p => p ? { ...p, is_published: newState } : p);
    } catch (e) { console.error(e); }
    finally { setPublishing(false); }
  }

  function copyUrl() {
    if (!settings?.slug) return;
    const url = `${window.location.origin}/${settings.slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px', color: '#94a3b8', fontWeight: 600 }}>
      Loading minisite settings...
    </div>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: MS_CSS }} />
      <div className="ms-root">

        {/* Top Header */}
        <div style={{ marginBottom: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', marginBottom: '4px' }}>
              🌐 Minisite & Theme Studio
            </h1>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>
              Customize your vanity URL, brand colors, section visibility and live status
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {settings?.slug && (
              <Link href={`/${settings.slug}`} target="_blank" style={{ fontSize: '0.75rem', fontWeight: 800, color: '#D4AF37', background: '#fdf8ee', padding: '0.55rem 1.1rem', borderRadius: '12px', border: '1px solid #fde68a', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <i className="fas fa-external-link-alt" style={{ fontSize: '0.65rem' }} /> View Live Minisite
              </Link>
            )}
            <button
              onClick={saveSettings}
              disabled={saving}
              style={{ background: 'linear-gradient(135deg, #D4AF37, #f0c842)', color: '#1a1000', border: 'none', padding: '0.55rem 1.25rem', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 800, cursor: saving ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 14px rgba(212,175,55,0.3)' }}
            >
              <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-check'}`} />
              {saving ? 'Saving...' : savedMsg || 'Save Theme'}
            </button>
          </div>
        </div>

        {/* Live Banner */}
        <div className={`ms-pub-banner ${settings?.is_published ? 'live' : 'draft'}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: settings?.is_published ? '#22c55e' : '#f59e0b', boxShadow: settings?.is_published ? '0 0 8px rgba(34,197,94,0.6)' : 'none' }} />
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 900, color: settings?.is_published ? '#166534' : '#92400e' }}>
                {settings?.is_published ? 'Business profile is publicly listed' : 'Business profile is not listed'}
              </div>
              {settings?.slug && (
                <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 600, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span>Vanity URL: <strong style={{ color: '#0f172a' }}>/{settings.slug}</strong></span>
                  <button onClick={copyUrl} style={{ background: 'none', border: 'none', color: '#D4AF37', fontWeight: 800, cursor: 'pointer', fontSize: '0.68rem' }}>
                    {copied ? '✓ Copied!' : 'Copy Link'}
                  </button>
                </div>
              )}
            </div>
          </div>
          <button
            onClick={togglePublish}
            disabled={publishing}
            style={{ padding: '0.55rem 1.25rem', borderRadius: '12px', fontSize: '0.78rem', fontWeight: 800, border: 'none', cursor: 'pointer', background: settings?.is_published ? '#dc2626' : '#16a34a', color: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          >
            {publishing ? 'Updating...' : settings?.is_published ? 'Hide Public Profile' : 'List Public Profile'}
          </button>
        </div>

        {/* Brand Theme Card */}
        <div className="ms-card">
          <h2 style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.25rem' }}>🎨 Brand Color Preset</h2>
          <p style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 500, marginBottom: '1.25rem' }}>Select your primary brand accent color for headings, buttons and badges</p>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {COLOR_PRESETS.map(cp => {
              const isSelected = settings?.minisite_color === cp.value;
              return (
                <button
                  key={cp.value}
                  onClick={() => setSettings(p => p ? { ...p, minisite_color: cp.value } : p)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '14px', border: `2px solid ${isSelected ? cp.value : '#e2e8f0'}`, background: isSelected ? cp.bg : '#fff', cursor: 'pointer', transition: 'all 0.18s' }}
                >
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: cp.value }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: isSelected ? 900 : 600, color: '#0f172a' }}>{cp.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Brand Logo & Social Share Card Studio */}
        <div className="ms-card">
          <h2 style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.25rem' }}>
            📣 Website Logo & Social Media Share Card (Co-branded with SiWiFy)
          </h2>
          <p style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, marginBottom: '1.1rem' }}>
            When your website link is shared on Facebook, WhatsApp, Instagram, or X, it displays your own logo, title, and description with a smaller SiWiFy sign.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
                  Website Logo URL or Upload
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    value={settings?.brand_logo || ''}
                    onChange={e => setSettings(p => p ? { ...p, brand_logo: e.target.value } : p)}
                    placeholder="https://... or upload logo"
                    style={{ flex: 1, padding: '0.55rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.78rem' }}
                  />
                  <label style={{ background: '#0f172a', color: '#fff', padding: '0.55rem 0.85rem', borderRadius: 10, fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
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
                        try {
                          const r = await fetch('/api/vendor/gallery/upload', { method: 'POST', body: fd });
                          const d = await r.json();
                          const uploadedUrl = d?.url || d?.fileUrl || d?.localUrl;
                          if (uploadedUrl) {
                            setSettings(p => p ? { ...p, brand_logo: uploadedUrl } : p);
                          }
                        } catch { /* ignore */ }
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
                  Social Share Title
                </label>
                <input
                  type="text"
                  value={settings?.social_title || ''}
                  onChange={e => setSettings(p => p ? { ...p, social_title: e.target.value } : p)}
                  placeholder={settings?.name || 'Your Website Name'}
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.78rem', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
                  Social Share Description
                </label>
                <textarea
                  rows={3}
                  value={settings?.social_description || ''}
                  onChange={e => setSettings(p => p ? { ...p, social_description: e.target.value } : p)}
                  placeholder="Short description shown on Facebook, WhatsApp & X link previews..."
                  style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.78rem', boxSizing: 'border-box' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.76rem', fontWeight: 700, color: '#334155', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={settings?.social_show_siwify_badge !== false}
                  onChange={e => setSettings(p => p ? { ...p, social_show_siwify_badge: e.target.checked } : p)}
                />
                Include smaller SiWiFy sign on social preview card
              </label>
            </div>

            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: '0.4rem' }}>
                Live Social Media Preview Card (1200×630)
              </div>
              <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid #cbd5e1', background: '#070b12' }}>
                <img
                  src={`/api/og/site?slug=${encodeURIComponent(settings?.slug || '')}&title=${encodeURIComponent(settings?.social_title || settings?.name || '')}&desc=${encodeURIComponent(settings?.social_description || '')}&logo=${encodeURIComponent(settings?.brand_logo || '')}&color=${encodeURIComponent(settings?.minisite_color || '#D4AF37')}&showSiwify=${settings?.social_show_siwify_badge === false ? '0' : '1'}`}
                  alt="Social Share Card Preview"
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Website WhatsApp & Social Media Links (Optional Dashboard Toggle) */}
        <div className="ms-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.2rem' }}>
                💬 Website WhatsApp & Social Media Bar (Optional)
              </h2>
              <p style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, margin: 0 }}>
                Enable or disable direct WhatsApp & social media buttons on your public website.
              </p>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', fontWeight: 800, color: '#0f172a', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings?.show_website_social_bar !== false}
                onChange={e => setSettings(p => p ? { ...p, show_website_social_bar: e.target.checked } : p)}
              />
              Show on Website
            </label>
          </div>

          <div style={{ marginBottom: '0.9rem' }}>
            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
              Direct WhatsApp Number (with country code, e.g. 2010xxxxxxxx)
            </label>
            <input
              type="text"
              value={settings?.social_whatsapp || ''}
              onChange={e => setSettings(p => p ? { ...p, social_whatsapp: e.target.value } : p)}
              placeholder="2010xxxxxxxx"
              style={{ width: '100%', maxWidth: 360, padding: '0.55rem 0.75rem', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: '0.78rem' }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.8rem' }}>
            {(['whatsapp', 'facebook', 'instagram', 'youtube', 'tiktok', 'x', 'linkedin', 'website'] as SocialPlatform[]).map(plat => {
              const meta = SOCIAL_PLATFORM_META[plat];
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() => {
                    const next: SlideSocialLink = {
                      id: `wsoc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                      platform: plat,
                      url: '',
                      label: meta.label,
                    };
                    setSettings(p => p ? { ...p, website_social_links: [...(p.website_social_links || []), next] } : p);
                  }}
                  style={{
                    background: '#f8fafc',
                    border: `1px solid ${meta.color}55`,
                    color: '#0f172a',
                    padding: '0.35rem 0.75rem',
                    borderRadius: 999,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <i className={meta.icon} style={{ color: meta.color }} /> + {meta.label}
                </button>
              );
            })}
          </div>

          {(settings?.website_social_links || []).length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(settings?.website_social_links || []).map((link, idx) => {
                const meta = SOCIAL_PLATFORM_META[link.platform] || SOCIAL_PLATFORM_META.website;
                const updateLink = (patch: Partial<SlideSocialLink>) => {
                  setSettings(p => p ? {
                    ...p,
                    website_social_links: (p.website_social_links || []).map((item, i) => (i === idx ? { ...item, ...patch } : item)),
                  } : p);
                };
                return (
                  <div key={link.id} style={{ display: 'grid', gridTemplateColumns: '130px 1.5fr 1fr 34px', gap: '0.45rem', alignItems: 'center' }}>
                    <select
                      value={link.platform}
                      onChange={e => updateLink({ platform: e.target.value as SocialPlatform })}
                      style={{ padding: '0.45rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                    >
                      {(Object.keys(SOCIAL_PLATFORM_META) as SocialPlatform[]).map(k => (
                        <option key={k} value={k}>{SOCIAL_PLATFORM_META[k].label}</option>
                      ))}
                    </select>
                    <input
                      value={link.url}
                      onChange={e => updateLink({ url: e.target.value })}
                      placeholder={meta.placeholder}
                      style={{ padding: '0.45rem 0.65rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                    />
                    <input
                      value={link.label || ''}
                      onChange={e => updateLink({ label: e.target.value })}
                      placeholder={meta.label}
                      style={{ padding: '0.45rem 0.65rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                    />
                    <button
                      type="button"
                      onClick={() => setSettings(p => p ? { ...p, website_social_links: (p.website_social_links || []).filter((_, i) => i !== idx) } : p)}
                      style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca', borderRadius: 8, height: 32, cursor: 'pointer', fontWeight: 800 }}
                      title="Remove"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Online Product Store (Shopify-style Optional Module + Egyptian Payments) */}
        <div className="ms-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.2rem' }}>
                🛍️ Online Product Store & Payment Methods (Optional)
              </h2>
              <p style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, margin: 0 }}>
                Enable a full Shopify-style store with shopping cart and Vodafone Cash, InstaPay, Orange/Etisalat Cash, Bank Transfer, or Cash on Delivery.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.78rem', fontWeight: 800, color: '#0f172a', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={!!settings?.store_enabled}
                  onChange={e => setSettings(p => p ? { ...p, store_enabled: e.target.checked } : p)}
                />
                Enable Store on Website
              </label>
              <Link
                href="/vendor/store"
                style={{ background: '#0f172a', color: '#fff', padding: '0.45rem 0.9rem', borderRadius: 10, fontSize: '0.74rem', fontWeight: 800, textDecoration: 'none' }}
              >
                Manage Products & Orders →
              </Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#334155', marginBottom: 4 }}>Store Title (EN)</label>
              <input value={settings?.store_title || ''} onChange={e => setSettings(p => p ? { ...p, store_title: e.target.value } : p)} placeholder="Online Store" style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#334155', marginBottom: 4 }}>Store Title (AR)</label>
              <input value={settings?.store_title_ar || ''} onChange={e => setSettings(p => p ? { ...p, store_title_ar: e.target.value } : p)} placeholder="المتجر الإلكتروني" style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#334155', marginBottom: 4 }}>Currency</label>
              <select value={settings?.store_currency || 'EGP'} onChange={e => setSettings(p => p ? { ...p, store_currency: e.target.value } : p)} style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem' }}>
                <option value="EGP">EGP</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 800, color: '#334155', marginBottom: 4 }}>Flat Shipping Fee</label>
              <input type="number" min="0" value={settings?.store_shipping_fee ?? 0} onChange={e => setSettings(p => p ? { ...p, store_shipping_fee: parseFloat(e.target.value) || 0 } : p)} style={{ width: '100%', padding: '0.5rem 0.7rem', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.78rem', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '0.65rem' }}>
            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                <input
                  type="checkbox"
                  checked={!!settings?.store_payments?.vodafone_cash?.enabled}
                  onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, vodafone_cash: { ...p.store_payments?.vodafone_cash, enabled: e.target.checked } } } : p)}
                />
                Vodafone Cash (فودافون كاش)
              </label>
              <input
                value={settings?.store_payments?.vodafone_cash?.number || ''}
                onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, vodafone_cash: { enabled: !!p.store_payments?.vodafone_cash?.enabled, number: e.target.value } } } : p)}
                placeholder="010xxxxxxxx"
                style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.75rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                <input
                  type="checkbox"
                  checked={!!settings?.store_payments?.instapay?.enabled}
                  onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, instapay: { ...p.store_payments?.instapay, enabled: e.target.checked } } } : p)}
                />
                InstaPay (إنستاباي)
              </label>
              <input
                value={settings?.store_payments?.instapay?.handle || ''}
                onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, instapay: { enabled: !!p.store_payments?.instapay?.enabled, handle: e.target.value } } } : p)}
                placeholder="name@instapay or phone"
                style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.75rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                <input
                  type="checkbox"
                  checked={!!settings?.store_payments?.orange_cash?.enabled}
                  onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, orange_cash: { ...p.store_payments?.orange_cash, enabled: e.target.checked } } } : p)}
                />
                Orange Cash
              </label>
              <input
                value={settings?.store_payments?.orange_cash?.number || ''}
                onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, orange_cash: { enabled: !!p.store_payments?.orange_cash?.enabled, number: e.target.value } } } : p)}
                placeholder="012xxxxxxxx"
                style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: 6, border: '1px solid #cbd5e1', fontSize: '0.75rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ padding: '0.65rem', borderRadius: 10, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.76rem', fontWeight: 800, marginBottom: '0.4rem' }}>
                <input
                  type="checkbox"
                  checked={settings?.store_payments?.cod?.enabled !== false}
                  onChange={e => setSettings(p => p ? { ...p, store_payments: { ...p.store_payments, cod: { enabled: e.target.checked } } } : p)}
                />
                Cash on Delivery (الدفع عند الاستلام)
              </label>
              <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Pay upon receiving the order</div>
            </div>
          </div>
        </div>

        {/* Section Visibility & Ordering */}
        <div className="ms-card">
          <h2 style={{ fontSize: '0.95rem', fontWeight: 900, color: '#0f172a', marginBottom: '0.25rem' }}>📋 Minisite Sections & Ordering</h2>
          <p style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 500, marginBottom: '1.25rem' }}>Toggle visibility and drag to reorder navigation tabs on your public minisite. Section titles are locked by admin by default.</p>

          {sections.map((sec, i) => (
            <div 
              key={sec.id} 
              className={`ms-sec-item ${draggedIdx === i ? 'is-dragging' : ''} ${dragOverIdx === i ? 'drag-over' : ''}`}
              draggable
              onDragStart={(e) => {
                setDraggedIdx(i);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(i));
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverIdx !== i) setDragOverIdx(i);
              }}
              onDragLeave={() => {
                if (dragOverIdx === i) setDragOverIdx(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const fromIdx = draggedIdx ?? parseInt(e.dataTransfer.getData('text/plain'), 10);
                if (!isNaN(fromIdx)) {
                  handleDropReorder(fromIdx, i);
                }
                setDraggedIdx(null);
                setDragOverIdx(null);
              }}
              onDragEnd={() => {
                setDraggedIdx(null);
                setDragOverIdx(null);
              }}
            >
              <div className="ms-drag-handle" title="Drag to reorder section tab">
                <i className="fas fa-grip-vertical" />
              </div>
              <button
                className={`ms-toggle ${sec.visible ? 'on' : 'off'}`}
                onClick={() => toggleSection(sec.id)}
                title={sec.visible ? 'Hide section' : 'Show section'}
              />
              <span style={{ fontSize: '1rem', flexShrink: 0 }}>{sec.icon}</span>
              <input
                type="text"
                value={sec.label}
                onChange={e => updateLabel(sec.id, e.target.value)}
                disabled={!settings?.section_label_edit_enabled}
                title={settings?.section_label_edit_enabled ? 'Edit section title' : 'Section title editing is locked by admin'}
                style={{ flex: 1, border: 'none', background: 'transparent', fontSize: '0.82rem', fontWeight: 700, color: sec.visible ? '#0f172a' : '#94a3b8', textDecoration: sec.visible ? 'none' : 'line-through' }}
              />
              <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#94a3b8', background: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>
                {sec.filledCount}/{sec.fieldCount} filled
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="ms-btn-icon" onClick={() => moveSection(sec.id, 'up')} disabled={i === 0} title="Move Up">
                  <i className="fas fa-chevron-up" />
                </button>
                <button className="ms-btn-icon" onClick={() => moveSection(sec.id, 'down')} disabled={i === sections.length - 1} title="Move Down">
                  <i className="fas fa-chevron-down" />
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </>
  );
}
