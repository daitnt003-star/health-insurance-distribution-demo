'use client';

import React, { useState } from 'react';
import { Plus, Users, Shield, BadgeCheck, Edit2, Info } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { ProducerLevel } from '@/types/insurance';

export default function ProducerSetupScreen() {
  const {
    producers,
    partners,
    channels,
    producerLevelAssignments,
    addProducer,
    updateProducerLevel,
    getProducerActiveLevel
  } = usePlatform();

  const [showAddProducer, setShowAddProducer] = useState(false);
  const [showLevelUpdate, setShowLevelUpdate] = useState(false);

  // Form states
  const [prodName, setProdName] = useState('');
  const [prodCode, setProdCode] = useState('');
  const [prodEmail, setProdEmail] = useState('');
  const [prodPartnerId, setProdPartnerId] = useState('');
  const [prodChannelId, setProdChannelId] = useState(channels[0]?.id || '');

  const [selectedProdId, setSelectedProdId] = useState('');
  const [newLevel, setNewLevel] = useState<ProducerLevel>('Bank RM Gold');

  const handleCreateProducer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodCode || !prodEmail) return;

    const newProd = {
      id: `prod_${prodCode.toLowerCase()}`,
      name: prodName,
      code: prodCode.toUpperCase(),
      partner_id: prodPartnerId || undefined,
      channel_id: prodChannelId,
      email: prodEmail,
      status: 'ACTIVE' as const
    };

    addProducer(newProd);
    setProdName('');
    setProdCode('');
    setProdEmail('');
    setProdPartnerId('');
    setShowAddProducer(false);
    alert('Sales Producer registered successfully!');
  };

  const handleUpdateLevel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProdId) return;

    updateProducerLevel(selectedProdId, newLevel);
    setShowLevelUpdate(false);
    alert('Producer grade updated successfully!');
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Page Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Producers & Relationship Managers</h2>
          <p className="text-xs text-slate-500">Manage internal sales teams, bank RMs, e-wallet integrations, and their commission tiers</p>
        </div>

        <button
          onClick={() => setShowAddProducer(true)}
          className="flex items-center gap-1.5 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Sales Producer
        </button>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            Who are the licensed producers selling health insurance? This registry assigns domain-specific hierarchy levels (e.g. Bank RM Gold, Partner Platform) to individual sales representatives, directly influencing their incentive percentages in the commission ledger.
          </p>
        </div>
      </div>

      {/* Producers Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Registered Selling Agents</span>
          <span className="text-[10px] text-slate-450 font-mono font-semibold">Count: {producers.length} Producers</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 bg-slate-50/70">
                <th className="p-3">Name / Code</th>
                <th className="p-3">Channel Mapping</th>
                <th className="p-3">Partner Affiliate</th>
                <th className="p-3">Current Grade Level</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs text-slate-700">
              {producers.map((prod) => {
                const partner = partners.find((p) => p.id === prod.partner_id);
                const channel = channels.find((c) => c.id === prod.channel_id);
                const activeLevel = getProducerActiveLevel(prod.id, new Date().toISOString());

                return (
                  <tr key={prod.id} className="hover:bg-slate-50/40 transition">
                    <td className="p-3 font-semibold text-slate-800">
                      <div className="font-bold text-slate-850">{prod.name}</div>
                      <div className="text-[10px] text-slate-450 font-mono mt-0.5">{prod.code} • {prod.email}</div>
                    </td>
                    <td className="p-3">
                      <span className="font-medium text-slate-700">{channel?.name || 'Direct'}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-slate-600 font-medium">{partner?.name || 'ABC Insurance (Internal)'}</span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-200 text-indigo-750 px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase font-mono shadow-sm">
                        <Shield className="w-2.5 h-2.5 text-indigo-650" /> {activeLevel}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-0.5 text-emerald-800 font-bold">
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-650" /> Active
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedProdId(prod.id);
                          setNewLevel(activeLevel);
                          setShowLevelUpdate(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-700 bg-white border border-slate-250 hover:bg-slate-50 py-1.5 px-3 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-slate-500" /> Promotion / Grade Shift
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Producer Modal */}
      {showAddProducer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateProducer}
            className="bg-white border border-slate-250 rounded-xl p-6 w-full max-w-md flex flex-col gap-4 shadow-xl"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Register Sales Producer</h3>
              <p className="text-xs text-slate-500">Add sales agent, corporate broker, or Bancassurance RM to the platform.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Full Name</label>
              <input
                type="text"
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="e.g. David Beckham"
                required
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Producer Code (Unique ID)</label>
              <input
                type="text"
                value={prodCode}
                onChange={(e) => setProdCode(e.target.value)}
                placeholder="e.g. RM_DAVID"
                required
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono uppercase"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Email Address</label>
              <input
                type="email"
                value={prodEmail}
                onChange={(e) => setProdEmail(e.target.value)}
                placeholder="e.g. david.b@bankabc.com"
                required
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Affiliated Distribution Channel</label>
              <select
                value={prodChannelId}
                onChange={(e) => setProdChannelId(e.target.value)}
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              >
                {channels.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Partner Affiliation (Optional)</label>
              <select
                value={prodPartnerId}
                onChange={(e) => setProdPartnerId(e.target.value)}
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              >
                <option value="">None (ABC Internal Sales)</option>
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddProducer(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer"
              >
                Register RM
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grade Shift Modal */}
      {showLevelUpdate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdateLevel}
            className="bg-white border border-slate-250 rounded-xl p-6 w-full max-w-sm flex flex-col gap-4 shadow-xl"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Promotion & Grade Assignment</h3>
              <p className="text-xs text-slate-500">Updates producer tier. Valid at policy issue date to calculate commission transaction.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Select Target Grade Tier</label>
              <select
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value as ProducerLevel)}
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              >
                <option value="System Producer">System Producer</option>
                <option value="Internal Gold">Internal Gold</option>
                <option value="Bank RM Silver">Bank RM Silver</option>
                <option value="Bank RM Gold">Bank RM Gold</option>
                <option value="Partner Platform">Partner Platform</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowLevelUpdate(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer"
              >
                Confirm Grade Shift
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
