'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  FileText,
  Users,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Clock,
  Info,
  DollarSign,
  UserCheck,
  Filter,
  CheckCircle2,
  XCircle,
  Building,
  Star,
  Coins
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

export default function DashboardScreen() {
  const {
    tenants,
    products,
    leads,
    policies,
    uwReferrals,
    statusHistory,
    integrationEvents,
    commissionTransactions,
    producers
  } = usePlatform();

  // Filter States for Integration Event Log
  const [filterScenario, setFilterScenario] = useState('ALL');
  const [filterType, setFilterType] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterPartner, setFilterPartner] = useState('ALL');

  // Compute metrics
  const totalGWP = policies.reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0);
  const totalPolicies = policies.length;
  const pendingUWCount = uwReferrals.filter((r) => r.status === 'PENDING').length;
  const failedEventsCount = integrationEvents.filter((e) => e.status === 'FAILED').length;
  const totalCommissionPayable = commissionTransactions.reduce((sum, tx) => sum + tx.commission_amount, 0);

  // Mapped channel stats
  const channelGWP = {
    Direct: policies
      .filter((p) => p.distribution_snapshot.channel_id === 'ch_direct')
      .reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0),
    MoMo: policies
      .filter((p) => p.distribution_snapshot.channel_id === 'ch_momo')
      .reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0),
    Bank: policies
      .filter((p) => p.distribution_snapshot.channel_id === 'ch_banca')
      .reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0)
  };

  const channelPolicies = {
    Direct: policies.filter((p) => p.distribution_snapshot.channel_id === 'ch_direct').length,
    MoMo: policies.filter((p) => p.distribution_snapshot.channel_id === 'ch_momo').length,
    Bank: policies.filter((p) => p.distribution_snapshot.channel_id === 'ch_banca').length
  };

  const partnerGWP = {
    MOMO: policies
      .filter((p) => p.distribution_snapshot.partner_id === 'part_momo')
      .reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0),
    BANK_ABC: policies
      .filter((p) => p.distribution_snapshot.partner_id === 'part_bank_abc')
      .reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0)
  };

  // Top Producer aggregation
  const producerGWPList = producers.map((prod) => {
    const prodPolicies = policies.filter((p) => p.distribution_snapshot.selling_producer_id === prod.id);
    const gwp = prodPolicies.reduce((sum, p) => sum + (p.distribution_snapshot.total_premium || 0), 0);
    const target = prod.id === 'prod_bank_rm_002' ? 300000000 : prod.id === 'prod_bank_rm_001' ? 15000000 : 10000000;
    const pct = Math.min(100, Math.round((gwp / target) * 100));

    return {
      id: prod.id,
      name: prod.name,
      code: prod.code,
      gwp,
      target,
      achievementPct: pct
    };
  }).sort((a, b) => b.gwp - a.gwp);

  // Filtered Integration Events List
  const filteredEvents = integrationEvents.filter((evt) => {
    // 1. Scenario Filter
    if (filterScenario !== 'ALL') {
      const payloadLower = evt.payload.toLowerCase();
      if (filterScenario === 'A' && !payloadLower.includes('scenario_a') && !payloadLower.includes('hl-2026-000001')) return false;
      if (filterScenario === 'B' && !payloadLower.includes('scenario_b') && !payloadLower.includes('hl-2026-000002') && !payloadLower.includes('momo')) return false;
      if (filterScenario === 'C' && !payloadLower.includes('scenario_c') && !payloadLower.includes('hl-2026-000003') && !payloadLower.includes('rm_001')) return false;
      if (filterScenario === 'D' && !payloadLower.includes('scenario_d') && !payloadLower.includes('hl-2026-000004') && !payloadLower.includes('manufacturing')) return false;
    }

    // 2. Event Type Filter
    if (filterType !== 'ALL' && evt.event_type !== filterType) return false;

    // 3. Status Filter
    if (filterStatus !== 'ALL' && evt.status !== filterStatus) return false;

    // 4. Partner Filter
    if (filterPartner !== 'ALL') {
      const payloadLower = evt.payload.toLowerCase();
      if (filterPartner === 'MOMO' && !payloadLower.includes('momo')) return false;
      if (filterPartner === 'BANK_ABC' && !payloadLower.includes('bank') && !payloadLower.includes('banca')) return false;
      if (filterPartner === 'DIRECT' && (payloadLower.includes('momo') || payloadLower.includes('bank') || payloadLower.includes('banca'))) return false;
    }

    return true;
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Title & Tenant status */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Business Control Dashboard</h2>
          <p className="text-xs text-slate-500">Real-time health insurance distribution performance overview for ABC Insurance</p>
        </div>

        <div className="flex items-center gap-2.5 bg-white border border-slate-200 py-1.5 px-3 rounded-lg text-xs shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-slate-600 font-bold">Active Tenant:</span>
          <span className="text-indigo-700 font-black">{tenants[0]?.name || 'ABC Insurance Group'}</span>
        </div>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            How are our multi-channel sales performing? This analytics dashboard aggregates Gross Written Premium (GWP) by channel and partner, tracks individual relationship managers' target metrics, and monitors automated integration webhooks.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total GWP */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Total GWP</span>
            <DollarSign className="w-4 h-4 text-indigo-650" />
          </div>
          <h3 className="text-lg font-black text-slate-850 font-mono">${totalGWP.toLocaleString()}</h3>
          <span className="text-[10px] text-emerald-600 font-bold">Aggregate GWP Collected</span>
        </div>

        {/* Policies Issued */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Policies Issued</span>
            <FileText className="w-4 h-4 text-indigo-650" />
          </div>
          <h3 className="text-lg font-black text-slate-855 font-mono">{totalPolicies}</h3>
          <span className="text-[10px] text-slate-500 font-medium">Active health contracts</span>
        </div>

        {/* Commission Payable */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Commissions</span>
            <Coins className="w-4 h-4 text-indigo-650" />
          </div>
          <h3 className="text-lg font-black text-slate-855 font-mono">${totalCommissionPayable.toLocaleString()}</h3>
          <span className="text-[10px] text-slate-500 font-medium">To partner platforms & RMs</span>
        </div>

        {/* Pending Underwriting */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">UW Referrals</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <h3 className="text-lg font-black text-slate-855 font-mono">{pendingUWCount}</h3>
          <span className="text-[10px] text-slate-500 font-medium">Referred cases pending</span>
        </div>

        {/* Failed Integrations */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Failed Events</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <h3 className="text-lg font-black text-slate-855 font-mono">{failedEventsCount}</h3>
          <span className="text-[10px] text-slate-500 font-medium">Gateway sync errors</span>
        </div>
      </div>

      {/* Channel Volume & Partner GWP split panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Channel Volume */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
            Channel Distribution (GWP & Policy Volume)
          </h3>
          <div className="flex flex-col gap-3">
            {/* Direct */}
            <div>
              <div className="flex justify-between text-xs text-slate-700 font-bold mb-1">
                <span>Direct Online self-service</span>
                <span>${channelGWP.Direct.toLocaleString()} ({channelPolicies.Direct} policies)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${totalGWP ? (channelGWP.Direct / totalGWP) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* MoMo */}
            <div>
              <div className="flex justify-between text-xs text-slate-700 font-bold mb-1">
                <span>MoMo Mini App Wallet Link</span>
                <span>${channelGWP.MoMo.toLocaleString()} ({channelPolicies.MoMo} policies)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-pink-500 h-full rounded-full"
                  style={{ width: `${totalGWP ? (channelGWP.MoMo / totalGWP) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Bank */}
            <div>
              <div className="flex justify-between text-xs text-slate-700 font-bold mb-1">
                <span>Bank ABC Bancassurance RM</span>
                <span>${channelGWP.Bank.toLocaleString()} ({channelPolicies.Bank} policies)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-sky-500 h-full rounded-full"
                  style={{ width: `${totalGWP ? (channelGWP.Bank / totalGWP) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Partner GWP Split */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2">
            Intermediary Partner GWP Share
          </h3>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">MOMO WALLET</span>
              <span className="text-xl font-black text-pink-700 font-mono">${partnerGWP.MOMO.toLocaleString()}</span>
              <span className="text-[9px] text-slate-500 block mt-1">GWP via mini app checkout</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
              <span className="text-[10px] text-slate-400 block font-bold uppercase">BANK ABC</span>
              <span className="text-xl font-black text-sky-700 font-mono">${partnerGWP.BANK_ABC.toLocaleString()}</span>
              <span className="text-[9px] text-slate-500 block mt-1">GWP via bancassurance sales</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Producers & KPI Achievement Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
          Relationship Manager Sales KPIs Achievement
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 uppercase font-bold text-slate-500 bg-slate-50">
                <th className="p-3">Staff Code</th>
                <th className="p-3">RM / Producer Name</th>
                <th className="p-3 font-mono">Actual GWP</th>
                <th className="p-3 font-mono">Target GWP</th>
                <th className="p-3">Achievement Rate (%)</th>
                <th className="p-3">KPI status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {producerGWPList.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/50 transition">
                  <td className="p-3 font-mono font-bold text-slate-700">{prod.code}</td>
                  <td className="p-3 font-semibold text-slate-850">{prod.name}</td>
                  <td className="p-3 font-mono font-bold">${prod.gwp.toLocaleString()}</td>
                  <td className="p-3 font-mono text-slate-500">${prod.target.toLocaleString()}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-black text-indigo-750 shrink-0 w-8">{prod.achievementPct}%</span>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-650 h-full rounded-full"
                          style={{ width: `${prod.achievementPct}%` }}
                        ></div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                      prod.achievementPct >= 90
                        ? 'bg-emerald-100 text-emerald-800'
                        : prod.achievementPct >= 50
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      {prod.achievementPct >= 90 ? 'TARGET MET' : prod.achievementPct >= 50 ? 'ON TRACK' : 'PENDING'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Integration Event Logs with Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-2 flex-wrap gap-2">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-indigo-600 animate-pulse" /> Mock API Integration Event Queue
          </h3>
          <span className="text-[10px] text-slate-450 font-mono">Real-time webhook queue: {filteredEvents.length} events</span>
        </div>

        {/* Filter Controls Panel */}
        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Filter API Queue:</span>
          </div>

          {/* Scenario */}
          <div className="flex flex-col gap-0.5">
            <label className="text-[9px] font-bold text-slate-450 uppercase">Scenario</label>
            <select
              value={filterScenario}
              onChange={(e) => setFilterScenario(e.target.value)}
              className="bg-white border border-slate-200 text-xs rounded-lg py-1 px-2.5 font-medium text-slate-800"
            >
              <option value="ALL">All Scenarios</option>
              <option value="A">Scenario A (Direct)</option>
              <option value="B">Scenario B (MoMo)</option>
              <option value="C">Scenario C (Bank RM)</option>
              <option value="D">Scenario D (SME Corp)</option>
            </select>
          </div>

          {/* Event Type */}
          <div className="flex flex-col gap-0.5">
            <label className="text-[9px] font-bold text-slate-450 uppercase">Event Type</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-white border border-slate-200 text-xs rounded-lg py-1 px-2.5 font-medium text-slate-800"
            >
              <option value="ALL">All Event Types</option>
              <option value="PRODUCT_SYNC">PRODUCT_SYNC</option>
              <option value="PRODUCT_ELIGIBILITY_CHECK">PRODUCT_ELIGIBILITY_CHECK</option>
              <option value="PRODUCT_PREMIUM_CALCULATION">PRODUCT_PREMIUM_CALCULATION</option>
              <option value="PRODUCT_REFERRAL_EVALUATION">PRODUCT_REFERRAL_EVALUATION</option>
              <option value="KYC_VERIFICATION">KYC_VERIFICATION</option>
              <option value="PAYMENT_RECEIVED">PAYMENT_RECEIVED</option>
              <option value="POLICY_ISSUED">POLICY_ISSUED</option>
              <option value="COMMISSION_POSTED">COMMISSION_POSTED</option>
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-0.5">
            <label className="text-[9px] font-bold text-slate-450 uppercase">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white border border-slate-200 text-xs rounded-lg py-1 px-2.5 font-medium text-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="FAILED">FAILED</option>
            </select>
          </div>

          {/* Partner */}
          <div className="flex flex-col gap-0.5">
            <label className="text-[9px] font-bold text-slate-450 uppercase">Partner</label>
            <select
              value={filterPartner}
              onChange={(e) => setFilterPartner(e.target.value)}
              className="bg-white border border-slate-200 text-xs rounded-lg py-1 px-2.5 font-medium text-slate-800"
            >
              <option value="ALL">All Partners</option>
              <option value="MOMO">MoMo App</option>
              <option value="BANK_ABC">Bank ABC</option>
              <option value="DIRECT">Direct Channels</option>
            </select>
          </div>
        </div>

        {/* Events Queue Queue */}
        <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
          {filteredEvents.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-12">No integration events match current filter guidelines.</p>
          ) : (
            filteredEvents.map((evt) => (
              <div key={evt.id} className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-xs font-mono">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-bold text-indigo-750">{evt.event_type}</span>
                  <span className={`text-[10px] font-bold flex items-center gap-1 ${evt.status === 'SUCCESS' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {evt.status === 'SUCCESS' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {evt.status}
                  </span>
                </div>
                <div className="text-slate-650 text-[10px] max-h-16 overflow-y-auto bg-white p-2 rounded border border-slate-200 mt-1 overflow-x-auto whitespace-pre-wrap">
                  {evt.payload}
                </div>
                <div className="text-[9px] text-slate-500 mt-1.5 text-right font-semibold">
                  {new Date(evt.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
