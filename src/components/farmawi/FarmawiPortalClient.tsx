'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  FarmawiAdRecoveryItem,
  FarmawiOtkToken,
  FarmawiRequestItem,
  FarmawiSlideItem,
  FarmawiUnit,
  FarmawiVerificationChecks,
} from '@/lib/farmawi';
import AdvancedHeroCarousel from '@/components/AdvancedHeroCarousel';
import FarmawiInvestmentSimulator from '@/components/farmawi/FarmawiInvestmentSimulator';
import { FARMAWI_MENU_CATEGORIES } from '@/lib/farmawi-sectors';

interface BlogPostItem {
  id: string;
  title: string;
  slug?: string;
  excerpt?: string;
  created_at?: string;
}

interface ContractRoomItem {
  id: string;
  accessCode: string;
  unitSlug: string | null;
  dealValue: number;
  commissionRate: number;
  status: string;
  notes: string | null;
}

interface FarmawiPortalClientProps {
  businessId: string;
  businessSlug: string;
  businessName: string;
  initialUnits: FarmawiUnit[];
  initialSlides?: FarmawiSlideItem[];
  initialUnitSlug?: string | null;
  blogs?: BlogPostItem[];
}

const LAND_FORM_OPTIONS = [
  { value: 'farm', label: 'مزرعة قائمة' },
  { value: 'space', label: 'أرض فضاء' },
  { value: 'sandy', label: 'رملية' },
  { value: 'sabkha', label: 'سبخة' },
  { value: 'mixed', label: 'مختلطة' },
];

const LEGAL_OPTIONS = [
  { value: 'licensed', label: 'مقننة' },
  { value: 'under_licensing', label: 'تحت التقنين' },
  { value: 'blue_contract', label: 'عقد أزرق' },
  { value: 'freehold', label: 'تمليك' },
];

const CHECK_LABELS: Array<{ key: keyof FarmawiVerificationChecks; label: string }> = [
  { key: 'identity', label: 'الهوية والصفة القانونية' },
  { key: 'legal', label: 'الموقف القانوني والمستندات' },
  { key: 'boundaries', label: 'الحدود والمساحة الفعلية' },
  { key: 'waterSoil', label: 'المياه والتربة والصرف' },
  { key: 'access', label: 'الوصول والطرق والخدمات' },
  { key: 'media', label: 'تطابق الصور والفيديو' },
];

function createBlankUnit(businessId: string): FarmawiUnit {
  const suffix = Date.now().toString().slice(-5);
  return {
    id: '',
    businessId,
    slug: `siwa-unit-${suffix}`,
    title: '',
    location: 'واحة سيوة',
    landForm: 'farm',
    landFormLabel: 'مزرعة قائمة',
    legalStatus: 'licensed',
    legalStatusLabel: 'مقننة',
    statusLabel: 'للبيع أو المشاركة',
    listingType: 'managed',
    isRecommended: false,
    soilType: 'رملية طميية + بئر ارتوازي',
    coordinates: '',
    contactPhone: '',
    showCoordinates: false,
    showContactButton: false,
    current: { title: 'الوضع الحالي (كما هي)', desc: '' },
    vision: { title: 'رؤية بلا حدود (خارج الصندوق)', desc: '' },
    media: [
      {
        label: 'لقطة رئيسية',
        src: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop',
      },
    ],
    verification: {
      verificationStatus: 'unverified',
      verifiedAt: null,
      verificationNotes: '',
      overrideRecommendation: false,
      checks: {
        identity: false,
        legal: false,
        boundaries: false,
        waterSoil: false,
        access: false,
        media: false,
      },
    },
    active: true,
  };
}

export default function FarmawiPortalClient({
  businessId,
  businessSlug,
  businessName,
  initialUnits,
  initialSlides = [],
  initialUnitSlug = null,
  blogs = [],
}: FarmawiPortalClientProps) {
  const [units, setUnits] = useState<FarmawiUnit[]>(initialUnits);
  const [slides, setSlides] = useState<FarmawiSlideItem[]>(initialSlides);
  const [advisoryPrefill, setAdvisoryPrefill] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | null>(initialUnitSlug);
  const [activeSectorId, setActiveSectorId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Filters
  const [filterSearch, setFilterSearch] = useState('');
  const [filterLandForm, setFilterLandForm] = useState('');
  const [filterLegal, setFilterLegal] = useState('');
  const [filterListingType, setFilterListingType] = useState('');
  const [filterRecommendedOnly, setFilterRecommendedOnly] = useState(false);

  // Unit mini-site state
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [comparisonMode, setComparisonMode] = useState<'current' | 'vision'>('current');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [unlockedCoords, setUnlockedCoords] = useState<Record<string, string>>({});
  const [otkInput, setOtkInput] = useState('');
  const [otkError, setOtkError] = useState('');
  const [postTpl, setPostTpl] = useState<'whatsapp' | 'facebook' | 'social'>('whatsapp');
  const [includeSiwifyCredit, setIncludeSiwifyCredit] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Modals
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [intakeMsg, setIntakeMsg] = useState('');
  const [advisoryOpen, setAdvisoryOpen] = useState(false);
  const [advisoryMsg, setAdvisoryMsg] = useState('');
  const [contractOpen, setContractOpen] = useState(false);
  const [contractCode, setContractCode] = useState('');
  const [contractGateErr, setContractGateErr] = useState('');
  const [contractUnlocked, setContractUnlocked] = useState(false);
  const [dealValue, setDealValue] = useState(2500000);
  const [commissionRate, setCommissionRate] = useState(3);

  // Admin CPanel state
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminGateErr, setAdminGateErr] = useState('');
  const [adminTab, setAdminTab] = useState<'units' | 'slides' | 'intake' | 'otk' | 'contracts' | 'recovery'>('units');
  const [newSlideType, setNewSlideType] = useState<'youtube' | 'image'>('youtube');
  const [newSlideUrl, setNewSlideUrl] = useState('');
  const [newSlideTitle, setNewSlideTitle] = useState('');
  const [newSlideSubtitle, setNewSlideSubtitle] = useState('');
  const [newSlideCaption, setNewSlideCaption] = useState('');
  const [newSlideCta, setNewSlideCta] = useState('شغّل محاكي الاستثمار');
  const [newSlideLink, setNewSlideLink] = useState('#simulator');
  const [selectedAdminSlug, setSelectedAdminSlug] = useState<string>(initialUnits[0]?.slug || '');
  const [adminRequests, setAdminRequests] = useState<FarmawiRequestItem[]>([]);
  const [adminOtks, setAdminOtks] = useState<FarmawiOtkToken[]>([]);
  const [adminContracts, setAdminContracts] = useState<ContractRoomItem[]>([]);
  const [adminRecovery, setAdminRecovery] = useState<FarmawiAdRecoveryItem[]>([]);
  const [otkNewUnitSlug, setOtkNewUnitSlug] = useState(initialUnits[0]?.slug || '');
  const [otkNewHolder, setOtkNewHolder] = useState('');
  const [newContractCode, setNewContractCode] = useState('');
  const [newContractUnit, setNewContractUnit] = useState(initialUnits[0]?.slug || '');
  const [newContractDeal, setNewContractDeal] = useState('2500000');
  const [newContractRate, setNewContractRate] = useState('3');
  const [recUnitSlug, setRecUnitSlug] = useState(initialUnits[0]?.slug || '');
  const [recAmount, setRecAmount] = useState('');
  const [newMediaLabel, setNewMediaLabel] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [editUnit, setEditUnit] = useState<FarmawiUnit | null>(initialUnits[0] || null);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  useEffect(() => {
    function syncFromHash() {
      const hash = window.location.hash || '';
      const m = hash.match(/^#unit\/(.+)$/);
      if (m) {
        const slug = decodeURIComponent(m[1]);
        if (units.some((u) => u.slug === slug)) {
          setActiveSlug(slug);
          setCarouselIdx(0);
        }
      }
    }
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [units]);

  const activeUnit = useMemo(() => units.find((u) => u.slug === activeSlug) || null, [units, activeSlug]);

  const stats = useMemo(() => {
    const recommended = units.filter((u) => u.isRecommended).length;
    const managed = units.filter((u) => u.listingType === 'managed').length;
    const subscription = units.filter((u) => u.listingType === 'subscription').length;
    return { total: units.length, recommended, managed, subscription };
  }, [units]);

  const filteredUnits = useMemo(() => {
    const q = filterSearch.trim().toLowerCase();
    return units.filter((u) => {
      if (q && !(u.title.toLowerCase().includes(q) || u.location.toLowerCase().includes(q))) return false;
      if (filterLandForm && u.landForm !== filterLandForm) return false;
      if (filterLegal && u.legalStatus !== filterLegal) return false;
      if (filterListingType && u.listingType !== filterListingType) return false;
      if (filterRecommendedOnly && !u.isRecommended) return false;
      return true;
    });
  }, [units, filterSearch, filterLandForm, filterLegal, filterListingType, filterRecommendedOnly]);

  const activeSector = useMemo(
    () => FARMAWI_MENU_CATEGORIES.find((s) => s.id === activeSectorId) || null,
    [activeSectorId]
  );

  const filteredCategories = useMemo(() => {
    const q = drawerSearch.trim().toLowerCase();
    if (!q) return FARMAWI_MENU_CATEGORIES;
    return FARMAWI_MENU_CATEGORIES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.services.some((s) => s.name.toLowerCase().includes(q) || s.detail.toLowerCase().includes(q))
    );
  }, [drawerSearch]);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined' || !activeUnit) return '';
    const host = window.location.hostname.toLowerCase();
    const isPlatformHost =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === 'siwify.com' ||
      host.endsWith('.siwify.com') ||
      host.endsWith('.vercel.app');
    const basePath = isPlatformHost ? `/${businessSlug}` : '';
    return `${window.location.origin}${basePath}#unit/${encodeURIComponent(activeUnit.slug)}`;
  }, [activeUnit, businessSlug]);

  const generatedPost = useMemo(() => {
    if (!activeUnit) return '';
    const credit = includeSiwifyCredit ? '\nشريك تقني ونجاح للدعاية والإعلان: siwify.com' : '';
    const rec = activeUnit.isRecommended ? '★ مُرشّح من بلا حدود\n' : '';
    const privacy =
      activeUnit.listingType === 'managed'
        ? 'الإحداثيات محمية ببوابة OTK.'
        : activeUnit.showCoordinates && activeUnit.coordinates
          ? `الإحداثيات: ${activeUnit.coordinates}`
          : 'عرض مباشر باشتراك.';
    return `${rec}${activeUnit.title} — ${activeUnit.location}\n${privacy}\nعبر بلا حدود للاستثمار${credit}\n${shareUrl}${postTpl === 'social' ? ' #سيوة #siwify' : ''}`;
  }, [activeUnit, includeSiwifyCredit, shareUrl, postTpl]);

  useEffect(() => {
    if (!activeUnit || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#1C2820';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#C0903C';
    ctx.font = 'bold 26px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('بلا حدود للاستثمار — فرماوي بلا حدود', 910, 74);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px Cairo, sans-serif';
    ctx.fillText(activeUnit.title.slice(0, 46), 910, 230);
    ctx.fillStyle = '#F6F2E9';
    ctx.font = '24px sans-serif';
    ctx.fillText(`${activeUnit.location} • ${activeUnit.legalStatusLabel}`, 910, 295);
    ctx.fillStyle = '#C0903C';
    ctx.font = '20px monospace';
    ctx.fillText(`#unit/${activeUnit.slug}`, 910, 480);
    if (includeSiwifyCredit) {
      ctx.fillStyle = '#E3F2F0';
      ctx.font = 'bold 18px Cairo, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('شريك الدعاية والإعلان: siwify.com', 50, 480);
    }
  }, [activeUnit, includeSiwifyCredit]);

  async function loadAdminData(pinValue: string) {
    const headers: Record<string, string> = { 'x-farmawi-pin': pinValue };
    const [uRes, rRes, oRes, cRes, recRes] = await Promise.all([
      fetch(`/api/farmawi/units?businessId=${encodeURIComponent(businessId)}`, { headers }),
      fetch(`/api/farmawi/requests?businessId=${encodeURIComponent(businessId)}`, { headers }),
      fetch(`/api/farmawi/otk?businessId=${encodeURIComponent(businessId)}`, { headers }),
      fetch(`/api/farmawi/contracts?businessId=${encodeURIComponent(businessId)}`, { headers }),
      fetch(`/api/farmawi/recovery?businessId=${encodeURIComponent(businessId)}`, { headers }),
    ]);
    if (!uRes.ok || !rRes.ok) {
      throw new Error('رمز الدخول غير صحيح');
    }
    const [uJson, rJson, oJson, cJson, recJson] = await Promise.all([
      uRes.json(),
      rRes.json(),
      oRes.json(),
      cRes.json(),
      recRes.json(),
    ]);
    if (Array.isArray(uJson.units)) {
      setUnits(uJson.units);
      const current = uJson.units.find((x: FarmawiUnit) => x.slug === selectedAdminSlug) || uJson.units[0];
      if (current) {
        setSelectedAdminSlug(current.slug);
        setEditUnit(current);
      }
    }
    setAdminRequests(rJson.requests || []);
    setAdminOtks(oJson.tokens || []);
    setAdminContracts(cJson.rooms || []);
    setAdminRecovery(recJson.logs || []);
  }

  async function handleOtkVerify() {
    if (!activeUnit) return;
    setOtkError('');
    const res = await fetch('/api/farmawi/otk/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessId, unitSlug: activeUnit.slug, code: otkInput.trim().toUpperCase() }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setOtkError(data.error || 'الرمز غير صالح أو مستخدم مسبقاً لهذه الوحدة.');
      return;
    }
    setUnlockedCoords((prev) => ({ ...prev, [activeUnit.slug]: data.coordinates }));
    notify('تم تفعيل الرمز المتغير وفتح البيانات');
  }

  async function handleIntakeSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch('/api/farmawi/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId,
        requestType: 'intake',
        ownerName: fd.get('ownerName'),
        phone: fd.get('phone'),
        location: fd.get('location'),
        area: fd.get('area'),
        listingType: fd.get('listingType'),
        legalStatus: fd.get('legalStatus'),
        notes: fd.get('notes'),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setIntakeMsg(`تم تسجيل الطلب برقم ${data.refCode} بحالة pending_review.`);
      e.currentTarget.reset();
    } else {
      setIntakeMsg(data.error || 'تعذر تسجيل الطلب');
    }
  }

  async function handleAdvisorySubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const res = await fetch('/api/farmawi/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId,
        requestType: 'advisory',
        clientName: fd.get('clientName'),
        contact: fd.get('contact'),
        unitSlug: fd.get('unitSlug'),
        vision: fd.get('vision'),
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setAdvisoryMsg(`تم تسجيل طلبك الاستشاري برقم ${data.refCode}`);
      e.currentTarget.reset();
    } else {
      setAdvisoryMsg(data.error || 'تعذر تسجيل الطلب');
    }
  }

  async function handleContractUnlock() {
    setContractGateErr('');
    const res = await fetch('/api/farmawi/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessId, action: 'unlock', accessCode: contractCode }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setContractGateErr(data.error || 'تعذر فتح غرفة العقد');
      return;
    }
    setContractUnlocked(true);
    setDealValue(Number(data.room?.dealValue ?? 2500000));
    setCommissionRate(Number(data.room?.commissionRate ?? 3));
  }

  async function handleContractSave() {
    const res = await fetch('/api/farmawi/contracts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessId, action: 'save', accessCode: contractCode, dealValue, commissionRate }),
    });
    if (res.ok) notify('تم حفظ بيانات غرفة العقد في قاعدة البيانات');
  }

  async function handleAdminSaveUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!editUnit) return;
    const res = await fetch('/api/farmawi/units', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
      body: JSON.stringify({ ...editUnit, businessId }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'تعذر الحفظ');
      return;
    }
    setUnits(data.units || []);
    const saved = (data.units || []).find((x: FarmawiUnit) => x.slug === editUnit.slug);
    if (saved) {
      setSelectedAdminSlug(saved.slug);
      setEditUnit(saved);
    }
    notify('تم حفظ بيانات الوحدة والتحقق في قاعدة البيانات');
  }

  async function handleAdminArchiveUnit() {
    if (!editUnit || !editUnit.id) return;
    const res = await fetch(
      `/api/farmawi/units?businessId=${encodeURIComponent(businessId)}&id=${encodeURIComponent(editUnit.id)}`,
      { method: 'DELETE', headers: { 'x-farmawi-pin': adminPin } }
    );
    const data = await res.json();
    if (res.ok) {
      const next = data.units || [];
      setUnits(next);
      setEditUnit(next[0] || createBlankUnit(businessId));
      setSelectedAdminSlug(next[0]?.slug || '');
      notify('تمت أرشفة الوحدة');
    }
  }

  function exportBackupJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      businessId,
      units,
      requests: adminRequests,
      otkTokens: adminOtks,
      contractRooms: adminContracts,
      adRecovery: adminRecovery,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `farmawi-cpanel-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  }

  async function saveSlidesToServer(nextSlides: FarmawiSlideItem[]) {
    const res = await fetch('/api/farmawi/slides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
      body: JSON.stringify({ businessId, slides: nextSlides }),
    });
    if (res.ok) {
      setSlides(nextSlides);
      notify('تم حفظ شرائح الكاروسيل ويوتيوب');
    } else {
      notify('تعذر حفظ الشرائح');
    }
  }

  function handleSlideCtaNavigate(sectionId: string) {
    if (sectionId === 'advisory') {
      setAdvisoryOpen(true);
      return;
    }
    if (sectionId === 'intake') {
      setIntakeOpen(true);
      return;
    }
    if (sectionId === 'contract') {
      setContractOpen(true);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  }

  const editChecksCount = editUnit
    ? Object.values(editUnit.verification.checks).filter(Boolean).length
    : 0;
  const editEligibleForRec = Boolean(
    editUnit &&
      ((editUnit.verification.verificationStatus === 'verified' && editChecksCount === 6) ||
        editUnit.verification.overrideRecommendation)
  );
  const totalRecoveryEgp = adminRecovery.reduce((acc, r) => acc + Number(r.amount || 0), 0);

  return (
    <div dir="rtl" data-hide-journey-floater="1" className="min-h-screen flex flex-col bg-[#F6F2E9] text-[#1C2820]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#1C2820]/95 backdrop-blur text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#C0903C] transition"
              aria-label="فتح المنيو الجانبي"
            >
              ☰
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSlug(null);
                setActiveSectorId(null);
                window.location.hash = 'catalog';
              }}
              className="text-right min-w-0"
            >
              <div className="font-extrabold text-sm sm:text-base truncate">{businessName}</div>
              <div className="text-[11px] text-[#F6F2E9]/75 truncate">واحة سيوة • شريك تقني ودعائي: siwify.com</div>
            </button>
          </div>
          <nav className="hidden lg:flex items-center gap-2 text-xs font-bold">
            <button type="button" onClick={() => setIntakeOpen(true)} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition">طلب إدخال وحدة</button>
            <button type="button" onClick={() => setAdvisoryOpen(true)} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition">خدمة استشارية</button>
            <button type="button" onClick={() => setContractOpen(true)} className="px-3.5 py-2 rounded-xl bg-[#1E6B63] hover:opacity-95 text-white transition">غرفة العقد الخاصة</button>
            <button type="button" onClick={() => setAdminOpen(true)} className="px-3.5 py-2 rounded-xl bg-[#C0903C] hover:opacity-95 text-[#1C2820] font-extrabold transition">لوحة الإدارة (CPanel)</button>
          </nav>
          <div className="flex lg:hidden items-center gap-1.5">
            <button type="button" onClick={() => setAdminOpen(true)} className="px-3 py-2 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-extrabold">CPanel</button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 left-5 z-[70] bg-[#1C2820] text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-[#C0903C]/50">
          {toast}
        </div>
      )}

      {/* Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm">
          <aside className="fixed top-0 right-0 h-full w-full max-w-sm bg-white text-[#1C2820] shadow-2xl flex flex-col">
            <div className="p-5 bg-[#1C2820] text-white flex items-center justify-between">
              <div>
                <div className="font-extrabold text-base">جميع القطاعات والخدمات ({FARMAWI_MENU_CATEGORIES.length})</div>
                <div className="text-[11px] text-[#F6F2E9]/75">التخصص الأساسي: الزراعة والموارد الطبيعية</div>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 rounded-xl bg-white/10">✕</button>
            </div>
            <div className="p-4 border-b border-[#E2D9C5] space-y-3">
              <input
                type="search"
                value={drawerSearch}
                onChange={(e) => setDrawerSearch(e.target.value)}
                placeholder="ابحث في القطاعات أو الخدمات..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  setActiveSectorId(null);
                  setActiveSlug(null);
                  setDrawerOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#1C2820] text-white text-xs font-bold"
              >
                ← العودة إلى الوحدات الزراعية
              </button>
            </div>
            <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
              {filteredCategories.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveSlug(null);
                    setActiveSectorId(s.id);
                    setDrawerOpen(false);
                    setTimeout(() => {
                      document.getElementById('sector-services-panel')?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }}
                  className={`w-full text-right p-3.5 rounded-2xl border space-y-1 transition ${
                    activeSectorId === s.id
                      ? 'bg-[#1C2820] text-white border-[#1C2820]'
                      : 'bg-[#F6F2E9] hover:bg-[#E2D9C5]/60 border-[#E2D9C5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">{s.title}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeSectorId === s.id ? 'bg-[#C0903C] text-[#1C2820]' : 'bg-white border border-[#E2D9C5] text-[#1E6B63]'}`}>
                      {s.services.length} خدمات
                    </span>
                  </div>
                  <div className={`text-[11px] ${activeSectorId === s.id ? 'text-white/80' : 'text-[#1C2820]/75'}`}>{s.subtitle}</div>
                </button>
              ))}
            </div>
            <div className="p-4 border-t border-[#E2D9C5] bg-[#F6F2E9] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold">siwify.com</span>
                <span className="px-2 py-0.5 rounded-full bg-[#E3F2F0] text-[#1E6B63] text-[10px] font-bold">شريك تقني ودعائي</span>
              </div>
              <p className="text-[#1C2820]/80 leading-relaxed">دعم الحملات الإعلانية، توزيع محتوى الوحدات، والربط التقني لمنصة بلا حدود للاستثمار.</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 space-y-8">
        {!activeUnit ? (
          <section className="space-y-7">
            {/* SiWiFy AdvancedHeroCarousel (YouTube + Agricultural Services) */}
            {slides.length > 0 && (
              <div className="rounded-3xl overflow-hidden shadow-lg border border-[#E2D9C5] bg-[#1C2820]">
                <AdvancedHeroCarousel
                  slides={slides}
                  carouselName="بلا حدود للاستثمار — الخدمات الزراعية"
                  autoPlayInterval={7000}
                  showIndicators
                  showArrows
                  showProgress
                  height="clamp(360px, 48vw, 520px)"
                  blocksRtl
                  blocksAr
                  blocksAccent="#C0903C"
                  onSectionNavigate={handleSlideCtaNavigate}
                  visualSettings={{
                    titleColor: '#FFFFFF',
                    contentAlign: 'right',
                    watermarkText: 'بلا حدود • siwify.com',
                  }}
                />
              </div>
            )}

            {/* Enhanced Hero + KPI Strip */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C2820] via-[#233328] to-[#17211A] text-white p-6 sm:p-9 shadow-lg border border-white/10">
              <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#C0903C]/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#1E6B63]/20 blur-3xl" />
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/10 text-[#C0903C] text-xs font-bold">
                    <span>واحة سيوة • أصول زراعية موثقة</span>
                    <span className="text-white/40">|</span>
                    <span className="text-[#F6F2E9]">شراكة تقنية: siwify.com</span>
                  </div>
                  <h1 className="font-extrabold text-2xl sm:text-4xl leading-tight">
                    منصة بلا حدود للاستثمار — بوابة الأراضي والمزارع في سيوة
                  </h1>
                  <p className="text-sm sm:text-base text-[#F6F2E9]/85 leading-relaxed max-w-2xl">
                    فصل واضح بين وحدات الوساطة المحمية ببوابة دخول متغيرة (OTK) ووحدات العرض المباشر باشتراك مفتوح البيانات، مع مواقع مصغرة مستقلة لكل وحدة وغرفة عقد خاصة محجوبة عن العامة.
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button type="button" onClick={() => setIntakeOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-extrabold shadow-sm hover:opacity-95 transition">+ طلب إدخال وحدة</button>
                    <button type="button" onClick={() => setAdvisoryOpen(true)} className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition">إرسال رؤية استشارية</button>
                    <button type="button" onClick={() => setContractOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#1E6B63] hover:opacity-95 text-white text-xs font-bold transition">غرفة العقد الخاصة</button>
                    <button type="button" onClick={() => setDrawerOpen(true)} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F6F2E9] text-xs font-bold border border-white/15 transition">القطاعات والخدمات ({FARMAWI_MENU_CATEGORIES.length})</button>
                  </div>
                </div>
                <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">إجمالي الأصول</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{stats.total}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">مُرشّح وموثق</div>
                    <div className="text-2xl font-extrabold text-[#C0903C] mt-1">{stats.recommended}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">وساطة OTK</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{stats.managed}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">عرض مباشر</div>
                    <div className="text-2xl font-extrabold text-[#6ee7b7] mt-1">{stats.subscription}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div id="catalog" className="bg-white rounded-3xl border border-[#E2D9C5] p-4 sm:p-5 shadow-sm space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
                <input
                  type="search"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  placeholder="بحث بالاسم أو المنطقة..."
                  className="lg:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                />
                <select value={filterLandForm} onChange={(e) => setFilterLandForm(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="">كل طبائع الأرض</option>
                  {LAND_FORM_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <select value={filterLegal} onChange={(e) => setFilterLegal(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="">كل المواقف القانونية</option>
                  {LEGAL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <select value={filterListingType} onChange={(e) => setFilterListingType(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="">كل أنماط العرض</option>
                  <option value="managed">وساطة محمية (OTK)</option>
                  <option value="subscription">عرض مباشر باشتراك</option>
                </select>
                <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-bold cursor-pointer">
                  <input type="checkbox" checked={filterRecommendedOnly} onChange={(e) => setFilterRecommendedOnly(e.target.checked)} />
                  <span>مُرشّح فقط</span>
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C2820]/75">
                <div className="font-bold">عرض {filteredUnits.length} من أصل {units.length} وحدة زراعية</div>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSearch('');
                    setFilterLandForm('');
                    setFilterLegal('');
                    setFilterListingType('');
                    setFilterRecommendedOnly(false);
                  }}
                  className="text-[#1E6B63] font-bold underline"
                >
                  إعادة تعيين الفلاتر
                </button>
              </div>
            </div>

            {/* Enhanced Units Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredUnits.map((u) => (
                <article key={u.id || u.slug} className="group bg-white rounded-3xl border border-[#E2D9C5] overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col">
                  <div className="relative aspect-[16/9] bg-[#1C2820] overflow-hidden">
                    <img src={u.media[0]?.src} alt={u.title} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                    <div className="absolute top-3 right-3 flex flex-wrap gap-1.5">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${u.listingType === 'subscription' ? 'bg-[#1E6B63] text-white' : 'bg-[#1C2820]/90 text-white'}`}>
                        {u.listingType === 'subscription' ? 'عرض مباشر باشتراك' : 'وساطة محمية (OTK)'}
                      </span>
                      {u.isRecommended && (
                        <span className="px-3 py-1 rounded-full bg-[#C0903C] text-[#1C2820] text-[11px] font-extrabold shadow-sm">★ مُرشّح من بلا حدود</span>
                      )}
                    </div>
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[11px] font-bold">
                      {u.statusLabel}
                    </div>
                  </div>
                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <h2 className="font-extrabold text-lg leading-snug">{u.title}</h2>
                      <div className="text-xs text-[#1C2820]/70 font-medium">{u.location}</div>
                      <p className="text-xs text-[#1C2820]/85 leading-relaxed">{u.current.desc}</p>
                      <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                        <div className="px-2.5 py-1.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]/80">
                          <span className="text-[#1C2820]/60">الطبيعة: </span>
                          <span className="font-bold">{u.landFormLabel}</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]/80">
                          <span className="text-[#1C2820]/60">القانوني: </span>
                          <span className="font-bold">{u.legalStatusLabel}</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-[#E2D9C5] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSlug(u.slug);
                          setCarouselIdx(0);
                          window.location.hash = `unit/${encodeURIComponent(u.slug)}`;
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1C2820] hover:bg-[#314437] text-white text-xs font-bold transition"
                      >
                        فتح الموقع المصغر
                      </button>
                      <span className="font-mono text-[11px] text-[#1C2820]/60 truncate">#unit/{u.slug}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Investment Simulator & Asset Comparison */}
            <FarmawiInvestmentSimulator
              onRequestAdvisory={(vision) => {
                setAdvisoryPrefill(vision);
                setAdvisoryOpen(true);
              }}
            />

            {activeSector && (
              <div id="sector-services-panel" className="bg-white rounded-3xl border border-[#E2D9C5] p-6 sm:p-7 space-y-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9C5] pb-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1E6B63]">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E3F2F0]">{activeSector.badge}</span>
                      <span>{activeSector.subtitle}</span>
                    </div>
                    <h2 className="font-extrabold text-xl sm:text-2xl">{activeSector.title}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeSector.siwifyPath && (
                      <a
                        href={activeSector.siwifyPath}
                        className="px-4 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs font-bold text-[#1E6B63] hover:bg-[#E2D9C5]/50 transition"
                      >
                        تصفح في بوابة SiWiFy ↗
                      </a>
                    )}
                    <button type="button" onClick={() => setActiveSectorId(null)} className="px-4 py-2 rounded-xl bg-[#1C2820] text-white text-xs font-bold">
                      ← العودة إلى الزراعة
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#1C2820]/85 leading-relaxed">{activeSector.desc}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  {activeSector.services.map((srv) => (
                    <div key={srv.name} className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] flex flex-col justify-between gap-3">
                      <div className="space-y-1">
                        <div className="font-extrabold text-sm text-[#1C2820]">{srv.name}</div>
                        <p className="text-[#1C2820]/75 leading-relaxed">{srv.detail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAdvisoryPrefill(`طلب خدمة ضمن قطاع "${activeSector.title}": ${srv.name}`);
                          setAdvisoryOpen(true);
                        }}
                        className="self-start px-3.5 py-1.5 rounded-xl bg-[#1E6B63] text-white font-bold hover:opacity-95 transition"
                      >
                        طلب هذه الخدمة
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {blogs.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E2D9C5] p-6 space-y-4 shadow-sm">
                <h2 className="font-extrabold text-xl">المدونة والتقارير الميدانية</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {blogs.map((b) => (
                    <div key={b.id} className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
                      <div className="font-bold text-sm">{b.title}</div>
                      {b.excerpt && <p className="text-xs text-[#1C2820]/75 line-clamp-3">{b.excerpt}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ) : (
          /* Unit Mini-site */
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#E2D9C5] px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  setActiveSlug(null);
                  window.location.hash = 'catalog';
                }}
                className="px-4 py-2 rounded-xl bg-[#1C2820] text-white text-xs font-bold"
              >
                ← العودة إلى جميع الوحدات
              </button>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1.5 rounded-xl bg-[#F6F2E9] font-mono text-[#1C2820]/80">#unit/{activeUnit.slug}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareUrl);
                    notify('تم نسخ رابط الوحدة');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-bold"
                >
                  نسخ رابط الوحدة
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${activeUnit.title} - ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                >
                  مشاركة واتساب
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E2D9C5] p-4 sm:p-5 space-y-4 shadow-sm">
                <div className="relative rounded-2xl overflow-hidden bg-[#1C2820] aspect-[16/10]">
                  <img
                    src={activeUnit.media[carouselIdx]?.src || activeUnit.media[0]?.src}
                    alt={activeUnit.media[carouselIdx]?.label || activeUnit.title}
                    onClick={() => setLightboxOpen(true)}
                    className="w-full h-full object-cover cursor-zoom-in"
                  />
                  <button type="button" onClick={() => setCarouselIdx((i) => (i - 1 + activeUnit.media.length) % activeUnit.media.length)} className="absolute top-1/2 -translate-y-1/2 right-3 w-10 h-10 rounded-full bg-black/55 text-white font-bold">›</button>
                  <button type="button" onClick={() => setCarouselIdx((i) => (i + 1) % activeUnit.media.length)} className="absolute top-1/2 -translate-y-1/2 left-3 w-10 h-10 rounded-full bg-black/55 text-white font-bold">‹</button>
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/65 text-white text-xs font-mono">
                    {carouselIdx + 1} / {activeUnit.media.length}
                  </div>
                  <button type="button" onClick={() => setLightboxOpen(true)} className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-white/90 text-[#1C2820] text-xs font-bold">تكبير (Lightbox)</button>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {activeUnit.media.map((m, idx) => (
                    <button
                      key={`${m.label}-${idx}`}
                      type="button"
                      onClick={() => setCarouselIdx(idx)}
                      className={`shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 ${idx === carouselIdx ? 'border-[#C0903C]' : 'border-transparent opacity-70'}`}
                    >
                      <img src={m.src} alt={m.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E2D9C5] p-6 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${activeUnit.listingType === 'subscription' ? 'bg-[#E3F2F0] text-[#1E6B63]' : 'bg-[#1C2820] text-white'}`}>
                    {activeUnit.listingType === 'subscription' ? 'عرض مباشر باشتراك' : 'وساطة محمية (OTK)'}
                  </span>
                  {activeUnit.isRecommended && (
                    <span className="px-3 py-1 rounded-full bg-[#C0903C] text-[#1C2820] text-xs font-extrabold">★ مُرشّح من بلا حدود</span>
                  )}
                </div>
                <h2 className="font-extrabold text-2xl leading-snug">{activeUnit.title}</h2>
                <p className="text-sm text-[#1C2820]/75">{activeUnit.location}</p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">طبيعة الأرض</div>
                    <div className="font-bold mt-0.5">{activeUnit.landFormLabel}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">الموقف القانوني</div>
                    <div className="font-bold mt-0.5">{activeUnit.legalStatusLabel}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">حالة الصفقة</div>
                    <div className="font-bold mt-0.5">{activeUnit.statusLabel}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">التربة والمياه</div>
                    <div className="font-bold mt-0.5 truncate">{activeUnit.soilType || 'سيوة'}</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">المقارنة الفورية</span>
                    <div className="inline-flex rounded-xl bg-white p-1 border border-[#E2D9C5] text-xs font-bold">
                      <button type="button" onClick={() => setComparisonMode('current')} className={`px-3 py-1 rounded-lg ${comparisonMode === 'current' ? 'bg-[#1C2820] text-white' : 'text-[#1C2820]'}`}>كما هي</button>
                      <button type="button" onClick={() => setComparisonMode('vision')} className={`px-3 py-1 rounded-lg ${comparisonMode === 'vision' ? 'bg-[#1C2820] text-white' : 'text-[#1C2820]'}`}>خارج الصندوق</button>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-[#1E6B63]">
                    {comparisonMode === 'vision' ? activeUnit.vision.title : activeUnit.current.title}
                  </div>
                  <p className="text-xs text-[#1C2820]/85 leading-relaxed">
                    {comparisonMode === 'vision' ? activeUnit.vision.desc : activeUnit.current.desc}
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-[#E2D9C5] bg-[#F6F2E9]/60 space-y-3">
                  {activeUnit.listingType === 'subscription' ? (
                    <>
                      <div className="font-extrabold text-sm text-[#1E6B63]">بيانات العارض المشترك (مفتوحة)</div>
                      {activeUnit.showCoordinates && activeUnit.coordinates && (
                        <div className="text-xs font-mono">الإحداثيات: {activeUnit.coordinates}</div>
                      )}
                      {activeUnit.showContactButton && activeUnit.contactPhone && (
                        <a href={`https://wa.me/${encodeURIComponent(activeUnit.contactPhone)}`} target="_blank" rel="noopener noreferrer" className="inline-block px-4 py-2 rounded-xl bg-[#1E6B63] text-white text-xs font-bold">تواصل مباشر مع العارض</a>
                      )}
                      <p className="text-[11px] text-[#1C2820]/70">عرض مباشر باشتراك من العارض؛ التعامل المباشر على مسؤولية الطرفين ما لم تُطلب وساطة المنصة.</p>
                    </>
                  ) : unlockedCoords[activeUnit.slug] ? (
                    <div className="space-y-1.5 text-xs">
                      <div className="font-extrabold text-[#1E6B63]">تم فتح التفاصيل المحمية عبر رمز OTK</div>
                      <div className="font-mono">الإحداثيات: {unlockedCoords[activeUnit.slug]}</div>
                    </div>
                  ) : (
                    <>
                      <div className="font-extrabold text-sm">بوابة الدخول المحمية (OTK)</div>
                      <p className="text-xs text-[#1C2820]/80">لمنع العبث والالتفاف، اختر أحد المسارات الثلاثة للوصول للتفاصيل الدقيقة:</p>
                      <div className="flex gap-2">
                        <input type="text" value={otkInput} onChange={(e) => setOtkInput(e.target.value)} placeholder="OTK-XXXX-XXXX" className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] text-xs font-mono" />
                        <button type="button" onClick={handleOtkVerify} className="px-3.5 py-2 rounded-xl bg-[#1C2820] text-white text-xs font-bold">تحقق</button>
                      </div>
                      {otkError && <div className="text-xs font-bold text-red-700">{otkError}</div>}
                      <div className="flex flex-wrap gap-2 text-xs">
                        <button type="button" onClick={() => setAdvisoryOpen(true)} className="px-3 py-1.5 rounded-xl bg-[#C0903C] text-[#1C2820] font-bold">1. سداد رسوم المعاينة</button>
                        <button type="button" onClick={() => setIntakeOpen(true)} className="px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C5] font-bold">2. تحدث مع مسؤول الموقع</button>
                        <button type="button" onClick={() => setContractOpen(true)} className="px-3 py-1.5 rounded-xl bg-[#1E6B63] text-white font-bold">3. عقد شراء بالعمولة</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <section className="bg-white rounded-3xl border border-[#E2D9C5] p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9C5] pb-4">
                <div>
                  <div className="text-xs font-bold text-[#1E6B63]">توزيع ذاتي مع إعلان ضمني لمنصة بلا حدود وشريك النجاح siwify.com</div>
                  <h3 className="font-extrabold text-xl">مولّد منشورات الوحدة وبطاقة المشاركة PNG</h3>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <button type="button" onClick={() => setPostTpl('whatsapp')} className={`px-3.5 py-2 rounded-xl ${postTpl === 'whatsapp' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9] border border-[#E2D9C5]'}`}>واتساب / تيليجرام</button>
                  <button type="button" onClick={() => setPostTpl('facebook')} className={`px-3.5 py-2 rounded-xl ${postTpl === 'facebook' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9] border border-[#E2D9C5]'}`}>فيسبوك</button>
                  <button type="button" onClick={() => setPostTpl('social')} className={`px-3.5 py-2 rounded-xl ${postTpl === 'social' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9] border border-[#E2D9C5]'}`}>إنستغرام / X</button>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6 space-y-3">
                  <textarea readOnly rows={7} value={generatedPost} className="w-full p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs leading-relaxed" />
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(generatedPost); notify('تم نسخ المنشور'); }} className="px-4 py-2.5 rounded-xl bg-[#1C2820] text-white text-xs font-bold">نسخ المنشور</button>
                    <button type="button" onClick={() => { if (!canvasRef.current) return; const a = document.createElement('a'); a.download = `${activeUnit.slug}-share.png`; a.href = canvasRef.current.toDataURL('image/png'); a.click(); }} className="px-4 py-2.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-bold">توليد وتنزيل بطاقة PNG</button>
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs font-bold cursor-pointer">
                      <input type="checkbox" checked={includeSiwifyCredit} onChange={(e) => setIncludeSiwifyCredit(e.target.checked)} />
                      تضمين siwify.com
                    </label>
                  </div>
                </div>
                <div className="lg:col-span-6">
                  <canvas ref={canvasRef} width={960} height={540} className="w-full rounded-2xl border border-[#E2D9C5] bg-[#1C2820]" />
                </div>
              </div>
            </section>
          </section>
        )}
      </main>

      <footer className="mt-12 bg-[#1C2820] text-[#F6F2E9] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-extrabold text-sm text-white">{businessName}</div>
            <div className="text-[#F6F2E9]/75">تخصص زراعي متكامل في واحة سيوة • غرفة عقد خاصة محجوبة عن العامة</div>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 space-y-1">
            <div className="font-bold text-[#C0903C]">شريك تقني ونجاح للدعاية والإعلان: siwify.com</div>
            <div className="text-[#F6F2E9]/80">دعم الحملات الإعلانية وتوزيع المحتوى — siwify.com</div>
          </div>
        </div>
      </footer>

      {lightboxOpen && activeUnit && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full bg-[#1C2820] rounded-3xl p-4 border border-white/15">
            <button type="button" onClick={() => setLightboxOpen(false)} className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-xl bg-white text-[#1C2820] text-xs font-bold">إغلاق ✕</button>
            <img src={activeUnit.media[carouselIdx]?.src} alt={activeUnit.media[carouselIdx]?.label} className="w-full max-h-[78vh] object-contain rounded-2xl mx-auto" />
            <div className="text-center text-xs text-[#F6F2E9] mt-3">{activeUnit.media[carouselIdx]?.label}</div>
          </div>
        </div>
      )}

      {intakeOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
            <div className="flex items-center justify-between border-b border-[#E2D9C5] pb-3">
              <h3 className="font-extrabold text-lg">طلب إدخال وحدة جديدة (قيد المراجعة)</h3>
              <button type="button" onClick={() => setIntakeOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
            </div>
            <form onSubmit={handleIntakeSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="ownerName" required placeholder="اسم المالك أو العارض" className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <input name="phone" required placeholder="رقم الهاتف / واتساب" className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <input name="location" required placeholder="المنطقة في سيوة (مثال: المراقي)" className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <input name="area" required placeholder="المساحة (مثال: 15 فدان)" className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <select name="listingType" className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="managed">وساطة محمية (OTK)</option>
                  <option value="subscription">عرض مباشر باشتراك</option>
                </select>
                <select name="legalStatus" className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  {LEGAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <textarea name="notes" rows={3} placeholder="تفاصيل التربة والمياه والملاحظات..." className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">إرسال الطلب للأدمن</button>
              {intakeMsg && <div className="font-bold text-[#1E6B63]">{intakeMsg}</div>}
            </form>
          </div>
        </div>
      )}

      {advisoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 space-y-4 shadow-2xl overflow-x-hidden">
            <div className="flex items-center justify-between border-b border-[#E2D9C5] pb-3">
              <h3 className="font-extrabold text-lg">الخدمة الاستشارية الزراعية (ADV-...)</h3>
              <button type="button" onClick={() => setAdvisoryOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
            </div>
            <form onSubmit={handleAdvisorySubmit} className="space-y-3 text-xs">
              <input name="clientName" required placeholder="الاسم الكامل" className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <input name="contact" required placeholder="وسيلة التواصل (واتساب / بريد)" className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <input name="unitSlug" defaultValue={activeUnit?.slug || ''} placeholder="Slug الوحدة المرتبطة (اختياري)" className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-mono" />
              <textarea name="vision" required rows={4} defaultValue={advisoryPrefill} key={advisoryPrefill} placeholder="اشرح رؤيتك الاستثمارية أو طلب البحث..." className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">تسجيل الطلب الاستشاري</button>
              {advisoryMsg && <div className="font-bold text-[#1E6B63]">{advisoryMsg}</div>}
            </form>
          </div>
        </div>
      )}

      {contractOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
            <div className="flex items-center justify-between border-b border-[#E2D9C5] pb-3">
              <div>
                <h3 className="font-extrabold text-lg">غرفة العقد الخاصة (محجوبة عن العامة)</h3>
                <p className="text-[11px] text-[#1C2820]/70">يُفتح العقد برمز وصول خاص يبدأ بـ CONTR- (مثال: CONTR-2026)</p>
              </div>
              <button type="button" onClick={() => setContractOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
            </div>
            {!contractUnlocked ? (
              <div className="space-y-3 text-xs">
                <div className="flex gap-2">
                  <input type="text" value={contractCode} onChange={(e) => setContractCode(e.target.value)} placeholder="CONTR-2026" className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-mono" />
                  <button type="button" onClick={handleContractUnlock} className="px-4 py-2.5 rounded-xl bg-[#1E6B63] text-white font-bold">دخول الغرفة</button>
                </div>
                {contractGateErr && <div className="text-red-700 font-bold">{contractGateErr}</div>}
              </div>
            ) : (
              <div className="space-y-4 text-xs border border-[#E2D9C5] rounded-2xl p-5 bg-[#F6F2E9]/40">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-base">مسودة عقد وساطة وعمولة — بلا حدود</div>
                  <span className="font-mono font-bold text-[#1E6B63]">{contractCode.toUpperCase()}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span>قيمة الصفقة التقديرية (ج.م)</span>
                    <input type="number" value={dealValue} onChange={(e) => setDealValue(Number(e.target.value || 0))} className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span>نسبة العمولة (%)</span>
                    <input type="number" step="0.5" value={commissionRate} onChange={(e) => setCommissionRate(Number(e.target.value || 0))} className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                  </label>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E2D9C5] font-bold">
                  العمولة التقديرية: <span className="font-mono text-[#1E6B63]">{((dealValue * commissionRate) / 100).toLocaleString('ar-EG')} ج.م</span>
                </div>
                <p className="leading-relaxed text-[#1C2820]/85">
                  بند استرداد المصروفات: في حال إتمام البيع من خارج المنصة بعد إشعار تسويقي موثق، يلتزم الطرف المعني برد المصروفات الإعلانية الموثقة وفق الملحق المعتمد.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleContractSave} className="px-4 py-2 rounded-xl bg-[#1C2820] text-white font-bold">حفظ طلب غرفة العقد</button>
                  <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#C0903C] text-[#1C2820] font-bold">طباعة</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Enhanced Admin CPanel */}
      {adminOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-6xl w-full p-5 sm:p-7 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto overflow-x-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9C5] pb-4">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-bold text-[#1E6B63]">
                  <span>SIWIFY ADMIN CPANEL</span>
                  <span>•</span>
                  <span>{businessSlug}</span>
                </div>
                <h3 className="font-extrabold text-xl">لوحة التحكم الإدارية — بلا حدود للاستثمار</h3>
              </div>
              <div className="flex items-center gap-2">
                {adminUnlocked && (
                  <button type="button" onClick={exportBackupJson} className="px-3.5 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs font-bold">
                    تصدير نسخة JSON
                  </button>
                )}
                <button type="button" onClick={() => setAdminOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
              </div>
            </div>

            {!adminUnlocked ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setAdminGateErr('');
                  try {
                    await loadAdminData(adminPin);
                    setAdminUnlocked(true);
                  } catch (err: any) {
                    setAdminGateErr(err?.message || 'رمز الدخول غير صحيح');
                  }
                }}
                className="max-w-sm mx-auto py-8 space-y-3 text-xs"
              >
                <div className="font-bold text-center text-sm">أدخل رمز الدخول الإداري (الافتراضي: 2026)</div>
                <input type="password" value={adminPin} onChange={(e) => setAdminPin(e.target.value)} placeholder="رمز الدخول" className="w-full px-4 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-center font-mono" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">دخول لوحة الإدارة</button>
                {adminGateErr && <div className="text-center text-red-700 font-bold">{adminGateErr}</div>}
              </form>
            ) : (
              <div className="space-y-5 text-xs">
                {/* CPanel KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#1C2820] text-white">
                    <div className="text-[11px] text-white/70">الوحدات</div>
                    <div className="text-xl font-extrabold mt-0.5">{units.length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">مُرشّحة</div>
                    <div className="text-xl font-extrabold text-[#C0903C] mt-0.5">{stats.recommended}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">طلبات معلقة</div>
                    <div className="text-xl font-extrabold mt-0.5">{adminRequests.filter((r) => r.status === 'pending_review').length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">رموز OTK نشطة</div>
                    <div className="text-xl font-extrabold text-[#1E6B63] mt-0.5">{adminOtks.filter((t) => t.status === 'active').length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">غرف العقود</div>
                    <div className="text-xl font-extrabold mt-0.5">{adminContracts.length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#E3F2F0] border border-[#1E6B63]/20">
                    <div className="text-[11px] text-[#1E6B63]">استرداد الإعلانات</div>
                    <div className="text-lg font-extrabold text-[#1E6B63] mt-0.5">{totalRecoveryEgp.toLocaleString('ar-EG')} ج.م</div>
                  </div>
                </div>

                {/* CPanel Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-[#E2D9C5] pb-3 font-bold">
                  <button type="button" onClick={() => setAdminTab('units')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'units' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>الوحدات والتحقق ({units.length})</button>
                  <button type="button" onClick={() => setAdminTab('slides')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'slides' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>الكاروسيل ويوتيوب ({slides.length})</button>
                  <button type="button" onClick={() => setAdminTab('intake')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'intake' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>الطلبات ({adminRequests.length})</button>
                  <button type="button" onClick={() => setAdminTab('otk')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'otk' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>رموز OTK ({adminOtks.length})</button>
                  <button type="button" onClick={() => setAdminTab('contracts')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'contracts' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>غرف العقود ({adminContracts.length})</button>
                  <button type="button" onClick={() => setAdminTab('recovery')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'recovery' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>استرداد الإعلانات</button>
                </div>

                {/* Tab 1: Units CRUD & Verification */}
                {adminTab === 'units' && editUnit && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold">قائمة الوحدات</span>
                        <button
                          type="button"
                          onClick={() => {
                            const blank = createBlankUnit(businessId);
                            setSelectedAdminSlug(blank.slug);
                            setEditUnit(blank);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#1E6B63] text-white font-bold"
                        >
                          + وحدة جديدة
                        </button>
                      </div>
                      <div className="space-y-2 max-h-[420px] overflow-y-auto">
                        {units.map((u) => (
                          <button
                            key={u.id || u.slug}
                            type="button"
                            onClick={() => {
                              setSelectedAdminSlug(u.slug);
                              setEditUnit(u);
                            }}
                            className={`w-full text-right p-3 rounded-2xl border transition ${u.slug === editUnit.slug ? 'bg-[#1C2820] text-white border-[#1C2820]' : 'bg-[#F6F2E9] border-[#E2D9C5] hover:bg-[#E2D9C5]/50'}`}
                          >
                            <div className="font-bold truncate">{u.title}</div>
                            <div className={`text-[11px] mt-0.5 ${u.slug === editUnit.slug ? 'text-white/75' : 'text-[#1C2820]/65'}`}>
                              {u.listingType === 'managed' ? 'OTK' : 'اشتراك'} • {u.verification.verificationStatus}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={handleAdminSaveUnit} className="lg:col-span-8 space-y-4 bg-[#F6F2E9] rounded-2xl border border-[#E2D9C5] p-4 sm:p-5">
                      <div className="flex items-center justify-between">
                        <div className="font-extrabold text-sm">{editUnit.id ? 'تعديل الوحدة' : 'إضافة وحدة جديدة'}</div>
                        {editUnit.id && (
                          <button type="button" onClick={handleAdminArchiveUnit} className="px-3 py-1.5 rounded-xl bg-red-100 text-red-900 font-bold">
                            أرشفة الوحدة
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input required value={editUnit.slug} onChange={(e) => setEditUnit({ ...editUnit, slug: e.target.value })} placeholder="slug" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                        <input required value={editUnit.title} onChange={(e) => setEditUnit({ ...editUnit, title: e.target.value })} placeholder="عنوان الوحدة" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <input required value={editUnit.location} onChange={(e) => setEditUnit({ ...editUnit, location: e.target.value })} placeholder="الموقع" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <input value={editUnit.soilType} onChange={(e) => setEditUnit({ ...editUnit, soilType: e.target.value })} placeholder="التربة والمياه" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <select
                          value={editUnit.landForm}
                          onChange={(e) => {
                            const found = LAND_FORM_OPTIONS.find((o) => o.value === e.target.value);
                            setEditUnit({ ...editUnit, landForm: e.target.value, landFormLabel: found?.label || e.target.value });
                          }}
                          className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]"
                        >
                          {LAND_FORM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                        <select
                          value={editUnit.legalStatus}
                          onChange={(e) => {
                            const found = LEGAL_OPTIONS.find((o) => o.value === e.target.value);
                            setEditUnit({ ...editUnit, legalStatus: e.target.value, legalStatusLabel: found?.label || e.target.value });
                          }}
                          className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]"
                        >
                          {LEGAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                        <select value={editUnit.listingType} onChange={(e) => setEditUnit({ ...editUnit, listingType: e.target.value as 'managed' | 'subscription' })} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                          <option value="managed">وساطة محمية (OTK)</option>
                          <option value="subscription">عرض مباشر باشتراك</option>
                        </select>
                        <input value={editUnit.statusLabel} onChange={(e) => setEditUnit({ ...editUnit, statusLabel: e.target.value })} placeholder="حالة الصفقة" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <input value={editUnit.coordinates || ''} onChange={(e) => setEditUnit({ ...editUnit, coordinates: e.target.value })} placeholder="الإحداثيات" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                        <input value={editUnit.contactPhone || ''} onChange={(e) => setEditUnit({ ...editUnit, contactPhone: e.target.value })} placeholder="رقم التواصل" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <textarea rows={2} value={editUnit.current.desc} onChange={(e) => setEditUnit({ ...editUnit, current: { ...editUnit.current, desc: e.target.value } })} placeholder="الوضع الحالي (كما هي)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <textarea rows={2} value={editUnit.vision.desc} onChange={(e) => setEditUnit({ ...editUnit, vision: { ...editUnit.vision, desc: e.target.value } })} placeholder="رؤية بلا حدود (خارج الصندوق)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={editUnit.showCoordinates} onChange={(e) => setEditUnit({ ...editUnit, showCoordinates: e.target.checked })} /> إظهار الإحداثيات (للاشتراك)</label>
                        <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={editUnit.showContactButton} onChange={(e) => setEditUnit({ ...editUnit, showContactButton: e.target.checked })} /> إظهار زر التواصل</label>
                        <label className="inline-flex items-center gap-1.5 font-bold text-[#C0903C]"><input type="checkbox" checked={editUnit.isRecommended} onChange={(e) => setEditUnit({ ...editUnit, isRecommended: e.target.checked })} /> ترشيح (isRecommended)</label>
                      </div>

                      {/* Media Gallery Editor */}
                      <div className="border-t border-[#E2D9C5] pt-3 space-y-2">
                        <div className="font-extrabold">صور الكاروسيل ({editUnit.media.length})</div>
                        <div className="space-y-1.5">
                          {editUnit.media.map((m, idx) => (
                            <div key={`${m.src}-${idx}`} className="flex items-center justify-between gap-2 bg-white px-3 py-1.5 rounded-xl border border-[#E2D9C5]">
                              <span className="truncate font-medium">{m.label} — <span className="font-mono text-[10px] text-[#1C2820]/60">{m.src}</span></span>
                              {editUnit.media.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => setEditUnit({ ...editUnit, media: editUnit.media.filter((_, i) => i !== idx) })}
                                  className="text-red-700 font-bold shrink-0"
                                >
                                  حذف
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <input value={newMediaLabel} onChange={(e) => setNewMediaLabel(e.target.value)} placeholder="وصف الصورة" className="px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C5]" />
                          <input value={newMediaUrl} onChange={(e) => setNewMediaUrl(e.target.value)} placeholder="رابط الصورة https://..." className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newMediaUrl.trim()) return;
                              setEditUnit({
                                ...editUnit,
                                media: [...editUnit.media, { label: newMediaLabel.trim() || 'صورة', src: newMediaUrl.trim() }],
                              });
                              setNewMediaLabel('');
                              setNewMediaUrl('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#1C2820] text-white font-bold"
                          >
                            + إضافة صورة
                          </button>
                        </div>
                      </div>

                      {/* 6-Point Verification & Lock */}
                      <div className="border-t border-[#E2D9C5] pt-3 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold">التحقق الداخلي وقفل الترشيح ({editChecksCount}/6)</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${editEligibleForRec ? 'bg-[#E3F2F0] text-[#1E6B63]' : 'bg-amber-100 text-amber-900'}`}>
                            {editEligibleForRec ? '✓ مؤهل للترشيح' : 'مقفول حتى استيفاء التحقق'}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-white overflow-hidden border border-[#E2D9C5]">
                          <div className="h-full bg-[#1E6B63] transition-all" style={{ width: `${(editChecksCount / 6) * 100}%` }} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <select
                            value={editUnit.verification.verificationStatus}
                            onChange={(e) => setEditUnit({ ...editUnit, verification: { ...editUnit.verification, verificationStatus: e.target.value as any } })}
                            className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]"
                          >
                            <option value="unverified">غير مُتحقق</option>
                            <option value="pending_review">قيد المراجعة</option>
                            <option value="verified">مُعتمد (verified)</option>
                            <option value="suspended">معلّق</option>
                          </select>
                          <input
                            type="date"
                            value={editUnit.verification.verifiedAt || ''}
                            onChange={(e) => setEditUnit({ ...editUnit, verification: { ...editUnit.verification, verifiedAt: e.target.value } })}
                            className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {CHECK_LABELS.map((c) => (
                            <label key={c.key} className="inline-flex items-center gap-1.5 bg-white px-3 py-2 rounded-xl border border-[#E2D9C5]">
                              <input
                                type="checkbox"
                                checked={Boolean(editUnit.verification.checks[c.key])}
                                onChange={(e) =>
                                  setEditUnit({
                                    ...editUnit,
                                    verification: {
                                      ...editUnit.verification,
                                      checks: { ...editUnit.verification.checks, [c.key]: e.target.checked },
                                    },
                                  })
                                }
                              />
                              <span>{c.label}</span>
                            </label>
                          ))}
                        </div>
                        <textarea
                          rows={2}
                          value={editUnit.verification.verificationNotes}
                          onChange={(e) => setEditUnit({ ...editUnit, verification: { ...editUnit.verification, verificationNotes: e.target.value } })}
                          placeholder="ملاحظات داخلية (لا تُعرض للعامة)..."
                          className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]"
                        />
                        <label className="inline-flex items-center gap-1.5 text-red-800 font-bold">
                          <input
                            type="checkbox"
                            checked={editUnit.verification.overrideRecommendation}
                            onChange={(e) => setEditUnit({ ...editUnit, verification: { ...editUnit.verification, overrideRecommendation: e.target.checked } })}
                          />
                          تجاوز إداري موثق لمنح الترشيح
                        </label>
                      </div>

                      <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">
                        حفظ الوحدة والتحقق في قاعدة البيانات
                      </button>
                    </form>
                  </div>
                )}

                {/* Tab 1b: Carousel & YouTube Slides */}
                {adminTab === 'slides' && (
                  <div className="space-y-4">
                    <div className="bg-[#F6F2E9] p-4 rounded-2xl border border-[#E2D9C5] space-y-3">
                      <div className="font-extrabold text-sm">إضافة شريحة جديدة (فيديو يوتيوب أو صورة)</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select value={newSlideType} onChange={(e) => setNewSlideType(e.target.value as 'youtube' | 'image')} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                          <option value="youtube">فيديو يوتيوب (YouTube)</option>
                          <option value="image">صورة (Image URL)</option>
                        </select>
                        <input value={newSlideUrl} onChange={(e) => setNewSlideUrl(e.target.value)} placeholder={newSlideType === 'youtube' ? 'رابط يوتيوب أو Video ID' : 'رابط الصورة https://...'} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                        <input value={newSlideTitle} onChange={(e) => setNewSlideTitle(e.target.value)} placeholder="عنوان الشريحة (الخدمة الزراعية)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <input value={newSlideCaption} onChange={(e) => setNewSlideCaption(e.target.value)} placeholder="شارة علوية (مثال: العملة الجديدة)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <input value={newSlideSubtitle} onChange={(e) => setNewSlideSubtitle(e.target.value)} placeholder="الوصف المختصر" className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <input value={newSlideCta} onChange={(e) => setNewSlideCta(e.target.value)} placeholder="نص الزر (CTA)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                        <select value={newSlideLink} onChange={(e) => setNewSlideLink(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                          <option value="#simulator">التمرير لمحاكي الاستثمار (#simulator)</option>
                          <option value="#catalog">التمرير للوحدات (#catalog)</option>
                          <option value="#advisory">فتح نموذج الاستشارة (#advisory)</option>
                          <option value="#intake">فتح طلب إدخال وحدة (#intake)</option>
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newSlideUrl.trim() || !newSlideTitle.trim()) {
                            notify('يرجى إدخال الرابط والعنوان');
                            return;
                          }
                          const created: FarmawiSlideItem = {
                            id: `fw-slide-${Date.now().toString().slice(-5)}`,
                            type: newSlideType,
                            mediaUrl: newSlideUrl.trim(),
                            title: newSlideTitle.trim(),
                            subtitle: newSlideSubtitle.trim(),
                            caption: newSlideCaption.trim() || 'بلا حدود للاستثمار',
                            ctaText: newSlideCta.trim() || 'المزيد',
                            ctaLink: newSlideLink,
                            animation: newSlideType === 'youtube' ? 'fade' : 'kenburns',
                            overlayOpacity: 0.45,
                          };
                          await saveSlidesToServer([created, ...slides]);
                          setNewSlideUrl('');
                          setNewSlideTitle('');
                          setNewSlideSubtitle('');
                          setNewSlideCaption('');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                      >
                        + إضافة وحفظ الشريحة
                      </button>
                    </div>

                    <div className="space-y-2">
                      {slides.map((s) => (
                        <div key={s.id} className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-0.5 min-w-0 flex-1">
                            <div className="font-bold truncate">
                              [{s.type === 'youtube' ? 'YouTube' : 'Image'}] {s.title}
                            </div>
                            <div className="text-[11px] text-[#1C2820]/70 truncate font-mono">{s.mediaUrl}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => saveSlidesToServer(slides.filter((x) => x.id !== s.id))}
                            className="px-3 py-1 rounded-lg bg-red-100 text-red-900 font-bold"
                          >
                            حذف
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 2: Intake & Advisory */}
                {adminTab === 'intake' && (
                  <div className="space-y-2.5">
                    {adminRequests.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-[#F6F2E9]">لا توجد طلبات حالياً.</div>
                    ) : (
                      adminRequests.map((req) => (
                        <div key={req.id} className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="font-bold">
                              {req.refCode} ({req.requestType === 'intake' ? 'إدخال وحدة' : 'استشاري'}) — {req.ownerName}
                            </div>
                            <div className="text-[11px] text-[#1C2820]/70">
                              {req.contact} • {req.location || 'سيوة'} {req.area ? `• ${req.area}` : ''} • الحالة: {req.status}
                            </div>
                          </div>
                          {req.status !== 'approved' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch('/api/farmawi/requests', {
                                  method: 'PATCH',
                                  headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
                                  body: JSON.stringify({ businessId, id: req.id }),
                                });
                                if (res.ok) {
                                  notify('تم اعتماد الطلب');
                                  await loadAdminData(adminPin);
                                }
                              }}
                              className="px-3.5 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                            >
                              اعتماد وتحويل لوحدة
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Tab 3: OTK */}
                {adminTab === 'otk' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2 bg-[#F6F2E9] p-3.5 rounded-2xl border border-[#E2D9C5]">
                      <select value={otkNewUnitSlug} onChange={(e) => setOtkNewUnitSlug(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                        {units.map((u) => <option key={u.id} value={u.slug}>{u.title}</option>)}
                      </select>
                      <input value={otkNewHolder} onChange={(e) => setOtkNewHolder(e.target.value)} placeholder="اسم العميل أو المرجع" className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]" />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch('/api/farmawi/otk', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
                            body: JSON.stringify({ businessId, unitSlug: otkNewUnitSlug, holder: otkNewHolder }),
                          });
                          const data = await res.json();
                          if (res.ok) {
                            notify(`تم توليد الرمز: ${data.code}`);
                            setOtkNewHolder('');
                            await loadAdminData(adminPin);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1C2820] text-white font-bold"
                      >
                        توليد رمز OTK جديد
                      </button>
                    </div>
                    <div className="space-y-2">
                      {adminOtks.map((t) => (
                        <div key={t.id} className="p-3 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono font-bold">{t.code}</span> • {t.unitSlug} • {t.holder} • <span className="font-bold">{t.status}</span>
                          </div>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => { navigator.clipboard?.writeText(t.code); notify('تم نسخ الرمز'); }} className="px-3 py-1 rounded-lg bg-white border border-[#E2D9C5] font-bold">نسخ</button>
                            {t.status === 'active' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch('/api/farmawi/otk', {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
                                    body: JSON.stringify({ businessId, id: t.id }),
                                  });
                                  await loadAdminData(adminPin);
                                }}
                                className="px-3 py-1 rounded-lg bg-red-100 text-red-900 font-bold"
                              >
                                إبطال
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 4: Contract Rooms */}
                {adminTab === 'contracts' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 bg-[#F6F2E9] p-3.5 rounded-2xl border border-[#E2D9C5]">
                      <input value={newContractCode} onChange={(e) => setNewContractCode(e.target.value)} placeholder="CONTR-XXXX (اختياري)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                      <select value={newContractUnit} onChange={(e) => setNewContractUnit(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                        {units.map((u) => <option key={u.id} value={u.slug}>{u.slug}</option>)}
                      </select>
                      <input type="number" value={newContractDeal} onChange={(e) => setNewContractDeal(e.target.value)} placeholder="قيمة الصفقة" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                      <input type="number" step="0.5" value={newContractRate} onChange={(e) => setNewContractRate(e.target.value)} placeholder="العمولة %" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch('/api/farmawi/contracts', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
                            body: JSON.stringify({
                              businessId,
                              action: 'create',
                              accessCode: newContractCode,
                              unitSlug: newContractUnit,
                              dealValue: Number(newContractDeal || 2500000),
                              commissionRate: Number(newContractRate || 3),
                            }),
                          });
                          const data = await res.json();
                          if (res.ok) {
                            notify(`تم إنشاء غرفة العقد: ${data.accessCode}`);
                            setNewContractCode('');
                            await loadAdminData(adminPin);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                      >
                        + إنشاء غرفة عقد
                      </button>
                    </div>
                    <div className="space-y-2">
                      {adminContracts.map((c) => (
                        <div key={c.id} className="p-3 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-mono font-bold text-[#1E6B63]">{c.accessCode}</span> • {c.unitSlug || 'عام'} • {c.dealValue.toLocaleString('ar-EG')} ج.م ({c.commissionRate}%)
                          </div>
                          <button type="button" onClick={() => { navigator.clipboard?.writeText(c.accessCode); notify('تم نسخ رمز العقد'); }} className="px-3 py-1 rounded-lg bg-white border border-[#E2D9C5] font-bold">نسخ الرمز</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 5: Ad Recovery */}
                {adminTab === 'recovery' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F6F2E9] p-3.5 rounded-2xl border border-[#E2D9C5]">
                      <select value={recUnitSlug} onChange={(e) => setRecUnitSlug(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                        {units.map((u) => <option key={u.id} value={u.slug}>{u.title}</option>)}
                      </select>
                      <input type="number" value={recAmount} onChange={(e) => setRecAmount(e.target.value)} placeholder="قيمة المصروف الموثق (ج.م)" className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch('/api/farmawi/recovery', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
                            body: JSON.stringify({ businessId, unitSlug: recUnitSlug, amount: Number(recAmount) }),
                          });
                          if (res.ok) {
                            setRecAmount('');
                            notify('تم تسجيل تقرير استرداد الإعلانات');
                            await loadAdminData(adminPin);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                      >
                        إضافة تقرير استرداد
                      </button>
                    </div>
                    <div className="space-y-2">
                      {adminRecovery.map((r) => (
                        <div key={r.id} className="p-3 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] flex justify-between">
                          <span>{r.unitSlug} — {r.amount.toLocaleString('ar-EG')} ج.م</span>
                          <span className="font-mono">{r.recordedDate}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
