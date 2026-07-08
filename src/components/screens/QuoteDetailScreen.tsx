'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  BadgeAlert,
  Coins,
  CheckCircle,
  Clock,
  Plus,
  ArrowRight,
  TrendingDown,
  Info,
  ShieldCheck,
  Percent,
  Calculator
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { DiscountApplied } from '@/types/insurance';

interface QuoteDetailScreenProps {
  quoteId: string;
  onConvertToProposal: (quoteVersionId: string) => void;
}

const mockAvailableDiscounts: DiscountApplied[] = [
  {
    id: 'disc_direct_web',
    name: 'Web Campaign Discount (3%)',
    rate: 0.03,
    priority: 1,
    resolution_order: 1,
    resolution_strategy: 'MULTIPLY',
    stackable_flag: true,
    exclusive_flag: false,
    campaign_id: 'CAMP_WEB_3'
  },
  {
    id: 'disc_momo_campaign',
    name: 'MoMo Campaign Discount (8%)',
    rate: 0.08,
    priority: 1,
    resolution_order: 1,
    resolution_strategy: 'MULTIPLY',
    stackable_flag: true,
    exclusive_flag: false,
    campaign_id: 'CAMP_MOMO_8'
  },
  {
    id: 'disc_bank_campaign',
    name: 'Bank Campaign Discount (5%)',
    rate: 0.05,
    priority: 1,
    resolution_order: 1,
    resolution_strategy: 'MULTIPLY',
    stackable_flag: true,
    exclusive_flag: false,
    campaign_id: 'CAMP_BANK_5'
  },
  {
    id: 'disc_exclusive_sme',
    name: 'Exclusive SME Partner Override (15%)',
    rate: 0.15,
    priority: 1,
    resolution_order: 2,
    resolution_strategy: 'MULTIPLY',
    stackable_flag: false,
    exclusive_flag: true,
    campaign_id: 'CAMP_SME_EXCL'
  }
];

export default function QuoteDetailScreen({ quoteId, onConvertToProposal }: QuoteDetailScreenProps) {
  const {
    quotes,
    quoteVersions,
    leads,
    products,
    productVersions,
    coverages,
    createQuoteVersion,
    getCoveragesForVersion
  } = usePlatform();

  const quote = quotes.find((q) => q.id === quoteId);
  const lead = quote ? leads.find((l) => l.id === quote.lead_id) : null;
  const versions = quote ? quoteVersions.filter((v) => v.quote_id === quoteId).sort((a, b) => b.version_number - a.version_number) : [];
  const latestVersion = versions[0];

  const eligibleCoverages = quote ? getCoveragesForVersion(quote.product_version_id) : [];

  // Local state for interactive configurator
  const [selectedCovIds, setSelectedCovIds] = useState<string[]>([]);
  const [selectedDiscounts, setSelectedDiscounts] = useState<DiscountApplied[]>([]);

  // Initialize checklist with latest version if exists
  useEffect(() => {
    if (latestVersion) {
      setSelectedCovIds(latestVersion.coverages_selected);
      setSelectedDiscounts(latestVersion.discounts_applied);
    } else if (eligibleCoverages.length > 0) {
      // Default select inpatient (which is base)
      const baseCov = eligibleCoverages.find((c) => c.benefit_code.includes('INPATIENT'));
      if (baseCov) {
        setSelectedCovIds([baseCov.id]);
      }
    }

    // Auto-apply discounts based on scenario/channel context
    if (lead) {
      const autoDiscounts: DiscountApplied[] = [];
      if (lead.channel_id === 'ch_direct') {
        const d = mockAvailableDiscounts.find((x) => x.id === 'disc_direct_web');
        if (d) autoDiscounts.push(d);
      }
      if (lead.channel_id === 'ch_momo') {
        const d = mockAvailableDiscounts.find((x) => x.id === 'disc_momo_campaign');
        if (d) autoDiscounts.push(d);
      }
      if (lead.channel_id === 'ch_banca') {
        const d = mockAvailableDiscounts.find((x) => x.id === 'disc_bank_campaign');
        if (d) autoDiscounts.push(d);
      }
      setSelectedDiscounts(autoDiscounts);
    }
  }, [quoteId, latestVersion, lead]);

  if (!quote || !lead) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs shadow-sm">
        No active quote selected. Please select a lead from the Scenario Center or Lead Management to initiate a quote.
      </div>
    );
  }

  // Live Premium Calculation
  const basePremium = eligibleCoverages
    .filter((c) => selectedCovIds.includes(c.id))
    .reduce((sum, c) => sum + c.base_premium_annual, 0);

  // Apply discount rules engine mock locally for live preview
  const calculateLivePremium = () => {
    if (selectedDiscounts.length === 0) {
      return { finalPremium: basePremium, applied: [] };
    }

    const sorted = [...selectedDiscounts].sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.resolution_order - b.resolution_order;
    });

    const exclusive = sorted.find((d) => d.exclusive_flag);
    if (exclusive) {
      return {
        finalPremium: Math.round(basePremium * (1 - exclusive.rate) * 100) / 100,
        applied: [exclusive]
      };
    }

    let runningPremium = basePremium;
    let additiveRateSum = 0;
    const applied: DiscountApplied[] = [];
    let blockedByNonStackable = false;

    for (const disc of sorted) {
      if (blockedByNonStackable) break;

      if (!disc.stackable_flag) {
        if (applied.length === 0) {
          applied.push(disc);
          runningPremium = Math.round(basePremium * (1 - disc.rate) * 100) / 100;
          blockedByNonStackable = true;
        }
        continue;
      }

      applied.push(disc);
      if (disc.resolution_strategy === 'ADDITIVE') {
        additiveRateSum += disc.rate;
      } else {
        runningPremium = runningPremium * (1 - disc.rate);
      }
    }

    if (runningPremium === basePremium && additiveRateSum > 0 && !blockedByNonStackable) {
      runningPremium = basePremium * (1 - Math.min(1, additiveRateSum));
    } else if (additiveRateSum > 0 && !blockedByNonStackable) {
      runningPremium = runningPremium * (1 - Math.min(1, additiveRateSum));
    }

    return {
      finalPremium: Math.round(runningPremium * 100) / 100,
      applied
    };
  };

  const { finalPremium, applied: activeAppliedDiscounts } = calculateLivePremium();

  const handleToggleCoverage = (covId: string) => {
    setSelectedCovIds((prev) =>
      prev.includes(covId) ? prev.filter((id) => id !== covId) : [...prev, covId]
    );
  };

  const handleToggleDiscount = (disc: DiscountApplied) => {
    setSelectedDiscounts((prev) =>
      prev.some((d) => d.id === disc.id) ? prev.filter((d) => d.id !== disc.id) : [...prev, disc]
    );
  };

  const handleSaveVersion = () => {
    if (selectedCovIds.length === 0) return;
    createQuoteVersion(quoteId, selectedCovIds, selectedDiscounts);
    alert('Quote Version Saved successfully!');
  };

  const matchedProductVersion = productVersions.find((x) => x.id === quote.product_version_id);
  const matchedProduct = products.find((p) => p.id === matchedProductVersion?.product_id);

  // Computed discount amount
  const discountAmount = Math.max(0, basePremium - finalPremium);

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Quotation Configurator</h2>
          <p className="text-xs text-slate-500">Customize benefits, apply stackable campaigns, and analyze Product Rule Engine ratings</p>
        </div>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            How is premium determined? This configurator splits calculations between the **Product Rule Engine** (which governs base rates and benefit eligibility) and the **Distribution Platform** (which applies regional campaign discounts and overrides).
          </p>
        </div>
      </div>

      {/* Selected Scenario Context Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Customer Lead</span>
          <span className="text-xs font-bold text-slate-850 block mt-0.5">{lead.prospect_name}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Product Interest</span>
          <span className="text-xs font-bold text-indigo-700 block mt-0.5">{matchedProduct?.product_name}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Channel Mapped</span>
          <span className="text-xs font-semibold text-slate-700 block mt-0.5">{lead.source_channel || lead.channel_id}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Linked Partner</span>
          <span className="text-xs font-semibold text-slate-700 block mt-0.5">{lead.partner_id || 'None (Direct Portal)'}</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 block font-bold uppercase">Selling Producer</span>
          <span className="text-xs font-semibold text-slate-700 block mt-0.5">{lead.producer_id || 'System'}</span>
        </div>
      </div>

      {/* Main Split Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Columns - Benefit riders and campaigns */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Benefit checklists */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            <div className="border-b border-slate-100 pb-2.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                1. Select Benefits & Riders
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">Checked items represent active policies clauses validated by Product Engine.</p>
            </div>

            <div className="flex flex-col gap-3">
              {eligibleCoverages.map((cov) => {
                const isChecked = selectedCovIds.includes(cov.id);
                return (
                  <label
                    key={cov.id}
                    className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition select-none ${
                      isChecked
                        ? 'bg-slate-50 border-indigo-500 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-350'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleCoverage(cov.id)}
                        className="w-4 h-4 rounded text-indigo-650 bg-white border-slate-300 focus:ring-indigo-550"
                      />
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">{cov.benefit_name}</span>
                        <span className="text-[10px] text-slate-500 mt-0.5 block font-mono">
                          Plan Clause: {cov.benefit_code} | Waiting Period: {cov.waiting_period}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-indigo-700 font-mono">+${cov.base_premium_annual.toLocaleString()}</span>
                      <span className="text-[9px] text-slate-450 block font-mono">
                        Annual Limit: ${cov.limit_amount.toLocaleString()}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Campaign discounts */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            <div className="border-b border-slate-100 pb-2.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                2. Apply Campaign Discounts (Rules Validation)
              </span>
              <p className="text-[11px] text-slate-500 mt-0.5">Toggle campaigns to test stacking limits, exclusion blocks, and resolution priorities.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mockAvailableDiscounts.map((disc) => {
                const isChecked = selectedDiscounts.some((d) => d.id === disc.id);
                const isApplied = activeAppliedDiscounts.some((d) => d.id === disc.id);

                return (
                  <div
                    key={disc.id}
                    onClick={() => handleToggleDiscount(disc)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition select-none flex flex-col justify-between gap-2.5 ${
                      isChecked
                        ? isApplied
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : 'bg-amber-50 border-amber-400 text-amber-950'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs font-bold text-slate-800 leading-tight">{disc.name}</h4>
                      <span className="text-xs font-black text-emerald-600 font-mono shrink-0">
                        -{(disc.rate * 100)}%
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 text-[9px] font-mono">
                      <span className="bg-slate-100 border border-slate-200 text-slate-500 px-1 py-0.2 rounded font-bold">
                        Priority: {disc.priority}
                      </span>
                      <span className="bg-slate-100 border border-slate-200 text-slate-500 px-1 py-0.2 rounded font-bold">
                        {disc.resolution_strategy}
                      </span>
                      {disc.exclusive_flag && (
                        <span className="bg-rose-100 text-rose-800 border border-rose-200 px-1 py-0.2 rounded font-bold">
                          EXCLUSIVE
                        </span>
                      )}
                      {!disc.stackable_flag && (
                        <span className="bg-amber-100 text-amber-800 border border-amber-200 px-1 py-0.2 rounded font-bold">
                          NON-STACKABLE
                        </span>
                      )}
                    </div>

                    {isChecked && !isApplied && (
                      <span className="text-[10px] text-amber-700 font-bold block mt-0.5">
                        ⚠ Blocked by high-priority exclusive/stack rules
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column - Summary & Pricing and Calculations */}
        <div className="flex flex-col gap-6">
          {/* Price breakdown and calculations panel */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4 relative overflow-hidden">
            <span className="text-xs font-bold text-slate-850 uppercase tracking-wider block">
              Quotation Summary
            </span>

            {/* Calculations Breakdown */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span className="flex items-center gap-1 font-semibold">
                  Base Premium
                </span>
                <span className="font-mono text-slate-800 font-bold">${basePremium.toLocaleString()}</span>
              </div>
              <div className="text-[10px] text-slate-550 border-b border-slate-200 pb-1.5 font-medium leading-normal">
                * Synced rate from Product Rule Engine
              </div>

              {activeAppliedDiscounts.map((d) => {
                const amount = basePremium * d.rate;
                return (
                  <div key={d.id} className="flex justify-between items-center text-xs text-emerald-700 font-medium">
                    <span className="flex items-center gap-1">
                      <TrendingDown className="w-3.5 h-3.5 shrink-0" /> {d.name}
                    </span>
                    <span className="font-mono">-${amount.toLocaleString()}</span>
                  </div>
                );
              })}

              <div className="flex justify-between items-center text-xs text-slate-600 border-t border-slate-200 pt-1.5">
                <span>Total Discounts:</span>
                <span className="font-mono font-bold text-emerald-700">-${discountAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* Final Total Net Premium */}
            <div className="flex justify-between items-baseline py-1 border-b border-slate-100 pb-2">
              <span className="text-xs font-bold text-slate-800">Final Net Premium:</span>
              <span className="text-2xl font-black text-indigo-750 font-mono">${finalPremium.toLocaleString()}</span>
            </div>

            {/* Product Rule Engine mock response */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-[11px] leading-relaxed flex flex-col gap-1 text-slate-700">
              <div className="font-bold text-slate-800 uppercase text-[9px] tracking-wider border-b border-slate-200 pb-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-650" /> Product Engine Status
              </div>
              <div className="flex justify-between">
                <span>Eligibility Status:</span>
                <span className="text-emerald-700 font-bold">ELIGIBLE</span>
              </div>
              <div className="flex justify-between">
                <span>Manual Referral Required:</span>
                <span className="font-bold">{lead.product_interest === 'SME Group Health 2026' ? 'YES' : 'NO'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-1">
              <button
                onClick={handleSaveVersion}
                disabled={selectedCovIds.length === 0}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-250 font-bold text-xs py-2 px-3 rounded-lg shadow-sm cursor-pointer disabled:opacity-40 transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-slate-500" /> Save Quote Version
              </button>

              {latestVersion ? (
                <button
                  onClick={() => onConvertToProposal(latestVersion.id)}
                  className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-2.5 px-3 rounded-lg shadow cursor-pointer transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  Convert to Proposal <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="text-[10px] text-slate-500 text-center italic border border-dashed border-slate-200 py-2.5 rounded-lg bg-slate-50">
                  Save a quote version first to generate proposal
                </div>
              )}
            </div>
          </div>

          {/* Calculation Explanation Panel */}
          {activeAppliedDiscounts.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-3">
              <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
                <Calculator className="w-4 h-4 text-indigo-650" />
                <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">Discount Explanation</span>
              </div>

              <div className="flex flex-col gap-3 text-xs leading-relaxed">
                {activeAppliedDiscounts.map((d) => (
                  <div key={d.id} className="bg-slate-50 p-2.5 rounded border border-slate-200 flex flex-col gap-1 text-[11px] text-slate-650">
                    <div>
                      <strong className="text-slate-800 block text-xs mb-1">{d.name}</strong>
                      <span className="block"><strong className="text-slate-700">Matched Campaign:</strong> {d.campaign_id}</span>
                      <span className="block"><strong className="text-slate-700">Resolution Strategy:</strong> {d.resolution_strategy} (Priority {d.priority}, Order {d.resolution_order})</span>
                      <span className="block"><strong className="text-slate-700">Stackability:</strong> {d.stackable_flag ? 'Stackable with other rules' : 'Non-Stackable (excl)'}</span>
                      <span className="block mt-1 font-bold text-indigo-850">Applied Reduction: -${(basePremium * d.rate).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quote Versions History List */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[220px] shadow-sm">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-3">
              Version Logs
            </span>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
              {versions.length === 0 ? (
                <p className="text-xs text-slate-500 text-center my-auto">No versions created yet.</p>
              ) : (
                versions.map((ver) => (
                  <div
                    key={ver.id}
                    className={`p-2.5 rounded-lg border text-xs flex flex-col gap-1 transition ${
                      ver.id === latestVersion?.id
                        ? 'bg-indigo-50/50 border-indigo-350 text-indigo-950 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Version {ver.version_number}</span>
                      <span className="text-[9px] font-mono text-slate-500">
                        {new Date(ver.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline mt-1">
                      <span className="text-[10px]">Benefits: {ver.coverages_selected.length}</span>
                      <span className="font-bold text-indigo-750 font-mono">${ver.final_premium.toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
