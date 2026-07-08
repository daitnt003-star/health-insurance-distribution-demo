'use client';

import React, { useState } from 'react';
import { Plus, User, Mail, Phone, Calendar, ArrowRight, Play, Info, ShieldCheck, MapPin, Building } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface LeadManagementScreenProps {
  onStartQuote: (leadId: string) => void;
}

export default function LeadManagementScreen({ onStartQuote }: LeadManagementScreenProps) {
  const {
    leads,
    channels,
    partners,
    producers,
    createLead
  } = usePlatform();

  const [showAddLead, setShowAddLead] = useState(false);

  // Form states
  const [prospectName, setProspectName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [channelId, setChannelId] = useState(channels[0]?.id || '');
  const [partnerId, setPartnerId] = useState('');
  const [producerId, setProducerId] = useState('');
  const [productInterest, setProductInterest] = useState('Individual Health 2026');
  
  // Custom branches/staff fields
  const [extStaffCode, setExtStaffCode] = useState('');
  const [extBranchCode, setExtBranchCode] = useState('');

  const handleCreateLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prospectName || !email || !phone) return;

    let sourceSystem = 'INTERNAL_CRM';
    let sourceChannel: 'DIRECT_ONLINE' | 'EWALLET' | 'BANCA' = 'DIRECT_ONLINE';
    
    if (channelId === 'ch_direct') {
      sourceSystem = 'DIRECT_WEBSITE';
      sourceChannel = 'DIRECT_ONLINE';
    } else if (channelId === 'ch_momo') {
      sourceSystem = 'MOMO_MINI_APP';
      sourceChannel = 'EWALLET';
    } else if (channelId === 'ch_banca') {
      sourceSystem = 'BANK_ABC_APP';
      sourceChannel = 'BANCA';
    }

    createLead({
      tenant_id: 'tenant_abc',
      channel_id: channelId,
      partner_id: partnerId || undefined,
      producer_id: producerId || undefined,
      prospect_name: prospectName,
      email,
      phone,
      source_system: sourceSystem,
      source_channel: sourceChannel,
      status: 'NEW',
      product_interest: productInterest,
      external_staff_code: extStaffCode || undefined,
      external_branch_code: extBranchCode || undefined
    });

    setProspectName('');
    setEmail('');
    setPhone('');
    setPartnerId('');
    setProducerId('');
    setExtStaffCode('');
    setExtBranchCode('');
    setShowAddLead(false);
    alert('Lead captured successfully!');
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Page Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Prospects & Lead Pipelines</h2>
          <p className="text-xs text-slate-500">Capture client leads, review channel routing, and initialize quotation journeys</p>
        </div>

        <button
          onClick={() => setShowAddLead(true)}
          className="flex items-center gap-1.5 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Capture Lead
        </button>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            Where are our sales opportunities originating? This pipeline lists prospects from all four distribution sources, displaying external bank staff codes, partner integrations, and product preferences before converting them into actionable quotes.
          </p>
        </div>
      </div>

      {/* Leads Table Container */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Active Pipeline Leads</span>
          <span className="text-[10px] text-slate-450 font-mono">Count: {leads.length} Prospects</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 bg-slate-50/70">
                <th className="p-3">Lead ID</th>
                <th className="p-3">Customer Prospect</th>
                <th className="p-3 font-mono">Source System</th>
                <th className="p-3">Source Channel</th>
                <th className="p-3">Partner App</th>
                <th className="p-3">Ext. Branch / Staff</th>
                <th className="p-3">Assigned RM</th>
                <th className="p-3">Interest Product</th>
                <th className="p-3">Lead Status</th>
                <th className="p-3 text-right">Convert Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs">
              {leads.map((l) => {
                const partner = partners.find((p) => p.id === l.partner_id);
                const channel = channels.find((c) => c.id === l.channel_id);
                const producer = producers.find((p) => p.id === l.producer_id);

                return (
                  <tr key={l.id} className="hover:bg-slate-50/40 transition">
                    <td className="p-3 font-mono text-[10px] text-slate-450">{l.id.toUpperCase()}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-800 flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" /> {l.prospect_name}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-1 flex flex-col gap-0.5">
                        <span className="flex items-center gap-1 font-mono">{l.email}</span>
                        <span className="flex items-center gap-1 font-mono">{l.phone}</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-[10px] text-slate-650 font-bold">{l.source_system}</td>
                    <td className="p-3">
                      <span className="bg-slate-100 text-slate-650 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border border-slate-200 uppercase">
                        {l.source_channel || 'DIRECT_ONLINE'}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 font-medium">{partner?.name || 'None'}</td>
                    <td className="p-3 font-mono text-[10px] text-slate-600">
                      {l.external_branch_code || l.external_staff_code ? (
                        <div>
                          {l.external_branch_code && <span className="block" title="Branch code">Branch: {l.external_branch_code}</span>}
                          {l.external_staff_code && <span className="block text-indigo-700 font-bold" title="Referrer staff code">Staff: {l.external_staff_code}</span>}
                        </div>
                      ) : (
                        <span className="text-slate-400">N/A</span>
                      )}
                    </td>
                    <td className="p-3">
                      {producer ? (
                        <div className="text-slate-700 font-medium">
                          {producer.name}
                          <span className="block text-[9px] text-slate-450 font-mono font-semibold">({producer.code})</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Direct Portal</span>
                      )}
                    </td>
                    <td className="p-3 text-slate-700 font-semibold">{l.product_interest || 'Individual Health 2026'}</td>
                    <td className="p-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                        l.status === 'NEW'
                          ? 'bg-sky-100 text-sky-800 border border-sky-200'
                          : l.status === 'CONVERTED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : l.status === 'QUOTED'
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {['NEW', 'CONTACTED', 'QUOTED'].includes(l.status) ? (
                        <button
                          onClick={() => onStartQuote(l.id)}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-white bg-indigo-650 hover:bg-indigo-600 py-1.5 px-3 rounded-lg transition active:scale-95 cursor-pointer shadow-sm"
                        >
                          Convert to Quote <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[10px] font-bold">Journey Closed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Capture Lead Modal */}
      {showAddLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateLeadSubmit}
            className="bg-white border border-slate-250 rounded-xl p-6 w-full max-w-md flex flex-col gap-4 shadow-xl"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Capture Prospect Client</h3>
              <p className="text-xs text-slate-500">Initialize a lead node to test channel distribution.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Client Full Name</label>
              <input
                type="text"
                value={prospectName}
                onChange={(e) => setProspectName(e.target.value)}
                placeholder="e.g. David Beckham"
                required
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-550 uppercase">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. client@email.com"
                  required
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-550 uppercase">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +84903111222"
                  required
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-550 uppercase">Product Interest</label>
                <select
                  value={productInterest}
                  onChange={(e) => setProductInterest(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  <option value="Individual Health 2026">Individual Health 2026</option>
                  <option value="SME Group Health 2026">SME Group Health 2026</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-550 uppercase">Distribution Channel</label>
                <select
                  value={channelId}
                  onChange={(e) => setChannelId(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  {channels.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {channelId !== 'ch_direct' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-550 uppercase">Partner Organization</label>
                    <select
                      value={partnerId}
                      onChange={(e) => setPartnerId(e.target.value)}
                      required={channelId !== 'ch_direct'}
                      className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                    >
                      <option value="">Select Partner...</option>
                      {partners.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-550 uppercase">Selling Producer / RM</label>
                    <select
                      value={producerId}
                      onChange={(e) => setProducerId(e.target.value)}
                      className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                    >
                      <option value="">None (Self-service partner app)</option>
                      {producers
                        .filter((p) => p.channel_id === channelId)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.code})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {channelId === 'ch_banca' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-550 uppercase font-mono">External Staff Code</label>
                      <input
                        type="text"
                        value={extStaffCode}
                        onChange={(e) => setExtStaffCode(e.target.value)}
                        placeholder="e.g. BANK_RM_001"
                        className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-550 uppercase font-mono">External Branch Code</label>
                      <input
                        type="text"
                        value={extBranchCode}
                        onChange={(e) => setExtBranchCode(e.target.value)}
                        placeholder="e.g. HN_BRANCH_02"
                        className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddLead(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer"
              >
                Capture Lead
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
