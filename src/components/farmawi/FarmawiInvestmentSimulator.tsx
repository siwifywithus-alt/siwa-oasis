'use client';

import React, { useMemo, useState } from 'react';
import { FARMAWI_UI, type FarmawiLang } from '@/lib/farmawi-i18n';

type MarketScenario = 'stable' | 'inflation' | 'value_added';
type CropFocus = 'olives_palms' | 'medicinal_herbs' | 'integrated_reclamation';
type RealEstateFocus = 'residential' | 'commercial' | 'coastal_chalet';

interface FarmawiInvestmentSimulatorProps {
  lang?: FarmawiLang;
  onRequestAdvisory: (prefillVision: string) => void;
}

const SCENARIO_CONFIG: Record<
  MarketScenario,
  {
    inflationRate: number;
    agriAppreciation: number;
    agriYield: number;
    realEstateGrowth: number;
    realEstateYield: number;
    goldGrowth: number;
    depositRate: number;
  }
> = {
  stable: {
    inflationRate: 0.12,
    agriAppreciation: 0.16,
    agriYield: 0.14,
    realEstateGrowth: 0.14,
    realEstateYield: 0.06,
    goldGrowth: 0.13,
    depositRate: 0.18,
  },
  inflation: {
    inflationRate: 0.24,
    agriAppreciation: 0.27,
    agriYield: 0.18,
    realEstateGrowth: 0.21,
    realEstateYield: 0.05,
    goldGrowth: 0.25,
    depositRate: 0.2,
  },
  value_added: {
    inflationRate: 0.16,
    agriAppreciation: 0.22,
    agriYield: 0.24,
    realEstateGrowth: 0.15,
    realEstateYield: 0.06,
    goldGrowth: 0.16,
    depositRate: 0.19,
  },
};

const CROP_MULTIPLIER: Record<CropFocus, number> = {
  olives_palms: 1.0,
  medicinal_herbs: 1.18,
  integrated_reclamation: 1.12,
};

const REAL_ESTATE_FACTOR: Record<RealEstateFocus, { growthMult: number; yieldMult: number }> = {
  residential: { growthMult: 1.0, yieldMult: 1.0 },
  commercial: { growthMult: 0.95, yieldMult: 1.5 },
  coastal_chalet: { growthMult: 1.15, yieldMult: 1.2 },
};

export default function FarmawiInvestmentSimulator({
  lang = 'ar',
  onRequestAdvisory,
}: FarmawiInvestmentSimulatorProps) {
  const t = FARMAWI_UI[lang].sim;
  const numLocale = FARMAWI_UI[lang].localeNum;
  const currency = FARMAWI_UI[lang].currency;
  const isRtl = lang === 'ar';

  const [capital, setCapital] = useState(2500000);
  const [years, setYears] = useState(5);
  const [scenario, setScenario] = useState<MarketScenario>('value_added');
  const [cropFocus, setCropFocus] = useState<CropFocus>('olives_palms');
  const [realEstateFocus, setRealEstateFocus] = useState<RealEstateFocus>('residential');

  const projection = useMemo(() => {
    const cfg = SCENARIO_CONFIG[scenario];
    const boost = CROP_MULTIPLIER[cropFocus];
    const reFactor = REAL_ESTATE_FACTOR[realEstateFocus];
    const inflationFactor = Math.pow(1 + cfg.inflationRate, years);

    const agriLandValue = capital * Math.pow(1 + cfg.agriAppreciation, years);
    let agriCumulativeYield = 0;
    for (let y = 1; y <= years; y++) {
      const maturity = y === 1 ? 0.55 : y === 2 ? 0.8 : 1.0;
      agriCumulativeYield +=
        capital * cfg.agriYield * boost * maturity * Math.pow(1 + cfg.inflationRate * 0.6, y - 1);
    }
    const agriTotal = Math.round(agriLandValue + agriCumulativeYield);
    const realEstateTotal = Math.round(
      capital * Math.pow(1 + cfg.realEstateGrowth * reFactor.growthMult, years) +
        capital * (cfg.realEstateYield * reFactor.yieldMult) * years
    );
    const goldTotal = Math.round(capital * Math.pow(1 + cfg.goldGrowth, years));
    const depositTotal = Math.round(capital * Math.pow(1 + cfg.depositRate, years));

    const formattedYield = Math.round(agriCumulativeYield).toLocaleString(numLocale);

    const items = [
      {
        id: 'agri',
        name: t.assets.agri.name,
        badge: t.assets.agri.badge,
        total: agriTotal,
        realValue: Math.round(agriTotal / inflationFactor),
        cashflowNote: t.assets.agri.note(formattedYield),
        color: 'bg-[#1E6B63]',
        highlight: true,
      },
      {
        id: 'realestate',
        name: t.assets.realestate.name,
        badge: t.assets.realestate.badge,
        total: realEstateTotal,
        realValue: Math.round(realEstateTotal / inflationFactor),
        cashflowNote: t.assets.realestate.note,
        color: 'bg-[#1C2820]',
        highlight: false,
      },
      {
        id: 'gold',
        name: t.assets.gold.name,
        badge: t.assets.gold.badge,
        total: goldTotal,
        realValue: Math.round(goldTotal / inflationFactor),
        cashflowNote: t.assets.gold.note,
        color: 'bg-[#C0903C]',
        highlight: false,
      },
      {
        id: 'deposit',
        name: t.assets.deposit.name,
        badge: t.assets.deposit.badge,
        total: depositTotal,
        realValue: Math.round(depositTotal / inflationFactor),
        cashflowNote: t.assets.deposit.note,
        color: 'bg-slate-500',
        highlight: false,
      },
    ];

    const maxTotal = Math.max(...items.map((x) => x.total), 1);
    return { items, maxTotal };
  }, [capital, years, scenario, cropFocus, realEstateFocus, t, numLocale]);

  return (
    <section id="simulator" className="bg-white rounded-3xl border border-[#E2D9C5] p-6 sm:p-8 shadow-sm space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2D9C5] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E3F2F0] text-[#1E6B63] text-xs font-extrabold">
            {t.badge}
          </div>
          <h2 className="font-extrabold text-2xl sm:text-3xl text-[#1C2820]">{t.title}</h2>
          <p className="text-xs sm:text-sm text-[#1C2820]/80 leading-relaxed">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            onRequestAdvisory(
              `${t.badge}: ${capital.toLocaleString(numLocale)} ${currency} · ${years} ${t.yearsUnit} (${t.scenarios[scenario].label} - ${t.crops[cropFocus]})`
            )
          }
          className="px-4 py-2.5 rounded-xl bg-[#C0903C] text-[#1C2820] text-xs font-extrabold shadow-sm hover:opacity-95 transition"
        >
          {t.cta}
        </button>
      </div>

      {/* 3 Pillars: Seeds, Soil, Water */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
          <div className="text-xs font-extrabold text-[#1E6B63]">{t.pillar1Title}</div>
          <p className="text-xs text-[#1C2820]/80 leading-relaxed">{t.pillar1Desc}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
          <div className="text-xs font-extrabold text-[#1E6B63]">{t.pillar2Title}</div>
          <p className="text-xs text-[#1C2820]/80 leading-relaxed">{t.pillar2Desc}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#F6F2E9] border border-[#E2D9C5] space-y-1.5">
          <div className="text-xs font-extrabold text-[#1E6B63]">{t.pillar3Title}</div>
          <p className="text-xs text-[#1C2820]/80 leading-relaxed">{t.pillar3Desc}</p>
        </div>
      </div>

      {/* Simulator Controls & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#F6F2E9] rounded-2xl border border-[#E2D9C5] p-5 space-y-4 text-xs">
          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>{t.capitalLabel}</span>
              <span className="font-mono text-[#1E6B63]">
                {capital.toLocaleString(numLocale)} {currency}
              </span>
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
              <span>{t.yearsLabel}</span>
              <span className="font-mono text-[#1E6B63]">
                {years} {t.yearsUnit}
              </span>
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
            <label className="font-bold block">{t.scenarioLabel}</label>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value as MarketScenario)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-bold"
            >
              {(Object.keys(SCENARIO_CONFIG) as MarketScenario[]).map((k) => (
                <option key={k} value={k}>
                  {t.scenarios[k].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold block">{t.cropLabel}</label>
            <select
              value={cropFocus}
              onChange={(e) => setCropFocus(e.target.value as CropFocus)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-bold"
            >
              {(Object.keys(CROP_MULTIPLIER) as CropFocus[]).map((k) => (
                <option key={k} value={k}>
                  {t.crops[k]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold block">{t.realEstateLabel}</label>
            <select
              value={realEstateFocus}
              onChange={(e) => setRealEstateFocus(e.target.value as RealEstateFocus)}
              className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E2D9C5] font-bold"
            >
              {(Object.keys(REAL_ESTATE_FACTOR) as RealEstateFocus[]).map((k) => (
                <option key={k} value={k}>
                  {t.realEstateOptions[k]}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2D9C5] text-[11px] leading-relaxed text-[#1C2820]/85">
            <strong className="text-[#1E6B63]">{t.expertLabel}</strong>
            {t.scenarios[scenario].note}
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
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.highlight ? 'bg-[#1E6B63] text-white' : 'bg-white border border-[#E2D9C5]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <div className={isRtl ? 'text-left' : 'text-right'}>
                    <div className="font-mono font-extrabold text-sm text-[#1C2820]">
                      {item.total.toLocaleString(numLocale)} {currency}
                    </div>
                    <div className="text-[10px] text-[#1C2820]/65 font-mono">
                      {t.realValueLabel} {item.realValue.toLocaleString(numLocale)} {currency}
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
