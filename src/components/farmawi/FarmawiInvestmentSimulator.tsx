'use client';

import React, { useMemo, useState } from 'react';

type MarketScenario = 'stable' | 'inflation' | 'value_added';
type CropFocus = 'olives_palms' | 'medicinal_herbs' | 'integrated_reclamation';

interface FarmawiInvestmentSimulatorProps {
  onRequestAdvisory: (prefillVision: string) => void;
}

const SCENARIO_CONFIG: Record<
  MarketScenario,
  {
    label: string;
    inflationRate: number;
    agriAppreciation: number;
    agriYield: number;
    realEstateGrowth: number;
    realEstateYield: number;
    goldGrowth: number;
    depositRate: number;
    note: string;
  }
> = {
  stable: {
    label: 'نمو مستقر للسوق',
    inflationRate: 0.12,
    agriAppreciation: 0.16,
    agriYield: 0.14,
    realEstateGrowth: 0.14,
    realEstateYield: 0.06,
    goldGrowth: 0.13,
    depositRate: 0.18,
    note: 'في السوق المستقر يجمع الأصل الزراعي بين نمو قيمة الأرض وتدفق نقدي سنوي متزايد من المحاصيل.',
  },
  inflation: {
    label: 'تضخم مرتفع وتقلب العملة',
    inflationRate: 0.24,
    agriAppreciation: 0.27,
    agriYield: 0.18,
    realEstateGrowth: 0.21,
    realEstateYield: 0.05,
    goldGrowth: 0.25,
    depositRate: 0.2,
    note: 'في فترات التضخم، تحافظ البذور والتربة والمياه على قيمتها الحقيقية لأن الغذاء والزيتون والتمور تُسعّر بالأسعار الجارية.',
  },
  value_added: {
    label: 'قيمة مضافة + تصنيع زراعي + طاقة شمسية',
    inflationRate: 0.16,
    agriAppreciation: 0.22,
    agriYield: 0.24,
    realEstateGrowth: 0.15,
    realEstateYield: 0.06,
    goldGrowth: 0.16,
    depositRate: 0.19,
    note: 'دمج عصر الزيتون أو التجفيف الشمسي والنباتات الطبية يضاعف صافي العائد مقارنة ببيع المحصول خاماً.',
  },
};

const CROP_MULTIPLIER: Record<CropFocus, { label: string; yieldBoost: number }> = {
  olives_palms: { label: 'زيتون ونخيل سيوة', yieldBoost: 1.0 },
  medicinal_herbs: { label: 'نباتات طبية وعطرية', yieldBoost: 1.18 },
  integrated_reclamation: { label: 'استصلاح متكامل + طاقة شمسية', yieldBoost: 1.12 },
};

export default function FarmawiInvestmentSimulator({ onRequestAdvisory }: FarmawiInvestmentSimulatorProps) {
  const [capital, setCapital] = useState(2500000);
  const [years, setYears] = useState(5);
  const [scenario, setScenario] = useState<MarketScenario>('value_added');
  const [cropFocus, setCropFocus] = useState<CropFocus>('olives_palms');

  const projection = useMemo(() => {
    const cfg = SCENARIO_CONFIG[scenario];
    const boost = CROP_MULTIPLIER[cropFocus].yieldBoost;
    const inflationFactor = Math.pow(1 + cfg.inflationRate, years);

    // 1. Agriculture (Land appreciation + compounding crop yield)
    const agriLandValue = capital * Math.pow(1 + cfg.agriAppreciation, years);
    let agriCumulativeYield = 0;
    for (let y = 1; y <= years; y++) {
      // Productive maturity ramps up in years 1-3, then compounds
      const maturity = y === 1 ? 0.55 : y === 2 ? 0.8 : 1.0;
      agriCumulativeYield += capital * cfg.agriYield * boost * maturity * Math.pow(1 + cfg.inflationRate * 0.6, y - 1);
    }
    const agriTotal = Math.round(agriLandValue + agriCumulativeYield);

    // 2. Real Estate (Appreciation + net rental yield)
    const realEstateTotal = Math.round(
      capital * Math.pow(1 + cfg.realEstateGrowth, years) + capital * cfg.realEstateYield * years
    );

    // 3. Gold (Appreciation only, 0 recurring cashflow)
    const goldTotal = Math.round(capital * Math.pow(1 + cfg.goldGrowth, years));

    // 4. Bank Deposits (Compounded nominal interest)
    const depositTotal = Math.round(capital * Math.pow(1 + cfg.depositRate, years));

    const items = [
      {
        id: 'agri',
        name: 'الاستثمار الزراعي — بلا حدود',
        badge: 'البذور + التربة + المياه',
        total: agriTotal,
        realValue: Math.round(agriTotal / inflationFactor),
        cashflowNote: `عائد محصولي تراكمي ≈ ${Math.round(agriCumulativeYield).toLocaleString('ar-EG')} ج.م`,
        color: 'bg-[#1E6B63]',
        highlight: true,
      },
      {
        id: 'realestate',
        name: 'العقار التقليدي',
        badge: 'أصل + إيجار',
        total: realEstateTotal,
        realValue: Math.round(realEstateTotal / inflationFactor),
        cashflowNote: 'سيولة أبطأ + مصاريف صيانة وتشطيب',
        color: 'bg-[#1C2820]',
        highlight: false,
      },
      {
        id: 'gold',
        name: 'الذهب',
        badge: 'حفظ قيمة فقط',
        total: goldTotal,
        realValue: Math.round(goldTotal / inflationFactor),
        cashflowNote: 'بدون تدفق نقدي سنوي (0% عائد جاري)',
        color: 'bg-[#C0903C]',
        highlight: false,
      },
      {
        id: 'deposit',
        name: 'الودائع البنكية',
        badge: 'عائد اسمي ثابت',
        total: depositTotal,
        realValue: Math.round(depositTotal / inflationFactor),
        cashflowNote: 'تتآكل القوة الشرائية لأصل المبلغ مع التضخم',
        color: 'bg-slate-500',
        highlight: false,
      },
    ];

    const maxTotal = Math.max(...items.map((x) => x.total), 1);
    return { cfg, items, maxTotal, agriCumulativeYield: Math.round(agriCumulativeYield) };
  }, [capital, years, scenario, cropFocus]);

  return (
    <section id="simulator" className="bg-white rounded-3xl border border-[#E2D9C5] p-6 sm:p-8 shadow-sm space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2D9C5] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E3F2F0] text-[#1E6B63] text-xs font-extrabold">
            محاكي الاستثمار والخبرة الزراعية • القيمة المضافة عبر الزمن
          </div>
          <h2 className="font-extrabold text-2xl sm:text-3xl text-[#1C2820]">
            العملة الجديدة: البذور والتربة والمياه
          </h2>
          <p className="text-xs sm:text-sm text-[#1C2820]/80 leading-relaxed">
            قارن أثر الزمن وتغيرات السوق على رأس مالك بين الاستثمار الزراعي المدار بالخبرة والاستشارات، وبين العقار والذهب والودائع البنكية.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onRequestAdvisory(
              `محاكاة استثمارية: رأس مال ${capital.toLocaleString('ar-EG')} ج.م لمدة ${years} سنوات (${SCENARIO_CONFIG[scenario].label} - ${CROP_MULTIPLIER[cropFocus].label}). أرغب في دراسة جدوى واستشارة زراعية لتحقيق القيمة المضافة.`
            )
          }
          className="px-4 py-2.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-extrabold shadow-sm hover:opacity-95 transition"
        >
          اطلب دراسة جدوى واستشارة زراعية
        </button>
      </div>

      {/* 3 Pillars: Seeds, Soil, Water */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
          <div className="text-xs font-extrabold text-[#1E6B63]">1. البذور والشتلات المنتقاة</div>
          <p className="text-xs text-[#1C2820]/80 leading-relaxed">
            أصل حي يتضاعف إنتاجه سنوياً مع النضج (الزيتون السيوي، التمور الفاخرة، والأعشاب الطبية) ليصنع تدفقاً نقدياً متجدداً.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
          <div className="text-xs font-extrabold text-[#1E6B63]">2. التربة الموثقة والمقننة</div>
          <p className="text-xs text-[#1C2820]/80 leading-relaxed">
            أصل عقاري وإنتاجي في آنٍ واحد؛ ترتفع قيمته الرأسمالية مع الاستصلاح والبنية التحتية وتقنين الأوضاع القانونية.
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
          <div className="text-xs font-extrabold text-[#1E6B63]">3. المياه والطاقة الشمسية</div>
          <p className="text-xs text-[#1C2820]/80 leading-relaxed">
            المصدر المستدام للتشغيل بتكلفة منخفضة، مما يحمي هامش الربح أمام تقلبات أسعار الوقود والأسواق.
          </p>
        </div>
      </div>

      {/* Simulator Controls & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#F6F2E9] rounded-2xl border border-[#E2D9C5] p-5 space-y-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>رأس المال الاستثماري (ج.م)</span>
              <span className="font-mono text-[#1E6B63]">{capital.toLocaleString('ar-EG')} ج.م</span>
            </div>
            <input
              type="range"
              min={500000}
              max={15000000}
              step={250000}
              value={capital}
              onChange={(e) => setCapital(Number(e.target.value))}
              className="w-full accent-[#1E6B63]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>الأفق الزمني</span>
              <span className="font-mono text-[#1E6B63]">{years} سنوات</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              step={1}
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full accent-[#1E6B63]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold block">تغيرات السوق (السيناريو)</label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as MarketScenario)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-bold"
            >
              {Object.entries(SCENARIO_CONFIG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold block">النشاط الزراعي والقيمة المضافة</label>
            <select
              value={cropFocus}
              onChange={(e) => setCropFocus(e.target.value as CropFocus)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-bold"
            >
              {Object.entries(CROP_MULTIPLIER).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2D9C5] text-[11px] leading-relaxed text-[#1C2820]/85">
            <strong className="text-[#1E6B63]">رؤية الخبير: </strong>
            {projection.cfg.note}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3.5">
          {projection.items.map((item) => {
            const pct = Math.max(8, Math.round((item.total / projection.maxTotal) * 100));
            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border space-y-2 ${
                  item.highlight
                    ? 'bg-[#E3F2F0]/55 border-[#1E6B63]/40 shadow-sm'
                    : 'bg-[#F6F2E9]/60 border-[#E2D9C5]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm">{item.name}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${item.highlight ? 'bg-[#1E6B63] text-white' : 'bg-white border border-[#E2D9C5]'}`}>
                      {item.badge}
                    </span>
                  </div>
                  <div className="text-left">
                    <div className="font-mono font-extrabold text-sm text-[#1C2820]">
                      {item.total.toLocaleString('ar-EG')} ج.م
                    </div>
                    <div className="text-[10px] text-[#1C2820]/65 font-mono">
                      القيمة الحقيقية بعد التضخم: {item.realValue.toLocaleString('ar-EG')} ج.م
                    </div>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white overflow-hidden border border-[#E2D9C5]">
                  <div className={`h-full ${item.color} transition-all duration-300`} style={{ width: `${pct}%` }} />
                </div>
                <div className="text-[11px] text-[#1C2820]/75">{item.cashflowNote}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
