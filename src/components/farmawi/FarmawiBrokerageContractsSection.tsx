'use client';

import React, { useState } from 'react';
import {
  BROKERAGE_CONTRACTS,
  buildDownloadableContractHtml,
  type BrokerageContractTemplate,
} from '@/lib/farmawi-contracts';
import type { FarmawiLang } from '@/lib/farmawi-i18n';

interface UploadedMediaItem {
  url: string;
  mediaType: 'image' | 'video';
  label: string;
}

export default function FarmawiBrokerageContractsSection({ lang, businessId }: { lang: FarmawiLang; businessId?: string }) {
  const ar = lang === 'ar';
  const [selectedContractId, setSelectedContractId] = useState<string>(BROKERAGE_CONTRACTS[0].id);
  const [expandedId, setExpandedId] = useState<string | null>(BROKERAGE_CONTRACTS[0].id);
  const [percent, setPercent] = useState<number>(BROKERAGE_CONTRACTS[0].defaultPercent);
  const [dealValue, setDealValue] = useState<number>(2500000);
  const [ownerName, setOwnerName] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('');
  const [legalStatus, setLegalStatus] = useState('under_licensing');
  const [customTerms, setCustomTerms] = useState('');
  const [agreedChecked, setAgreedChecked] = useState(false);

  const [mediaList, setMediaList] = useState<UploadedMediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ ok: boolean; text: string; refCode?: string } | null>(null);

  const selectedTemplate =
    BROKERAGE_CONTRACTS.find((c) => c.id === selectedContractId) || BROKERAGE_CONTRACTS[0];

  function selectTemplate(tpl: BrokerageContractTemplate, scrollToForm = false) {
    setSelectedContractId(tpl.id);
    setPercent(tpl.defaultPercent);
    if (scrollToForm) {
      document.getElementById('belahdood-contract-entry')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function downloadContract(tpl: BrokerageContractTemplate, customRef?: string) {
    const html = buildDownloadableContractHtml({
      template: tpl,
      percent: tpl.id === selectedContractId ? percent : tpl.defaultPercent,
      ownerName,
      contact,
      location,
      area,
      dealValue,
      customTerms,
      refCode: customRef,
      ar,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tpl.code}-${customRef || 'draft'}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleMediaUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/farmawi/upload', { method: 'POST', body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          setMediaList((prev) => [
            ...prev,
            {
              url: data.url,
              mediaType: data.mediaType === 'video' ? 'video' : 'image',
              label: file.name,
            },
          ]);
        }
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleContractSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreedChecked) {
      setResultMsg({
        ok: false,
        text: ar ? 'يرجى تأكيد الموافقة على شروط العقد المختار أولاً.' : 'Please confirm agreement to the contract terms first.',
      });
      return;
    }
    setSubmitting(true);
    setResultMsg(null);
    try {
      const res = await fetch('/api/farmawi/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          requestType: 'intake',
          ownerName,
          contact,
          location,
          area,
          legalStatus,
          listingType: 'managed',
          contractTemplateId: `${selectedTemplate.code} (${selectedTemplate.titleAr})`,
          commissionRate: percent,
          dealValue,
          agreedTerms: customTerms,
          mediaUrls: mediaList.map((m) => ({ label: m.label, src: m.url, mediaType: m.mediaType })),
          notes: customTerms || selectedTemplate.titleAr,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setResultMsg({
          ok: true,
          refCode: data.refCode,
          text: ar
            ? `تم تسجيل الوحدة وإبرام الاتفاق بنجاح برقم مرجعي: ${data.refCode}`
            : `Unit registered & brokerage contract recorded: ${data.refCode}`,
        });
      } else {
        setResultMsg({ ok: false, text: data.error || 'Failed to submit contract' });
      }
    } catch {
      setResultMsg({ ok: false, text: ar ? 'حدث خطأ أثناء التسجيل.' : 'Network error.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="belahdood-brokerage-contracts" className="space-y-6">
      {/* Header + Contract Library */}
      <div className="bg-white rounded-3xl border border-[#E2D9C5] p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9C5] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E3F2F0] text-[#1E6B63] text-xs font-extrabold">
              {ar ? 'عقود الوساطة والاتفاقيات المعتمدة — بلا حدود' : 'Approved Brokerage & Supervision Contracts — Belahdood'}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-[#1C2820]">
              {ar
                ? 'نماذج عقود الوساطة بنسب وشروط متعددة — جاهزة للعرض والتحميل والتعاقد'
                : 'Multiple Brokerage Contracts with Flexible Percentages & Agreed Terms'}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BROKERAGE_CONTRACTS.map((tpl) => {
            const isSelected = tpl.id === selectedContractId;
            const isExpanded = expandedId === tpl.id;
            const terms = ar ? tpl.termsAr : tpl.termsEn;
            return (
              <div
                key={tpl.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                  isSelected
                    ? 'bg-[#FDFBF5] border-[#C0903C] ring-2 ring-[#C0903C]/25'
                    : 'bg-[#F6F2E9]/70 border-[#E2D9C5]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#1C2820] text-[#E6C57B]">
                      {tpl.code} · {tpl.defaultPercent}%
                    </span>
                    <span className="text-[11px] font-bold text-[#1E6B63]">
                      {ar ? tpl.exclusivityAr : tpl.exclusivityEn}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-[#1C2820]">
                    {ar ? tpl.titleAr : tpl.titleEn}
                  </h3>
                  <p className="text-xs text-[#1C2820]/80 leading-relaxed">
                    {ar ? tpl.summaryAr : tpl.summaryEn}
                  </p>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : tpl.id)}
                    className="text-[11px] font-extrabold text-[#1E6B63] underline"
                  >
                    {isExpanded
                      ? ar ? 'إخفاء الشروط والبنود' : 'Hide Terms'
                      : ar ? 'عرض الشروط والبنود في محلها' : 'View Full Terms In-Place'}
                  </button>

                  {isExpanded && (
                    <ol className="list-decimal list-inside space-y-1 text-[11px] text-[#1C2820]/85 bg-white rounded-xl p-3 border border-[#E2D9C5]">
                      {terms.map((clause, i) => (
                        <li key={i}>{clause}</li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2D9C5]/80">
                  <button
                    type="button"
                    onClick={() => selectTemplate(tpl, true)}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-extrabold transition ${
                      isSelected
                        ? 'bg-[#1E6B63] text-white'
                        : 'bg-[#1C2820] text-[#E6C57B] hover:opacity-95'
                    }`}
                  >
                    {isSelected
                      ? ar ? '✓ العقد المختار حالياً' : '✓ Selected Contract'
                      : ar ? 'اختيار العقد وإدخال الوحدة' : 'Select & Register Unit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadContract(tpl)}
                    className="px-3 py-2 rounded-xl bg-white border border-[#C0903C] text-[#1C2820] text-xs font-extrabold hover:bg-[#F6F2E9]"
                  >
                    ⬇ {ar ? 'تحميل العقد' : 'Download'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contract Entry, Unit Registration & Media Upload Screen */}
      <div
        id="belahdood-contract-entry"
        className="bg-white rounded-3xl border-2 border-[#C0903C]/50 p-6 sm:p-8 shadow-md space-y-5"
      >
        <div className="border-b border-[#E2D9C5] pb-4 space-y-1">
          <div className="text-xs font-extrabold text-[#1E6B63]">
            {ar ? 'شاشة إدخال العقد والتسجيل ورفع صور وفيديوهات الوحدة' : 'Contract Entry, Unit Media Upload & Agreement Execution'}
          </div>
          <h3 className="text-xl font-black text-[#1C2820]">
            {ar ? selectedTemplate.titleAr : selectedTemplate.titleEn}
          </h3>
        </div>

        <form onSubmit={handleContractSubmit} className="space-y-4 text-xs">
          {/* Contract Selection + Rate + Deal Value */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F6F2E9] p-4 rounded-2xl border border-[#E2D9C5]">
            <label className="space-y-1">
              <span className="font-bold text-[#1C2820]">{ar ? 'اختر نوع عقد الوساطة' : 'Select Contract Type'}</span>
              <select
                value={selectedContractId}
                onChange={(e) => {
                  const found = BROKERAGE_CONTRACTS.find((c) => c.id === e.target.value);
                  if (found) selectTemplate(found, false);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-bold"
              >
                {BROKERAGE_CONTRACTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {ar ? c.titleAr : c.titleEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="font-bold text-[#1C2820]">{ar ? 'نسبة الوساطة المتفق عليها (%)' : 'Agreed Commission (%)'}</span>
              <input
                type="number"
                step="0.25"
                min="0"
                max="50"
                value={percent}
                onChange={(e) => setPercent(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-mono font-bold"
              />
            </label>

            <label className="space-y-1">
              <span className="font-bold text-[#1C2820]">{ar ? 'القيمة التقديرية للوحدة (ج.م)' : 'Target Unit Value (EGP)'}</span>
              <input
                type="number"
                min="0"
                value={dealValue}
                onChange={(e) => setDealValue(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-mono font-bold"
              />
            </label>

            <div className="sm:col-span-3 font-bold text-[#1E6B63]">
              {ar ? 'قيمة العمولة التقديرية عند إتمام الصفقة:' : 'Estimated Brokerage Fee on Closing:'}{' '}
              <span className="font-mono text-[#1C2820]">{((dealValue * percent) / 100).toLocaleString()} EGP</span>
            </div>
          </div>

          {/* Owner & Unit Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder={ar ? 'اسم المالك / المفوض *' : 'Owner / Representative Name *'}
              className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
            />
            <input
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={ar ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
              className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
            />
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={ar ? 'الموقع في سيوة *' : 'Location in Siwa *'}
              className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
            />
            <input
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder={ar ? 'المساحة (فدان / م²) *' : 'Area (Feddan / m²) *'}
              className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
            />
            <select
              value={legalStatus}
              onChange={(e) => setLegalStatus(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
            >
              <option value="green_contract">{ar ? 'عقد أخضر / مسجل' : 'Registered / Green Contract'}</option>
              <option value="under_licensing">{ar ? 'ملف تقنين جاري' : 'Under Legalization'}</option>
              <option value="customary">{ar ? 'حيازة / وضع يد مستقر' : 'Stable Possession'}</option>
            </select>
          </div>

          <textarea
            rows={3}
            value={customTerms}
            onChange={(e) => setCustomTerms(e.target.value)}
            placeholder={ar ? 'اكتب الشروط الإضافية المتفق عليها أو وصف الوحدة ومميزاتها...' : 'Enter additional agreed terms or unit details...'}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
          />

          {/* Unit Photos & Videos Uploader */}
          <div className="rounded-2xl border border-dashed border-[#C0903C] bg-[#FDFBF5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-extrabold text-[#1C2820]">
                  {ar ? '📸 رفع صور وفيديوهات الوحدة المعروضة' : '📸 Upload Unit Photos & Videos'}
                </div>
                <div className="text-[11px] text-[#1C2820]/70">
                  {ar ? 'يمكنك رفع عدة صور (JPG/PNG) وفيديوهات (MP4/MOV) من الجوال أو الكمبيوتر.' : 'Upload multiple images and videos from mobile or desktop.'}
                </div>
              </div>
              <label className="px-4 py-2 rounded-xl bg-[#1C2820] text-[#E6C57B] font-extrabold cursor-pointer">
                {uploading ? (ar ? 'جاري الرفع...' : 'Uploading...') : (ar ? '+ اختيار صور / فيديو' : '+ Upload Photos / Videos')}
                <input
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={handleMediaUpload}
                  className="hidden"
                />
              </label>
            </div>

            {mediaList.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {mediaList.map((m, idx) => (
                  <div key={`${m.url}-${idx}`} className="relative rounded-xl overflow-hidden border border-[#E2D9C5] bg-black/5">
                    {m.mediaType === 'video' ? (
                      <video src={m.url} controls className="w-full h-28 object-cover" />
                    ) : (
                      <img src={m.url} alt={m.label} className="w-full h-28 object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => setMediaList((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-600 text-white font-bold text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Agreement Confirmation + Submit & Download */}
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] cursor-pointer">
            <input
              type="checkbox"
              checked={agreedChecked}
              onChange={(e) => setAgreedChecked(e.target.checked)}
              className="mt-0.5"
            />
            <span className="font-bold text-[#1C2820]">
              {ar
                ? `أقرّ باختياري لـ «${selectedTemplate.titleAr}» بنسبة (${percent}%) والموافقة على بنوده والشروط المتفق عليها لعرض الوحدة وإبرام الاتفاق.`
                : `I confirm selecting "${selectedTemplate.titleEn}" at ${percent}% and agree to its terms to list this unit and execute the agreement.`}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-[#1E6B63] text-white font-black text-sm hover:opacity-95 transition"
            >
              {submitting
                ? (ar ? 'جاري التسجيل...' : 'Submitting...')
                : (ar ? 'إبرام الاتفاق وتسجيل الوحدة والوساطة' : 'Execute Agreement & Submit Unit')}
            </button>
            <button
              type="button"
              onClick={() => downloadContract(selectedTemplate, resultMsg?.refCode)}
              className="px-5 py-3 rounded-xl bg-[#C0903C] text-[#1C2820] font-extrabold text-sm hover:opacity-95 transition"
            >
              ⬇ {ar ? 'تحميل نسخة العقد المعبأة' : 'Download Filled Contract'}
            </button>
          </div>

          {resultMsg && (
            <div className={`p-3 rounded-xl font-extrabold ${resultMsg.ok ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {resultMsg.text}
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
