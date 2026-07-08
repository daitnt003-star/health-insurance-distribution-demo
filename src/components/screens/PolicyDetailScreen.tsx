'use client';

import React, { useState } from 'react';
import {
  FileText,
  BadgeAlert,
  Calendar,
  Layers,
  Users,
  MapPin,
  Clock,
  Cpu,
  Bookmark,
  Info,
  ShieldCheck,
  Building,
  Activity
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface PolicyDetailScreenProps {
  selectedPolicyId: string;
  setSelectedPolicyId: (id: string) => void;
}

export default function PolicyDetailScreen({
  selectedPolicyId,
  setSelectedPolicyId
}: PolicyDetailScreenProps) {
  const {
    policies,
    proposals,
    statusHistory,
    integrationEvents,
    producers,
    partners,
    channels
  } = usePlatform();

  const selectedPolicy = policies.find((p) => p.id === selectedPolicyId) || policies[0];

  const getProposalDetails = (policyObj: typeof selectedPolicy) => {
    if (!policyObj) return null;
    return proposals.find((p) => p.id === policyObj.proposal_id);
  };

  const proposalObj = getProposalDetails(selectedPolicy);

  const policyHistory = selectedPolicy
    ? statusHistory.filter(
        (sh) =>
          (sh.entity_type === 'POLICY' && sh.entity_id === selectedPolicy.id) ||
          (sh.entity_type === 'PROPOSAL' && sh.entity_id === selectedPolicy.proposal_id)
      )
    : [];

  const policyEvents = selectedPolicy
    ? integrationEvents.filter(
        (evt) =>
          evt.payload.includes(selectedPolicy.id) ||
          evt.payload.includes(selectedPolicy.proposal_id)
      )
    : [];

  // Compute pricing metrics dynamically for the selected policy
  const getPricingBreakdown = (policyObj: typeof selectedPolicy) => {
    if (!policyObj) return { base: 0, discount: 0, loading: 0, total: 0 };
    const total = policyObj.distribution_snapshot.total_premium || 0;
    const no = policyObj.policy_number;

    if (no === 'HL-2026-000001') {
      return { base: 8000000, discount: 240000, loading: 0, total: 7760000 };
    } else if (no === 'HL-2026-000002') {
      return { base: 8000000, discount: 640000, loading: 0, total: 7360000 };
    } else if (no === 'HL-2026-000003') {
      return { base: 10000000, discount: 500000, loading: 0, total: 9500000 };
    } else if (no === 'HL-2026-000004') {
      return { base: 240000000, discount: 0, loading: 36000000, total: 276000000 };
    } else {
      // Dynamic newly-created simulation policies
      const isGroup = policyObj.distribution_snapshot.product_id === 'prod_sme_2026';
      if (isGroup) {
        // Mock group loading from proposal claims history if set
        const loadingApplied = activeProposalClaimsRatio(policyObj.proposal_id) ? 0.15 : 0;
        const loadedAmount = Math.round(total * loadingApplied);
        return { base: total - loadedAmount, discount: 0, loading: loadedAmount, total };
      } else {
        const discountRate = policyObj.distribution_snapshot.campaign_id ? 0.05 : 0;
        const discAmount = Math.round(total * discountRate);
        return { base: total + discAmount, discount: discAmount, loading: 0, total };
      }
    }
  };

  const activeProposalClaimsRatio = (propId: string) => {
    const prop = proposals.find(p => p.id === propId);
    return prop?.kyc_details.previous_claim_ratio || 0;
  };

  const pricing = getPricingBreakdown(selectedPolicy);

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Issued Policies Registers</h2>
        <p className="text-xs text-slate-500">Review active health policies, snapshot metadata, status history, and system audit logs</p>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            What distribution attributes were locked at the point of sale? The **Distribution Snapshot** archives critical metrics (producer grade, linked campaign, loading multiplier, and channel paths) at issuance, ensuring historical calculations remain static even if RMs change levels later.
          </p>
        </div>
      </div>

      {/* Policies List Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Issued Policy Records</span>
          <span className="text-[10px] text-slate-400 font-mono">Platform Total: {policies.length} Policies</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 bg-slate-50/70">
                <th className="p-3">Policy Number</th>
                <th className="p-3">Product Name</th>
                <th className="p-3">Policyholder</th>
                <th className="p-3">Channel / Route</th>
                <th className="p-3">Partner Link</th>
                <th className="p-3">Selling Producer</th>
                <th className="p-3">Total Premium</th>
                <th className="p-3">Status</th>
                <th className="p-3">Issue Date</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs">
              {policies.map((p) => {
                const isSelected = selectedPolicy?.id === p.id;
                const prop = proposals.find((x) => x.id === p.proposal_id);
                const chan = channels.find((c) => c.id === p.distribution_snapshot.channel_id);
                const part = partners.find((pt) => pt.id === p.distribution_snapshot.partner_id);
                const prod = producers.find((pr) => pr.id === p.distribution_snapshot.selling_producer_id);

                return (
                  <tr key={p.id} className={`hover:bg-slate-50/40 transition ${isSelected ? 'bg-indigo-50/20 font-semibold' : ''}`}>
                    <td className="p-3 font-mono font-bold text-indigo-950">{p.policy_number}</td>
                    <td className="p-3 text-slate-700">
                      {p.distribution_snapshot.product_id === 'prod_sme_2026' ? 'SME Group Health 2026' : 'Individual Health 2026'}
                    </td>
                    <td className="p-3 text-slate-800">{prop?.kyc_details.fullName || 'Direct Customer'}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-650 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border border-slate-200 uppercase">
                        {chan?.name || p.distribution_snapshot.channel_id}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 font-medium">{part?.name || 'N/A'}</td>
                    <td className="p-3 text-slate-700 font-mono text-[11px]">{prod?.name || 'DIRECT_ONLINE_SYSTEM'}</td>
                    <td className="p-3 font-mono font-bold text-slate-800">${(p.distribution_snapshot.total_premium || 0).toLocaleString()}</td>
                    <td className="p-3">
                      <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 uppercase">
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-500 font-mono text-[11px]">{p.effective_date}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedPolicyId(p.id)}
                        className={`text-[10px] font-bold py-1 px-2.5 rounded transition cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-650 text-white shadow-sm'
                            : 'bg-white border border-slate-250 text-slate-650 hover:bg-slate-100'
                        }`}
                      >
                        View Snapshot
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Split Panels */}
      {selectedPolicy ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Distribution Snapshot detail */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <span className="text-[9px] font-bold text-slate-450 uppercase block">Policy Certificate Details</span>
                <h3 className="text-sm font-bold text-slate-800">Distribution Audit Snapshot: {selectedPolicy.policy_number}</h3>
              </div>
              <span className="bg-indigo-50 border border-indigo-200 text-indigo-750 text-[10px] font-bold py-1 px-3 rounded-full uppercase">
                Active Snapshot Mappings
              </span>
            </div>

            {/* Corporate Specific Warnings */}
            {selectedPolicy.distribution_snapshot.product_id === 'prod_sme_2026' && proposalObj && (
              <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl flex items-start gap-3">
                <Building className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-bold text-indigo-900 uppercase block">Corporate Group Policy Notice</span>
                  <p className="text-xs text-indigo-950 mt-0.5 leading-relaxed">
                    This contract covers a corporate group of <strong>{proposalObj.kyc_details.group_size || 120}</strong> employees for <strong>{proposalObj.kyc_details.fullName}</strong>. Manual Underwriting Referral resolved with +15% premium loading factor.
                  </p>
                </div>
              </div>
            )}

            {/* Snapshot Metadata Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-b border-slate-100 pb-4 text-xs text-slate-650">
              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Source System</span>
                <strong className="text-slate-800 font-mono">{selectedPolicy.distribution_snapshot.source_system || 'DIRECT_WEBSITE'}</strong>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Source Channel</span>
                <strong className="text-slate-800 font-mono">{selectedPolicy.distribution_snapshot.source_channel || 'DIRECT_ONLINE'}</strong>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Channel ID / Name</span>
                <strong>
                  {channels.find((c) => c.id === selectedPolicy.distribution_snapshot.channel_id)?.name || selectedPolicy.distribution_snapshot.channel_id}
                </strong>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Partner ID / Name</span>
                <strong>
                  {partners.find((p) => p.id === selectedPolicy.distribution_snapshot.partner_id)?.name || 'Direct Portal (No Partner)'}
                </strong>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Selling Producer</span>
                <strong>
                  {producers.find((p) => p.id === selectedPolicy.distribution_snapshot.selling_producer_id)?.name || 'DIRECT_ONLINE_SYSTEM'}
                </strong>
              </div>

              <div>
                <span className="text-[9px] text-slate-400 block uppercase font-bold">Producer Level at sale</span>
                <strong className="text-indigo-850">
                  {selectedPolicy.distribution_snapshot.producer_level_at_issue || 'System Producer'}
                </strong>
              </div>

              {selectedPolicy.distribution_snapshot.producer_level_assignment_id && (
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Level Assignment ID</span>
                  <span className="font-mono text-slate-600 text-[10px] break-all">
                    {selectedPolicy.distribution_snapshot.producer_level_assignment_id}
                  </span>
                </div>
              )}

              {selectedPolicy.distribution_snapshot.external_staff_code && (
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">External Staff Code</span>
                  <strong className="text-indigo-800 font-mono">{selectedPolicy.distribution_snapshot.external_staff_code}</strong>
                </div>
              )}

              {selectedPolicy.distribution_snapshot.external_branch_code && (
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">External Branch Code</span>
                  <strong className="text-indigo-800 font-mono">{selectedPolicy.distribution_snapshot.external_branch_code}</strong>
                </div>
              )}

              {selectedPolicy.distribution_snapshot.campaign_id && (
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase font-bold">Campaign Code ID</span>
                  <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">
                    {selectedPolicy.distribution_snapshot.campaign_id}
                  </span>
                </div>
              )}
            </div>

            {/* Premium Financial snapshot */}
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-3 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-indigo-650" /> Premium Pricing Financial Snapshot
              </span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700">
                <div>
                  <span className="text-[9px] text-slate-450 block uppercase font-bold">Premium before discount</span>
                  <span className="font-mono text-slate-800 font-bold">${pricing.base.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-450 block uppercase font-bold">Discount applied</span>
                  <span className="font-mono text-emerald-700 font-bold">-${pricing.discount.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-450 block uppercase font-bold">Loading loading applied</span>
                  <span className="font-mono text-rose-700 font-bold">+${pricing.loading.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-450 block uppercase font-bold">Total premium collected</span>
                  <span className="font-mono text-indigo-900 font-black text-sm">${pricing.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Audit trail / events panel */}
          <div className="flex flex-col gap-6">
            {/* Audit trail history logs */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[220px] shadow-sm">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-indigo-650" /> Policy Audit Trail
              </span>
              <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                {policyHistory.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center my-auto">No audit status records for this policy.</p>
                ) : (
                  policyHistory.map((sh) => (
                    <div key={sh.id} className="bg-slate-50 p-2.5 rounded-lg text-[10px] leading-relaxed border border-slate-200">
                      <div className="flex justify-between items-center text-[9px] text-slate-500 mb-1">
                        <span className="font-bold uppercase font-mono">{sh.entity_type}</span>
                        <span>{new Date(sh.changed_at).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-slate-800">
                        Status shift: <span className="text-rose-600 font-semibold">{sh.old_status}</span> → <span className="text-emerald-700 font-bold">{sh.new_status}</span>
                      </div>
                      {sh.reason && <p className="text-slate-600 text-[10px] italic mt-1 bg-white p-1 rounded border border-slate-150">"{sh.reason}"</p>}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Integration events */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[220px] shadow-sm">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-3 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-650" /> Integration Events Log
              </span>
              <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                {policyEvents.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center my-auto">No API callbacks captured.</p>
                ) : (
                  policyEvents.map((evt) => (
                    <div key={evt.id} className="bg-slate-50 p-2.5 rounded-lg text-[10px] font-mono leading-relaxed border border-slate-200">
                      <div className="flex justify-between items-center text-[9px] mb-1">
                        <span className="text-indigo-700 font-bold">{evt.event_type}</span>
                        <span className={`font-bold ${evt.status === 'SUCCESS' ? 'text-emerald-700' : 'text-rose-700'}`}>{evt.status}</span>
                      </div>
                      <div className="text-slate-600 max-h-12 overflow-y-auto truncate bg-white p-1 rounded border border-slate-150">{evt.payload}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs shadow-sm">
          No policies active. Please run a scenario from the Scenario Center to checkout.
        </div>
      )}
    </div>
  );
}
