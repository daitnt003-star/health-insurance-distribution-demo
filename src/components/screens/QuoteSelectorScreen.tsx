'use client';

import React from 'react';
import { ArrowRight, UserCheck, ShieldAlert, BadgeInfo, Info } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface QuoteSelectorScreenProps {
  selectedLeadId: string;
  setSelectedLeadId: (id: string) => void;
  onInitializeQuote: (leadId: string, productVersionId: string) => void;
}

export default function QuoteSelectorScreen({
  selectedLeadId,
  setSelectedLeadId,
  onInitializeQuote
}: QuoteSelectorScreenProps) {
  const {
    leads,
    products,
    productVersions,
    partnerProductAuthorizations,
    partnerChannels
  } = usePlatform();

  // Find eligible products depending on lead channel & partner
  const getEligibleProducts = (leadId: string) => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return [];

    // Direct Online has access to all standard products
    if (lead.channel_id === 'ch_direct') {
      return products.filter((p) => p.status === 'ACTIVE' && p.id === 'prod_ind_2026');
    }

    // For partner channels, check partner authorization
    const pc = partnerChannels.find(
      (c) => c.partner_id === lead.partner_id && c.channel_id === lead.channel_id && c.status === 'ACTIVE'
    );
    if (!pc) return [];

    const authorizedProductIds = partnerProductAuthorizations
      .filter((a) => a.partner_channel_id === pc.id && a.status === 'active' && a.distribution_status === 'enabled')
      .map((a) => a.product_id);

    return products.filter((p) => p.status === 'ACTIVE' && authorizedProductIds.includes(p.id));
  };

  const selectedLead = leads.find((l) => l.id === selectedLeadId);
  const eligibleProducts = selectedLead ? getEligibleProducts(selectedLeadId) : [];

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Quotation Channel Selector</h2>
        <p className="text-xs text-slate-500">Match lead nodes to authorized health plans and verify distribution eligibility</p>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            Which products can this lead purchase? This selector queries the partner authorization registry to determine which health plans are active for the prospect's acquisition channel before initiating quotations.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left list: Leads waiting for quotation */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 h-[400px] shadow-sm">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2">
            Select Lead for Quotation
          </span>

          <div className="flex-1 overflow-y-auto flex flex-col gap-2">
            {leads
              .filter((l) => ['NEW', 'CONTACTED', 'QUOTED'].includes(l.status))
              .map((l) => {
                const isSelected = l.id === selectedLeadId;
                return (
                  <button
                    key={l.id}
                    onClick={() => setSelectedLeadId(l.id)}
                    className={`w-full p-3 rounded-lg border text-left transition cursor-pointer shadow-sm ${
                      isSelected
                        ? 'bg-indigo-50/50 border-indigo-350 text-indigo-950 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100/50'
                    }`}
                  >
                    <div className="font-bold text-xs">{l.prospect_name}</div>
                    <div className="text-[10px] text-slate-450 font-mono mt-1 font-semibold">
                      {l.source_system} • Status: {l.status}
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Right 2 columns: Selection & Product Authorization Validation */}
        <div className="lg:col-span-2">
          {selectedLead ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5 shadow-sm">
              {/* Selected Lead details card */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                <span className="text-[9px] font-bold text-slate-450 uppercase block tracking-wider mb-2">
                  Client Profile
                </span>
                <h3 className="text-sm font-bold text-slate-805">{selectedLead.prospect_name}</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs mt-3 text-slate-650">
                  <div>
                    <span className="text-[9px] text-slate-450 block font-bold">Email Address</span>
                    {selectedLead.email}
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-455 block font-bold">Phone Connection</span>
                    {selectedLead.phone}
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-455 block font-bold">Source System</span>
                    <span className="font-mono text-[10px] text-slate-650 font-semibold">{selectedLead.source_system}</span>
                  </div>
                </div>
              </div>

              {/* Product Authorization Checks */}
              <div>
                <span className="text-[10px] font-bold text-slate-550 uppercase tracking-wider block mb-3">
                  Product Sales Authorization Gate
                </span>

                <div className="flex flex-col gap-3">
                  {eligibleProducts.length === 0 ? (
                    <div className="bg-rose-50 border border-rose-250 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                      <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-rose-900">No Authorized Products Found</h4>
                        <p className="text-[11px] text-rose-950 mt-1 leading-relaxed font-semibold">
                          The selected lead is mapped to a partner channel that does not have any active product authorizations configured. Please check "Partners & Channels" to grant authorization.
                        </p>
                      </div>
                    </div>
                  ) : (
                    eligibleProducts.map((p) => {
                      // Find the active version
                      const version = productVersions.find((v) => v.product_id === p.id && v.product_engine_status === 'ACTIVE');
                      if (!version) return null;

                      return (
                        <div
                          key={p.id}
                          className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-xs font-bold text-slate-805">{p.product_name}</h4>
                              <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 uppercase">
                                ACTIVE & AUTHORIZED
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                              Plan Code: {p.product_code} | Managed by Product Rule Engine
                            </p>
                          </div>

                          <button
                            onClick={() => onInitializeQuote(selectedLeadId, version.id)}
                            className="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-lg flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm transition active:scale-95"
                          >
                            Configure Quote <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs shadow-sm">
              Please select a prospect lead node from the left panel to execute channel checks.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
