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
import FarmawiAdvisoryShowcase from '@/components/farmawi/FarmawiAdvisoryShowcase';
import FarmawiBrokerageContractsSection from '@/components/farmawi/FarmawiBrokerageContractsSection';
import SocialShareBar from '@/components/SocialShareBar';
import { getLocalizedSectors } from '@/lib/farmawi-sectors';
import {
  CHECK_LABELS_I18N,
  DEFAULT_SLIDE_TRANSLATIONS,
  FARMAWI_LANG_OPTIONS,
  FARMAWI_UI,
  LAND_FORM_LABELS,
  LEGAL_LABELS,
  VERIFICATION_STATUS_LABELS,
  type FarmawiLang,
} from '@/lib/farmawi-i18n';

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
  initialCompanyPhone?: string;
  initialCompanyWhatsapp?: string;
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
  initialCompanyPhone = '',
  initialCompanyWhatsapp = '',
}: FarmawiPortalClientProps) {
  const [lang, setLang] = useState<FarmawiLang>('ar');
  const [units, setUnits] = useState<FarmawiUnit[]>(initialUnits);
  const [slides, setSlides] = useState<FarmawiSlideItem[]>(initialSlides);
  const t = FARMAWI_UI[lang];
  const isRtl = lang === 'ar';
  const sectors = useMemo(() => getLocalizedSectors(lang), [lang]);
  const displaySlides = useMemo(
    () => slides.map((slide) => {
      const translation = DEFAULT_SLIDE_TRANSLATIONS[slide.id]?.[lang];
      const defaultTranslation = DEFAULT_SLIDE_TRANSLATIONS[slide.id]?.ar;
      if (!translation || !defaultTranslation) return slide;
      return {
        ...slide,
        title: slide.title === defaultTranslation.title ? translation.title : slide.title,
        subtitle: slide.subtitle === defaultTranslation.subtitle ? translation.subtitle : slide.subtitle,
        caption: slide.caption === defaultTranslation.caption ? translation.caption : slide.caption,
        ctaText: slide.ctaText === defaultTranslation.ctaText ? translation.ctaText : slide.ctaText,
      };
    }),
    [slides, lang]
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem('farmawi_lang');
      if (saved === 'ar' || saved === 'en' || saved === 'nl') {
        setLang(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  function changeLang(next: FarmawiLang) {
    setLang(next);
    try {
      localStorage.setItem('farmawi_lang', next);
    } catch {
      // ignore storage errors
    }
  }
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
  const [editingSlide, setEditingSlide] = useState<FarmawiSlideItem | null>(null);
  const [savingSlides, setSavingSlides] = useState(false);
  const [companyPhone, setCompanyPhone] = useState(initialCompanyPhone);
  const [companyWhatsapp, setCompanyWhatsapp] = useState(initialCompanyWhatsapp);
  const [savingContact, setSavingContact] = useState(false);

  const companyWaDigits = useMemo(() => {
    const clean = String(companyWhatsapp || companyPhone || '').replace(/[^\d]/g, '');
    if (!clean) return '';
    if (clean.startsWith('00')) return clean.slice(2);
    if (clean.startsWith('0')) return `2${clean}`;
    return clean;
  }, [companyWhatsapp, companyPhone]);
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
  const [uploadingUnitMedia, setUploadingUnitMedia] = useState(false);
  const [uploadingSlideImage, setUploadingSlideImage] = useState(false);
  const [editUnit, setEditUnit] = useState<FarmawiUnit | null>(initialUnits[0] || null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function notify(msg: string) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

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
    () => sectors.find((s) => s.id === activeSectorId) || null,
    [sectors, activeSectorId]
  );

  const filteredCategories = useMemo(() => {
    const q = drawerSearch.trim().toLowerCase();
    if (!q) return sectors;
    return sectors.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.services.some((s) => s.name.toLowerCase().includes(q) || s.detail.toLowerCase().includes(q))
    );
  }, [drawerSearch, sectors]);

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

  function extractYouTubeThumb(url: string): string | null {
    const match = String(url || '').match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([^&\s?]+)|^([a-zA-Z0-9_-]{11})$/
    );
    const id = match?.[1] || match?.[2];
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
  }

  async function uploadImageFile(file: File, sectionName: string): Promise<string | null> {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('businessName', businessSlug);
    fd.append('sectionName', sectionName);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !(data?.url || data?.localUrl)) {
      throw new Error(data?.error || (lang === 'ar' ? 'تعذر رفع الصورة' : lang === 'nl' ? 'Uploaden mislukt' : 'Image upload failed'));
    }
    return String(data.url || data.localUrl);
  }

  async function handleUnitMediaFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length || !editUnit) return;
    setUploadingUnitMedia(true);
    try {
      const added: Array<{ label: string; src: string }> = [];
      for (const file of files) {
        const url = await uploadImageFile(file, 'units');
        if (url) {
          const cleanLabel = newMediaLabel.trim() || file.name.replace(/\.[^.]+$/, '') || (lang === 'ar' ? 'صورة' : 'Image');
          added.push({ label: cleanLabel, src: url });
        }
      }
      if (added.length > 0) {
        setEditUnit((prev) => (prev ? { ...prev, media: [...prev.media, ...added] } : prev));
        setNewMediaLabel('');
        notify(
          lang === 'ar'
            ? `تم رفع ${added.length} صورة — اضغط حفظ الوحدة لتثبيت التغييرات`
            : lang === 'nl'
              ? `${added.length} afbeelding(en) geüpload — sla het perceel op`
              : `Uploaded ${added.length} image(s) — save the unit to persist`
        );
      }
    } catch (err: any) {
      notify(err?.message || (lang === 'ar' ? 'حدث خطأ أثناء الرفع' : 'Upload failed'));
    } finally {
      setUploadingUnitMedia(false);
    }
  }

  async function handleSlideImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingSlideImage(true);
    try {
      const url = await uploadImageFile(file, 'carousel');
      if (url) {
        setNewSlideType('image');
        setNewSlideUrl(url);
        notify(lang === 'ar' ? 'تم رفع الصورة بنجاح — يمكنك المعاينة والحفظ' : lang === 'nl' ? 'Afbeelding geüpload' : 'Image uploaded — ready to preview & save');
      }
    } catch (err: any) {
      notify(err?.message || (lang === 'ar' ? 'حدث خطأ أثناء الرفع' : 'Upload failed'));
    } finally {
      setUploadingSlideImage(false);
    }
  }

  async function handleExistingSlideImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editingSlide) return;
    setUploadingSlideImage(true);
    try {
      const url = await uploadImageFile(file, 'carousel');
      if (url) {
        updateEditingSlide('type', 'image');
        updateEditingSlide('mediaUrl', url);
        notify(lang === 'ar' ? 'تم رفع الصورة — احفظ الشريحة لتثبيت التغيير' : lang === 'nl' ? 'Afbeelding geüpload — sla de dia op' : 'Image uploaded — save the slide to keep it');
      }
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      notify(`${lang === 'ar' ? 'تعذر رفع الصورة' : lang === 'nl' ? 'Uploaden mislukt' : 'Image upload failed'}: ${detail}`);
    } finally {
      setUploadingSlideImage(false);
    }
  }

  async function saveSlidesToServer(nextSlides: FarmawiSlideItem[]): Promise<boolean> {
    setSavingSlides(true);
    try {
      const res = await fetch('/api/farmawi/slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
        body: JSON.stringify({ businessId, slides: nextSlides }),
      });
      const data = await res.json() as {
        ok?: boolean;
        slides?: FarmawiSlideItem[];
        error?: string;
      };
      if (!res.ok || data.ok !== true || !Array.isArray(data.slides)) {
        throw new Error(data.error || `Save failed (${res.status})`);
      }
      setSlides(data.slides);
      notify(lang === 'ar' ? 'تم حفظ الشرائح بنجاح' : lang === 'nl' ? 'Dia’s opgeslagen' : 'Slides saved');
      return true;
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      notify(`${lang === 'ar' ? 'تعذر حفظ الشرائح' : lang === 'nl' ? 'Opslaan mislukt' : 'Could not save slides'}: ${detail}`);
      return false;
    } finally {
      setSavingSlides(false);
    }
  }

  function updateEditingSlide<K extends keyof FarmawiSlideItem>(key: K, value: FarmawiSlideItem[K]) {
    setEditingSlide((current) => current ? { ...current, [key]: value } : current);
  }

  async function handleDeleteSlide(slideId: string) {
    const saved = await saveSlidesToServer(slides.filter((slide) => slide.id !== slideId));
    if (saved && editingSlide?.id === slideId) setEditingSlide(null);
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
  const editingSlidePreview = editingSlide
    ? editingSlide.type === 'youtube'
      ? extractYouTubeThumb(editingSlide.mediaUrl)
      : editingSlide.mediaUrl
    : null;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} lang={lang} data-hide-journey-floater="1" className="min-h-screen flex flex-col bg-[#F6F2E9] text-[#1C2820]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#1C2820]/95 backdrop-blur text-white border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#C0903C] transition"
              aria-label={t.openDrawerAria}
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
              className={`${isRtl ? 'text-right' : 'text-left'} min-w-0`}
            >
              <div className="font-extrabold text-sm sm:text-base truncate">{lang === 'ar' ? businessName : t.brandFallback}</div>
              <div className="text-[11px] text-[#F6F2E9]/75 truncate">{t.brandSubtitle}</div>
            </button>
          </div>
          <nav className="hidden lg:flex items-center gap-2 text-xs font-bold">
            <button type="button" onClick={() => setIntakeOpen(true)} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition">{t.navIntake}</button>
            <button type="button" onClick={() => setAdvisoryOpen(true)} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition">{t.navAdvisory}</button>
            <button type="button" onClick={() => setContractOpen(true)} className="px-3.5 py-2 rounded-xl bg-[#1E6B63] hover:opacity-95 text-white transition">{t.navContract}</button>
            {companyWaDigits && (
              <a
                href={`https://wa.me/${companyWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-[#16a34a] hover:opacity-95 text-white transition"
              >
                💬 {lang === 'ar' ? 'واتساب' : 'WhatsApp'}
              </a>
            )}
            {companyPhone && (
              <a
                href={`tel:${companyPhone}`}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
              >
                📞 {lang === 'ar' ? 'اتصال' : 'Call'}
              </a>
            )}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('siwify:install-app'))}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#E6C57B] transition"
            >
              📲 {lang === 'ar' ? 'التطبيق' : 'App'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                  navigator.share({
                    title: lang === 'ar' ? businessName : t.brandFallback,
                    text: t.brandSubtitle,
                    url: window.location.href,
                  }).catch(() => {});
                } else {
                  document.getElementById('belahdood-social-share')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#E6C57B] transition"
              title={lang === 'ar' ? 'مشاركة الرابط' : 'Share link'}
            >
              📤 {lang === 'ar' ? 'مشاركة' : 'Share'}
            </button>
            <button type="button" onClick={() => setAdminOpen(true)} className="px-3.5 py-2 rounded-xl bg-[#C0903C] hover:opacity-95 text-[#1C2820] font-extrabold transition">{t.navAdmin}</button>
            <div className="inline-flex items-center rounded-xl bg-white/10 p-0.5 border border-white/15" role="group" aria-label="Language switcher">
              {FARMAWI_LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => changeLang(opt.code)}
                  title={opt.label}
                  className={`px-2 py-1 rounded-lg text-[11px] font-extrabold transition ${
                    lang === opt.code ? 'bg-[#C0903C] text-[#1C2820]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </nav>
          <div className="flex lg:hidden items-center gap-1.5">
            {companyWaDigits && (
              <a
                href={`https://wa.me/${companyWaDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1.5 rounded-xl bg-[#16a34a] text-white text-xs font-extrabold"
                aria-label="WhatsApp"
              >
                💬
              </a>
            )}
            {companyPhone && (
              <a
                href={`tel:${companyPhone}`}
                className="px-2 py-1.5 rounded-xl bg-white/10 text-white text-xs font-extrabold"
                aria-label="Call"
              >
                📞
              </a>
            )}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('siwify:install-app'))}
              className="px-2 py-1.5 rounded-xl bg-white/10 text-[#E6C57B] text-xs font-extrabold"
              aria-label="Install App"
              title={lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}
            >
              📲
            </button>
            <div className="inline-flex items-center rounded-xl bg-white/10 p-0.5 border border-white/15" role="group" aria-label="Language switcher">
              {FARMAWI_LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => changeLang(opt.code)}
                  className={`px-1.5 py-1 rounded-lg text-[10px] font-extrabold transition ${
                    lang === opt.code ? 'bg-[#C0903C] text-[#1C2820]' : 'text-white/80'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                  navigator.share({
                    title: lang === 'ar' ? businessName : t.brandFallback,
                    text: t.brandSubtitle,
                    url: window.location.href,
                  }).catch(() => {});
                } else {
                  document.getElementById('belahdood-social-share')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className="px-2 py-1.5 rounded-xl bg-white/10 text-[#E6C57B] text-xs font-extrabold"
              aria-label="Share"
              title={lang === 'ar' ? 'مشاركة' : 'Share'}
            >
              📤
            </button>
            <button type="button" onClick={() => setAdminOpen(true)} className="px-2.5 py-1.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-extrabold">CPanel</button>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-5 left-5 z-[70] bg-[#1C2820] text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-xl border border-[#C0903C]/50">
          {toast}
        </div>
      )}

      {/* Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm">
          <aside className={`fixed top-0 ${isRtl ? 'right-0' : 'left-0'} h-full w-full max-w-sm bg-white text-[#1C2820] shadow-2xl flex flex-col`}>
            <div className="p-5 bg-[#1C2820] text-white flex items-center justify-between">
              <div>
                <div className="font-extrabold text-base">{t.drawerTitle} ({sectors.length})</div>
                <div className="text-[11px] text-[#F6F2E9]/75">{t.drawerSubtitle}</div>
              </div>
              <button type="button" onClick={() => setDrawerOpen(false)} className="p-2 rounded-xl bg-white/10">✕</button>
            </div>
            <div className="p-4 border-b border-[#E2D9C5] space-y-3">
              <input
                type="search"
                value={drawerSearch}
                onChange={(e) => setDrawerSearch(e.target.value)}
                placeholder={t.drawerSearch}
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
                {t.drawerBackAgri}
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
                  className={`w-full ${isRtl ? 'text-right' : 'text-left'} p-3.5 rounded-2xl border space-y-1 transition ${
                    activeSectorId === s.id
                      ? 'bg-[#1C2820] text-white border-[#1C2820]'
                      : 'bg-[#F6F2E9] hover:bg-[#E2D9C5]/60 border-[#E2D9C5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">{s.title}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${activeSectorId === s.id ? 'bg-[#C0903C] text-[#1C2820]' : 'bg-white border border-[#E2D9C5] text-[#1E6B63]'}`}>
                      {t.servicesCount(s.services.length)}
                    </span>
                  </div>
                  <div className={`text-[11px] ${activeSectorId === s.id ? 'text-white/80' : 'text-[#1C2820]/75'}`}>{s.subtitle}</div>
                </button>
              ))}
            </div>
            <div className="p-4 border-t border-[#E2D9C5] bg-[#F6F2E9] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-extrabold">siwify.com</span>
                <span className="px-2 py-0.5 rounded-full bg-[#E3F2F0] text-[#1E6B63] text-[10px] font-bold">{t.partnerBadge}</span>
              </div>
              <p className="text-[#1C2820]/80 leading-relaxed">{t.partnerDesc}</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 space-y-8">
        {!activeUnit ? (
          <section className="space-y-7">
            {/* SiWiFy AdvancedHeroCarousel (YouTube + Agricultural Services) */}
            {displaySlides.length > 0 && (
              <div className="rounded-3xl overflow-hidden shadow-lg border border-[#E2D9C5] bg-[#1C2820]">
                <AdvancedHeroCarousel
                  slides={displaySlides}
                  carouselName={t.carouselName}
                  autoPlayInterval={7000}
                  showIndicators
                  showArrows
                  showProgress
                  height="clamp(360px, 48vw, 520px)"
                  blocksRtl={isRtl}
                  blocksAr={lang === 'ar'}
                  blocksAccent="#C0903C"
                  onSectionNavigate={handleSlideCtaNavigate}
                  visualSettings={{
                    titleColor: '#FFFFFF',
                    contentAlign: isRtl ? 'right' : 'left',
                    watermarkText: lang === 'ar' ? 'بلا حدود • siwify.com' : 'Belahdood • siwify.com',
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
                    <span>{t.heroBadgeLeft}</span>
                    <span className="text-white/40">|</span>
                    <span className="text-[#F6F2E9]">{t.heroBadgeRight}</span>
                  </div>
                  <h1 className="font-extrabold text-2xl sm:text-4xl leading-tight">
                    {t.heroTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#F6F2E9]/85 leading-relaxed max-w-2xl">
                    {t.heroDesc}
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button type="button" onClick={() => setIntakeOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-extrabold shadow-sm hover:opacity-95 transition">{t.heroBtnIntake}</button>
                    <button type="button" onClick={() => setAdvisoryOpen(true)} className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition">{t.heroBtnAdvisory}</button>
                    <button type="button" onClick={() => setContractOpen(true)} className="px-4 py-2.5 rounded-xl bg-[#1E6B63] hover:opacity-95 text-white text-xs font-bold transition">{t.heroBtnContract}</button>
                    <button type="button" onClick={() => setDrawerOpen(true)} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[#F6F2E9] text-xs font-bold border border-white/15 transition">{t.heroBtnSectors(sectors.length)}</button>
                  </div>
                </div>
                <div className="lg:col-span-4 grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">{t.kpiTotal}</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{stats.total}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">{t.kpiRec}</div>
                    <div className="text-2xl font-extrabold text-[#C0903C] mt-1">{stats.recommended}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">{t.kpiManaged}</div>
                    <div className="text-2xl font-extrabold text-white mt-1">{stats.managed}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/10 border border-white/10">
                    <div className="text-[11px] text-[#F6F2E9]/70">{t.kpiSub}</div>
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
                  placeholder={t.filterSearchPlaceholder}
                  className="lg:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                />
                <select value={filterLandForm} onChange={(e) => setFilterLandForm(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="">{t.filterAllLand}</option>
                  {LAND_FORM_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{LAND_FORM_LABELS[lang][o.value] || o.label}</option>
                  ))}
                </select>
                <select value={filterLegal} onChange={(e) => setFilterLegal(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="">{t.filterAllLegal}</option>
                  {LEGAL_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{LEGAL_LABELS[lang][o.value] || o.label}</option>
                  ))}
                </select>
                <select value={filterListingType} onChange={(e) => setFilterListingType(e.target.value)} className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="">{t.filterAllListing}</option>
                  <option value="managed">{t.listingManaged}</option>
                  <option value="subscription">{t.listingSubscription}</option>
                </select>
                <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-bold cursor-pointer">
                  <input type="checkbox" checked={filterRecommendedOnly} onChange={(e) => setFilterRecommendedOnly(e.target.checked)} />
                  <span>{t.recommendedOnly}</span>
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C2820]/75">
                <div className="font-bold">{t.showingUnits(filteredUnits.length, units.length)}</div>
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
                  {t.resetFilters}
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
                    <div className={`absolute top-3 ${isRtl ? 'right-3' : 'left-3'} flex flex-wrap gap-1.5`}>
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${u.listingType === 'subscription' ? 'bg-[#1E6B63] text-white' : 'bg-[#1C2820]/90 text-white'}`}>
                        {u.listingType === 'subscription' ? t.listingSubscription : t.listingManaged}
                      </span>
                      {u.isRecommended && (
                        <span className="px-3 py-1 rounded-full bg-[#C0903C] text-[#1C2820] text-[11px] font-extrabold shadow-sm">{t.recommendedBadge}</span>
                      )}
                    </div>
                    <div className={`absolute bottom-3 ${isRtl ? 'right-3' : 'left-3'} px-2.5 py-1 rounded-lg bg-black/60 text-white text-[11px] font-bold`}>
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
                          <span className="text-[#1C2820]/60">{t.natureLabel} </span>
                          <span className="font-bold">{LAND_FORM_LABELS[lang][u.landForm] || u.landFormLabel}</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]/80">
                          <span className="text-[#1C2820]/60">{t.legalLabel} </span>
                          <span className="font-bold">{LEGAL_LABELS[lang][u.legalStatus] || u.legalStatusLabel}</span>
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
                        {t.openMiniSite}
                      </button>
                      <span className="font-mono text-[11px] text-[#1C2820]/60 truncate">#unit/{u.slug}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Investment Simulator & Asset Comparison */}
            <FarmawiInvestmentSimulator
              lang={lang}
              onRequestAdvisory={(vision) => {
                setAdvisoryPrefill(vision);
                setAdvisoryOpen(true);
              }}
            />

            {/* Integrated Agricultural Advisory Article, Per-Service Carousels & Registration */}
            <FarmawiAdvisoryShowcase
              lang={lang}
              businessId={businessId}
              defaultSlug=""
            />

            {/* Multi-Template Brokerage Contracts, Percentage/Terms, Unit Media Upload & Execution */}
            <FarmawiBrokerageContractsSection lang={lang} businessId={businessId} />

            {/* Social Media Share Bar (PC & Mobile) */}
            <div id="belahdood-social-share">
              <SocialShareBar
                ar={lang === 'ar'}
                title={lang === 'ar' ? businessName : t.brandFallback}
                subtitle={t.brandSubtitle}
                path={`/${businessSlug}`}
              />
            </div>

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
                        {t.browseSiwify}
                      </a>
                    )}
                    <button type="button" onClick={() => setActiveSectorId(null)} className="px-4 py-2 rounded-xl bg-[#1C2820] text-white text-xs font-bold">
                      {t.backToAgri}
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
                          setAdvisoryPrefill(`${activeSector.title}: ${srv.name}`);
                          setAdvisoryOpen(true);
                        }}
                        className="self-start px-3.5 py-1.5 rounded-xl bg-[#1E6B63] text-white font-bold hover:opacity-95 transition"
                      >
                        {t.requestService}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {blogs.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E2D9C5] p-6 space-y-4 shadow-sm">
                <h2 className="font-extrabold text-xl">{t.blogHeading}</h2>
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
                {t.backToAllUnits}
              </button>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1.5 rounded-xl bg-[#F6F2E9] font-mono text-[#1C2820]/80">#unit/{activeUnit.slug}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareUrl);
                    notify(t.linkCopied);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-bold"
                >
                  {t.copyUnitLink}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${activeUnit.title} - ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                >
                  {t.shareWhatsapp}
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
                  <button type="button" onClick={() => setLightboxOpen(true)} className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-white/90 text-[#1C2820] text-xs font-bold">{t.zoomLightbox}</button>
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
                    {activeUnit.listingType === 'subscription' ? t.listingSubscription : t.listingManaged}
                  </span>
                  {activeUnit.isRecommended && (
                    <span className="px-3 py-1 rounded-full bg-[#C0903C] text-[#1C2820] text-xs font-extrabold">{t.recommendedBadge}</span>
                  )}
                </div>
                <h2 className="font-extrabold text-2xl leading-snug">{activeUnit.title}</h2>
                <p className="text-sm text-[#1C2820]/75">{activeUnit.location}</p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">{t.specNature}</div>
                    <div className="font-bold mt-0.5">{LAND_FORM_LABELS[lang][activeUnit.landForm] || activeUnit.landFormLabel}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">{t.specLegal}</div>
                    <div className="font-bold mt-0.5">{LEGAL_LABELS[lang][activeUnit.legalStatus] || activeUnit.legalStatusLabel}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">{t.specStatus}</div>
                    <div className="font-bold mt-0.5">{activeUnit.statusLabel}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[#1C2820]/60">{t.specSoil}</div>
                    <div className="font-bold mt-0.5 truncate">{activeUnit.soilType || 'Siwa'}</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{t.compareTitle}</span>
                    <div className="inline-flex rounded-xl bg-white p-1 border border-[#E2D9C5] text-xs font-bold">
                      <button type="button" onClick={() => setComparisonMode('current')} className={`px-3 py-1 rounded-lg ${comparisonMode === 'current' ? 'bg-[#1C2820] text-white' : 'text-[#1C2820]'}`}>{t.modeCurrent}</button>
                      <button type="button" onClick={() => setComparisonMode('vision')} className={`px-3 py-1 rounded-lg ${comparisonMode === 'vision' ? 'bg-[#1C2820] text-white' : 'text-[#1C2820]'}`}>{t.modeVision}</button>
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
                      <div className="font-extrabold text-sm text-[#1E6B63]">{t.subOpenTitle}</div>
                      {activeUnit.showCoordinates && activeUnit.coordinates && (
                        <div className="text-xs font-mono">{t.coordsLabel} {activeUnit.coordinates}</div>
                      )}
                      {activeUnit.showContactButton && activeUnit.contactPhone && (() => {
                        const cleanDigits = String(activeUnit.contactPhone).replace(/[^\d]/g, '');
                        const waNum = cleanDigits.startsWith('00')
                          ? cleanDigits.slice(2)
                          : cleanDigits.startsWith('0')
                            ? `2${cleanDigits}`
                            : cleanDigits;
                        return (
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={`https://wa.me/${waNum}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16a34a] text-white text-xs font-bold"
                            >
                              {t.contactDirect}
                            </a>
                            <a
                              href={`tel:${activeUnit.contactPhone}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1C2820] text-[#E6C57B] text-xs font-bold"
                            >
                              📞 {lang === 'ar' ? 'اتصال مباشر' : 'Call'}
                            </a>
                          </div>
                        );
                      })()}
                      <p className="text-[11px] text-[#1C2820]/70">{t.subDisclaimer}</p>
                    </>
                  ) : unlockedCoords[activeUnit.slug] ? (
                    <div className="space-y-1.5 text-xs">
                      <div className="font-extrabold text-[#1E6B63]">{t.otkUnlockedTitle}</div>
                      <div className="font-mono">{t.coordsLabel} {unlockedCoords[activeUnit.slug]}</div>
                    </div>
                  ) : (
                    <>
                      <div className="font-extrabold text-sm">{t.otkTitle}</div>
                      <p className="text-xs text-[#1C2820]/80">{t.otkDesc}</p>
                      <div className="flex gap-2">
                        <input type="text" value={otkInput} onChange={(e) => setOtkInput(e.target.value)} placeholder="OTK-XXXX-XXXX" className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] text-xs font-mono" />
                        <button type="button" onClick={handleOtkVerify} className="px-3.5 py-2 rounded-xl bg-[#1C2820] text-white text-xs font-bold">{t.verifyBtn}</button>
                      </div>
                      {otkError && <div className="text-xs font-bold text-red-700">{otkError}</div>}
                      <div className="flex flex-wrap gap-2 text-xs">
                        <button type="button" onClick={() => setAdvisoryOpen(true)} className="px-3 py-1.5 rounded-xl bg-[#C0903C] text-[#1C2820] font-bold">{t.otkPath1}</button>
                        <button type="button" onClick={() => setIntakeOpen(true)} className="px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C5] font-bold">{t.otkPath2}</button>
                        <button type="button" onClick={() => setContractOpen(true)} className="px-3 py-1.5 rounded-xl bg-[#1E6B63] text-white font-bold">{t.otkPath3}</button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <section className="bg-white rounded-3xl border border-[#E2D9C5] p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2D9C5] pb-4">
                <div>
                  <div className="text-xs font-bold text-[#1E6B63]">{t.postGenSub}</div>
                  <h3 className="font-extrabold text-xl">{t.postGenTitle}</h3>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <button type="button" onClick={() => setPostTpl('whatsapp')} className={`px-3.5 py-2 rounded-xl ${postTpl === 'whatsapp' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9] border border-[#E2D9C5]'}`}>{t.tplWhatsapp}</button>
                  <button type="button" onClick={() => setPostTpl('facebook')} className={`px-3.5 py-2 rounded-xl ${postTpl === 'facebook' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9] border border-[#E2D9C5]'}`}>{t.tplFacebook}</button>
                  <button type="button" onClick={() => setPostTpl('social')} className={`px-3.5 py-2 rounded-xl ${postTpl === 'social' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9] border border-[#E2D9C5]'}`}>{t.tplSocial}</button>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6 space-y-3">
                  <textarea readOnly rows={7} value={generatedPost} className="w-full p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs leading-relaxed" />
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(generatedPost); notify(t.postCopied); }} className="px-4 py-2.5 rounded-xl bg-[#1C2820] text-white text-xs font-bold">{t.copyPost}</button>
                    <button type="button" onClick={() => { if (!canvasRef.current) return; const a = document.createElement('a'); a.download = `${activeUnit.slug}-share.png`; a.href = canvasRef.current.toDataURL('image/png'); a.click(); }} className="px-4 py-2.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-bold">{t.downloadPng}</button>
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs font-bold cursor-pointer">
                      <input type="checkbox" checked={includeSiwifyCredit} onChange={(e) => setIncludeSiwifyCredit(e.target.checked)} />
                      {t.includeSiwify}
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
            <div className="font-extrabold text-sm text-white">{lang === 'ar' ? businessName : t.brandFallback}</div>
            <div className="text-[#F6F2E9]/75">{t.footerSub}</div>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 space-y-2">
            <div className="font-bold text-[#C0903C]">{t.footerPartner}</div>
            <div className="text-[#F6F2E9]/80">{t.footerPartnerDesc}</div>
            {(companyWaDigits || companyPhone) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {companyWaDigits && (
                  <a href={`https://wa.me/${companyWaDigits}`} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-xl bg-[#16a34a] text-white font-bold">
                    💬 {lang === 'ar' ? 'واتساب الشركة' : 'Company WhatsApp'}
                  </a>
                )}
                {companyPhone && (
                  <a href={`tel:${companyPhone}`} className="px-3 py-1.5 rounded-xl bg-white/15 text-white font-bold">
                    📞 {companyPhone}
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </footer>

      {lightboxOpen && activeUnit && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full bg-[#1C2820] rounded-3xl p-4 border border-white/15">
            <button type="button" onClick={() => setLightboxOpen(false)} className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-xl bg-white text-[#1C2820] text-xs font-bold">{t.closeBtn}</button>
            <img src={activeUnit.media[carouselIdx]?.src} alt={activeUnit.media[carouselIdx]?.label} className="w-full max-h-[78vh] object-contain rounded-2xl mx-auto" />
            <div className="text-center text-xs text-[#F6F2E9] mt-3">{activeUnit.media[carouselIdx]?.label}</div>
          </div>
        </div>
      )}

      {intakeOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-7 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto overflow-x-hidden">
            <div className="flex items-center justify-between border-b border-[#E2D9C5] pb-3">
              <h3 className="font-extrabold text-lg">{t.intakeTitle}</h3>
              <button type="button" onClick={() => setIntakeOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
            </div>
            <form onSubmit={handleIntakeSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input name="ownerName" required placeholder={t.intakeOwner} className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <input name="phone" required placeholder={t.intakePhone} className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <input name="location" required placeholder={t.intakeLocation} className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <input name="area" required placeholder={t.intakeArea} className="px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
                <select name="listingType" className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  <option value="managed">{t.listingManaged}</option>
                  <option value="subscription">{t.listingSubscription}</option>
                </select>
                <select name="legalStatus" className="px-3 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]">
                  {LEGAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{LEGAL_LABELS[lang][o.value] || o.label}</option>)}
                </select>
              </div>
              <textarea name="notes" rows={3} placeholder={t.intakeNotes} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">{t.intakeSubmit}</button>
              {intakeMsg && <div className="font-bold text-[#1E6B63]">{intakeMsg}</div>}
            </form>
          </div>
        </div>
      )}

      {advisoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 space-y-4 shadow-2xl overflow-x-hidden">
            <div className="flex items-center justify-between border-b border-[#E2D9C5] pb-3">
              <h3 className="font-extrabold text-lg">{t.advisoryTitle}</h3>
              <button type="button" onClick={() => setAdvisoryOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
            </div>
            <form onSubmit={handleAdvisorySubmit} className="space-y-3 text-xs">
              <input name="clientName" required placeholder={t.advisoryName} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <input name="contact" required placeholder={t.advisoryContact} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <input name="unitSlug" defaultValue={activeUnit?.slug || ''} placeholder={t.advisorySlug} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-mono" />
              <textarea name="vision" required rows={4} defaultValue={advisoryPrefill} key={advisoryPrefill} placeholder={t.advisoryVision} className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]" />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">{t.advisorySubmit}</button>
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
                <h3 className="font-extrabold text-lg">{t.contractTitle}</h3>
                <p className="text-[11px] text-[#1C2820]/70">{t.contractSub}</p>
              </div>
              <button type="button" onClick={() => setContractOpen(false)} className="p-2 rounded-xl bg-[#F6F2E9] text-xs font-bold">✕</button>
            </div>
            {!contractUnlocked ? (
              <div className="space-y-3 text-xs">
                <div className="flex gap-2">
                  <input type="text" value={contractCode} onChange={(e) => setContractCode(e.target.value)} placeholder="CONTR-2026" className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-mono" />
                  <button type="button" onClick={handleContractUnlock} className="px-4 py-2.5 rounded-xl bg-[#1E6B63] text-white font-bold">{t.contractEnter}</button>
                </div>
                {contractGateErr && <div className="text-red-700 font-bold">{contractGateErr}</div>}
              </div>
            ) : (
              <div className="space-y-4 text-xs border border-[#E2D9C5] rounded-2xl p-5 bg-[#F6F2E9]/40">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-base">{t.contractDraftTitle}</div>
                  <span className="font-mono font-bold text-[#1E6B63]">{contractCode.toUpperCase()}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1">
                    <span>{t.contractDealValue}</span>
                    <input type="number" value={dealValue} onChange={(e) => setDealValue(Number(e.target.value || 0))} className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                  </label>
                  <label className="space-y-1">
                    <span>{t.contractCommRate}</span>
                    <input type="number" step="0.5" value={commissionRate} onChange={(e) => setCommissionRate(Number(e.target.value || 0))} className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                  </label>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E2D9C5] font-bold">
                  {t.contractEstComm} <span className="font-mono text-[#1E6B63]">{((dealValue * commissionRate) / 100).toLocaleString(t.localeNum)} {t.currency}</span>
                </div>
                <p className="leading-relaxed text-[#1C2820]/85">{t.contractClause}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleContractSave} className="px-4 py-2 rounded-xl bg-[#1C2820] text-white font-bold">{t.contractSave}</button>
                  <button type="button" onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-[#C0903C] text-[#1C2820] font-bold">{t.printBtn}</button>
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
                <h3 className="font-extrabold text-xl">{t.cpanelTitle}</h3>
              </div>
              <div className="flex items-center gap-2">
                {adminUnlocked && (
                  <button type="button" onClick={exportBackupJson} className="px-3.5 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-xs font-bold">
                    {t.exportJson}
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
                <div className="font-bold text-center text-sm">{t.adminPinPrompt}</div>
                <input type="password" value={adminPin} onChange={(e) => setAdminPin(e.target.value)} placeholder={t.adminPinPlaceholder} className="w-full px-4 py-2.5 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] text-center font-mono" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1C2820] text-white font-bold">{t.adminLoginBtn}</button>
                {adminGateErr && <div className="text-center text-red-700 font-bold">{adminGateErr}</div>}
              </form>
            ) : (
              <div className="space-y-5 text-xs">
                {/* CPanel KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#1C2820] text-white">
                    <div className="text-[11px] text-white/70">{t.kpiAdminUnits}</div>
                    <div className="text-xl font-extrabold mt-0.5">{units.length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">{t.kpiAdminRec}</div>
                    <div className="text-xl font-extrabold text-[#C0903C] mt-0.5">{stats.recommended}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">{t.kpiAdminPending}</div>
                    <div className="text-xl font-extrabold mt-0.5">{adminRequests.filter((r) => r.status === 'pending_review').length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">{t.kpiAdminOtk}</div>
                    <div className="text-xl font-extrabold text-[#1E6B63] mt-0.5">{adminOtks.filter((t) => t.status === 'active').length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5]">
                    <div className="text-[11px] text-[#1C2820]/65">{t.kpiAdminContracts}</div>
                    <div className="text-xl font-extrabold mt-0.5">{adminContracts.length}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#E3F2F0] border border-[#1E6B63]/20">
                    <div className="text-[11px] text-[#1E6B63]">{t.kpiAdminRecovery}</div>
                    <div className="text-lg font-extrabold text-[#1E6B63] mt-0.5">{totalRecoveryEgp.toLocaleString(t.localeNum)} {t.currency}</div>
                  </div>
                </div>

                {/* Company Direct Phone & WhatsApp Settings */}
                <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] flex flex-wrap items-end gap-3">
                  <label className="flex-1 min-w-[180px] space-y-1">
                    <span className="font-bold text-[#1C2820]">{lang === 'ar' ? 'رقم الاتصال المباشر للشركة' : 'Company Direct Call Phone'}</span>
                    <input value={companyPhone} onChange={(e) => setCompanyPhone(e.target.value)} placeholder="010xxxxxxxx" className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                  </label>
                  <label className="flex-1 min-w-[180px] space-y-1">
                    <span className="font-bold text-[#1C2820]">{lang === 'ar' ? 'رقم واتساب الشركة' : 'Company WhatsApp Number'}</span>
                    <input value={companyWhatsapp} onChange={(e) => setCompanyWhatsapp(e.target.value)} placeholder="2010xxxxxxxx" className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                  </label>
                  <button
                    type="button"
                    disabled={savingContact}
                    onClick={async () => {
                      setSavingContact(true);
                      try {
                        const res = await fetch('/api/farmawi/contact', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json', 'x-farmawi-pin': adminPin },
                          body: JSON.stringify({ businessId, phone: companyPhone, whatsapp: companyWhatsapp }),
                        });
                        if (res.ok) notify(lang === 'ar' ? 'تم حفظ رقم الاتصال والواتساب' : 'Company contact saved');
                      } finally {
                        setSavingContact(false);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-[#1E6B63] text-white font-bold"
                  >
                    {savingContact ? '...' : (lang === 'ar' ? 'حفظ أرقام التواصل' : 'Save Contact')}
                  </button>
                </div>

                {/* CPanel Tabs */}
                <div className="flex flex-wrap gap-2 border-b border-[#E2D9C5] pb-3 font-bold">
                  <button type="button" onClick={() => setAdminTab('units')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'units' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>{t.tabUnits} ({units.length})</button>
                  <button type="button" onClick={() => setAdminTab('slides')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'slides' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>{t.tabSlides} ({slides.length})</button>
                  <button type="button" onClick={() => setAdminTab('intake')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'intake' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>{t.tabRequests} ({adminRequests.length})</button>
                  <button type="button" onClick={() => setAdminTab('otk')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'otk' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>{t.tabOtk} ({adminOtks.length})</button>
                  <button type="button" onClick={() => setAdminTab('contracts')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'contracts' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>{t.tabContracts} ({adminContracts.length})</button>
                  <button type="button" onClick={() => setAdminTab('recovery')} className={`px-3.5 py-2 rounded-xl ${adminTab === 'recovery' ? 'bg-[#1C2820] text-white' : 'bg-[#F6F2E9]'}`}>{t.tabRecovery}</button>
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
                      <div className="border-t border-[#E2D9C5] pt-3 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-extrabold">
                            {lang === 'ar' ? `صور الكاروسيل (${editUnit.media.length})` : lang === 'nl' ? `Carrouselfoto’s (${editUnit.media.length})` : `Carousel Photos (${editUnit.media.length})`}
                          </div>
                          <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1E6B63] text-white font-bold cursor-pointer hover:opacity-95 transition ${uploadingUnitMedia ? 'opacity-60 pointer-events-none' : ''}`}>
                            <span>
                              {uploadingUnitMedia
                                ? (lang === 'ar' ? 'جارٍ الرفع...' : lang === 'nl' ? 'Uploaden...' : 'Uploading...')
                                : (lang === 'ar' ? '📷 رفع من الهاتف / الجهاز' : lang === 'nl' ? '📷 Uploaden vanaf apparaat' : '📷 Upload from Mobile / Device')}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleUnitMediaFiles}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* Thumbnail Preview Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {editUnit.media.map((m, idx) => (
                            <div key={`${m.src}-${idx}`} className="bg-white rounded-xl border border-[#E2D9C5] overflow-hidden flex flex-col">
                              <div className="relative aspect-[16/10] bg-[#1C2820]">
                                <img src={m.src} alt={m.label} className="w-full h-full object-cover" />
                                {idx === 0 && (
                                  <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#C0903C] text-[#1C2820] text-[10px] font-extrabold">
                                    {lang === 'ar' ? 'الرئيسية' : lang === 'nl' ? 'Omslag' : 'Cover'}
                                  </span>
                                )}
                              </div>
                              <div className="p-2 space-y-1.5">
                                <div className="text-[11px] font-bold truncate" title={m.label}>{m.label}</div>
                                <div className="flex items-center justify-between gap-1 text-[10px]">
                                  {idx > 0 ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const next = [...editUnit.media];
                                        const [item] = next.splice(idx, 1);
                                        next.unshift(item);
                                        setEditUnit({ ...editUnit, media: next });
                                      }}
                                      className="px-2 py-0.5 rounded-lg bg-[#F6F2E9] text-[#1E6B63] font-bold"
                                    >
                                      {lang === 'ar' ? 'تعيين كرئيسية' : lang === 'nl' ? 'Als omslag' : 'Set cover'}
                                    </button>
                                  ) : (
                                    <span className="text-[#1C2820]/50 font-mono">#{idx + 1}</span>
                                  )}
                                  {editUnit.media.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => setEditUnit({ ...editUnit, media: editUnit.media.filter((_, i) => i !== idx) })}
                                      className="px-2 py-0.5 rounded-lg bg-red-100 text-red-800 font-bold"
                                    >
                                      {lang === 'ar' ? 'حذف' : lang === 'nl' ? 'Verwijder' : 'Delete'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Optional URL Add + Live Preview */}
                        <div className="flex flex-wrap gap-2">
                          <input value={newMediaLabel} onChange={(e) => setNewMediaLabel(e.target.value)} placeholder={lang === 'ar' ? 'وصف الصورة' : lang === 'nl' ? 'Bijschrift' : 'Photo label'} className="px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C5]" />
                          <input value={newMediaUrl} onChange={(e) => setNewMediaUrl(e.target.value)} placeholder={lang === 'ar' ? 'أو الصق رابط الصورة https://...' : 'Or paste image URL https://...'} className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-[#E2D9C5] font-mono" />
                          <button
                            type="button"
                            onClick={() => {
                              if (!newMediaUrl.trim()) return;
                              setEditUnit({
                                ...editUnit,
                                media: [...editUnit.media, { label: newMediaLabel.trim() || (lang === 'ar' ? 'صورة' : 'Image'), src: newMediaUrl.trim() }],
                              });
                              setNewMediaLabel('');
                              setNewMediaUrl('');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[#1C2820] text-white font-bold"
                          >
                            {lang === 'ar' ? '+ إضافة رابط' : '+ Add URL'}
                          </button>
                        </div>
                        {newMediaUrl.trim() && (
                          <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-[#E2D9C5]">
                            <img src={newMediaUrl.trim()} alt="Preview" className="w-20 h-14 object-cover rounded-lg bg-[#F6F2E9]" />
                            <div className="text-[11px] text-[#1C2820]/70">
                              {lang === 'ar' ? 'معاينة الصورة قبل الإضافة' : lang === 'nl' ? 'Voorbeeld vóór toevoegen' : 'Live preview before adding'}
                            </div>
                          </div>
                        )}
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
                            <option value="unverified">{VERIFICATION_STATUS_LABELS[lang].unverified}</option>
                            <option value="pending_review">{VERIFICATION_STATUS_LABELS[lang].pending_review}</option>
                            <option value="verified">{VERIFICATION_STATUS_LABELS[lang].verified}</option>
                            <option value="suspended">{VERIFICATION_STATUS_LABELS[lang].suspended}</option>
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
                              <span>{CHECK_LABELS_I18N[lang][c.key] || c.label}</span>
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
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-extrabold text-sm">
                          {lang === 'ar' ? 'إضافة شريحة جديدة (فيديو يوتيوب أو صورة)' : lang === 'nl' ? 'Nieuwe dia toevoegen (YouTube of afbeelding)' : 'Add New Slide (YouTube or Image)'}
                        </div>
                        <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C2820] text-white text-xs font-bold cursor-pointer hover:opacity-95 transition ${uploadingSlideImage ? 'opacity-60 pointer-events-none' : ''}`}>
                          <span>
                            {uploadingSlideImage
                              ? (lang === 'ar' ? 'جارٍ الرفع...' : lang === 'nl' ? 'Uploaden...' : 'Uploading...')
                              : (lang === 'ar' ? '📷 رفع صورة من الهاتف / الجهاز' : lang === 'nl' ? '📷 Afbeelding uploaden' : '📷 Upload Image from Device')}
                          </span>
                          <input type="file" accept="image/*" onChange={handleSlideImageFile} className="hidden" />
                        </label>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select value={newSlideType} onChange={(e) => setNewSlideType(e.target.value as 'youtube' | 'image')} className="px-3 py-2 rounded-xl bg-white border border-[#E2D9C5]">
                          <option value="youtube">فيديو يوتيوب (YouTube)</option>
                          <option value="image">صورة (Image URL / Upload)</option>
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
                      {newSlideUrl.trim() && (
                        <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-[#E2D9C5]">
                          <img
                            src={newSlideType === 'youtube' ? (extractYouTubeThumb(newSlideUrl) || '') : newSlideUrl.trim()}
                            alt="Slide preview"
                            className="w-28 h-16 object-cover rounded-lg bg-[#1C2820]"
                          />
                          <div className="text-[11px] space-y-0.5 min-w-0">
                            <div className="font-bold truncate">{newSlideTitle || (lang === 'ar' ? 'معاينة الشريحة' : 'Slide preview')}</div>
                            <div className="text-[#1C2820]/65 font-mono truncate">{newSlideUrl.trim()}</div>
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        disabled={savingSlides}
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
                          const saved = await saveSlidesToServer([created, ...slides]);
                          if (!saved) return;
                          setNewSlideUrl('');
                          setNewSlideTitle('');
                          setNewSlideSubtitle('');
                          setNewSlideCaption('');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1E6B63] text-white font-bold disabled:opacity-50"
                      >
                        {savingSlides ? 'جارٍ الحفظ...' : '+ إضافة وحفظ الشريحة'}
                      </button>
                    </div>

                    {editingSlide && (
                      <section className="p-4 rounded-2xl bg-white border border-[#C0903C]/60 space-y-4">
                        <div className="font-extrabold text-sm">تعديل الشريحة {editingSlide.id}</div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="space-y-1">
                              <span className="font-bold">نوع الوسيط</span>
                              <select
                                value={editingSlide.type}
                                onChange={(e) => updateEditingSlide('type', e.target.value as FarmawiSlideItem['type'])}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                              >
                                <option value="image">صورة</option>
                                <option value="youtube">فيديو يوتيوب</option>
                              </select>
                            </label>
                            <label className="space-y-1">
                              <span className="font-bold">رابط الصورة أو الفيديو</span>
                              <input
                                value={editingSlide.mediaUrl}
                                onChange={(e) => updateEditingSlide('mediaUrl', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-mono"
                              />
                            </label>
                            <label className="space-y-1 sm:col-span-2">
                              <span className="font-bold">العنوان</span>
                              <input
                                value={editingSlide.title}
                                onChange={(e) => updateEditingSlide('title', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                              />
                            </label>
                            <label className="space-y-1 sm:col-span-2">
                              <span className="font-bold">الوصف</span>
                              <textarea
                                value={editingSlide.subtitle}
                                onChange={(e) => updateEditingSlide('subtitle', e.target.value)}
                                rows={3}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="font-bold">الشارة العلوية</span>
                              <input
                                value={editingSlide.caption || ''}
                                onChange={(e) => updateEditingSlide('caption', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="font-bold">نص الزر</span>
                              <input
                                value={editingSlide.ctaText || ''}
                                onChange={(e) => updateEditingSlide('ctaText', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="font-bold">رابط الزر</span>
                              <input
                                value={editingSlide.ctaLink || ''}
                                onChange={(e) => updateEditingSlide('ctaLink', e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-mono"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="font-bold">حركة الشريحة</span>
                              <select
                                value={editingSlide.animation || 'fade'}
                                onChange={(e) => updateEditingSlide('animation', e.target.value as FarmawiSlideItem['animation'])}
                                className="w-full px-3 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5]"
                              >
                                <option value="fade">تلاشي</option>
                                <option value="zoom">تكبير</option>
                                <option value="slide">انزلاق</option>
                                <option value="kenburns">حركة الصورة</option>
                              </select>
                            </label>
                            <label className="space-y-1 sm:col-span-2">
                              <span className="font-bold">شفافية الطبقة: {Math.round((editingSlide.overlayOpacity ?? 0.45) * 100)}%</span>
                              <input
                                type="range"
                                min="0"
                                max="0.9"
                                step="0.05"
                                value={editingSlide.overlayOpacity ?? 0.45}
                                onChange={(e) => updateEditingSlide('overlayOpacity', Number(e.target.value))}
                                className="w-full"
                              />
                            </label>
                            {editingSlide.type === 'image' && (
                              <label className="sm:col-span-2 inline-flex items-center justify-center px-3 py-2 rounded-xl bg-[#1C2820] text-white font-bold cursor-pointer">
                                {uploadingSlideImage ? 'جارٍ رفع الصورة...' : 'رفع صورة بديلة'}
                                <input type="file" accept="image/*" onChange={handleExistingSlideImageFile} className="hidden" />
                              </label>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div className="font-extrabold">معاينة مباشرة</div>
                            <div className="relative min-h-[250px] overflow-hidden rounded-2xl bg-[#1C2820] text-white">
                              {editingSlidePreview && (
                                <img
                                  src={editingSlidePreview}
                                  alt={editingSlide.title || 'معاينة الشريحة'}
                                  className="absolute inset-0 h-full w-full object-cover"
                                />
                              )}
                              <div
                                className="absolute inset-0"
                                style={{
                                  backgroundColor: `rgba(28,40,32,${Math.min(0.9, Math.max(0, editingSlide.overlayOpacity ?? 0.45))})`,
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#1C2820]/90 via-transparent to-[#1C2820]/20" />
                              <div className="relative flex min-h-[250px] flex-col justify-end gap-2 p-5">
                                {editingSlide.caption && <div className="text-xs font-bold text-[#E6C57B]">{editingSlide.caption}</div>}
                                <div className="text-xl font-extrabold">{editingSlide.title || 'عنوان الشريحة'}</div>
                                <div className="text-sm text-white/85">{editingSlide.subtitle || 'وصف الشريحة'}</div>
                                {editingSlide.ctaText && (
                                  <span className="mt-1 w-fit rounded-xl bg-[#C0903C] px-3 py-2 text-xs font-extrabold text-[#1C2820]">
                                    {editingSlide.ctaText}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-[11px] text-[#1C2820]/65 break-all">{editingSlide.ctaLink}</div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={savingSlides || uploadingSlideImage}
                            onClick={async () => {
                              const nextSlides = slides.map((slide) =>
                                slide.id === editingSlide.id ? editingSlide : slide
                              );
                              if (await saveSlidesToServer(nextSlides)) setEditingSlide(null);
                            }}
                            className="px-4 py-2 rounded-xl bg-[#1E6B63] text-white font-bold disabled:opacity-50"
                          >
                            {savingSlides ? 'جارٍ الحفظ...' : 'حفظ التعديلات'}
                          </button>
                          <button
                            type="button"
                            disabled={savingSlides}
                            onClick={() => setEditingSlide(null)}
                            className="px-4 py-2 rounded-xl bg-[#F6F2E9] border border-[#E2D9C5] font-bold disabled:opacity-50"
                          >
                            إلغاء
                          </button>
                        </div>
                      </section>
                    )}

                    <div className="space-y-2">
                      {slides.length === 0 && (
                        <div className="rounded-2xl bg-[#F6F2E9] p-4 text-sm">لا توجد شرائح حالياً. أضف شريحة جديدة للبدء.</div>
                      )}
                      {slides.map((s) => {
                        const thumb = s.type === 'youtube' ? extractYouTubeThumb(s.mediaUrl) : s.mediaUrl;
                        return (
                          <div key={s.id} className="p-3 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] flex items-center gap-3">
                            {thumb && (
                              <img src={thumb} alt={s.title} className="w-24 h-14 object-cover rounded-xl bg-[#1C2820] shrink-0" />
                            )}
                            <div className="space-y-0.5 min-w-0 flex-1">
                              <div className="font-bold truncate">
                                [{s.type === 'youtube' ? 'YouTube' : 'Image'}] {s.title}
                              </div>
                              <div className="text-[11px] text-[#1C2820]/70 truncate font-mono">{s.mediaUrl}</div>
                            </div>
                            <button
                              type="button"
                              disabled={savingSlides}
                              onClick={() => setEditingSlide({ ...s })}
                              className="px-3 py-1 rounded-lg bg-white border border-[#E2D9C5] font-bold shrink-0 disabled:opacity-50"
                            >
                              تعديل / معاينة
                            </button>
                            <button
                              type="button"
                              disabled={savingSlides}
                              onClick={() => { void handleDeleteSlide(s.id); }}
                              className="px-3 py-1 rounded-lg bg-red-100 text-red-900 font-bold shrink-0 disabled:opacity-50"
                            >
                              {savingSlides ? 'جارٍ الحفظ...' : 'حذف'}
                            </button>
                          </div>
                        );
                      })}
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
