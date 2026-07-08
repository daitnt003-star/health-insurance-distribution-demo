'use client';

import React, { useState } from 'react';
import { Plus, ShieldCheck, HelpCircle, Check, Link, Map, Info, X, ShieldAlert, BadgeCheck } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

export default function PartnerSetupScreen() {
  const {
    partners,
    channels,
    partnerChannels,
    partnerProductAuthorizations,
    products,
    producers,
    addPartner,
    addPartnerChannel,
    addPartnerProductAuth
  } = usePlatform();

  const [showAddPartner, setShowAddPartner] = useState(false);
  const [showAddChannelLink, setShowAddChannelLink] = useState(false);
  const [showAddAuth, setShowAddAuth] = useState(false);

  // Form states
  const [partName, setPartName] = useState('');
  const [partCode, setPartCode] = useState('');
  const [partType, setPartType] = useState('E-Wallet');

  const [linkPartnerId, setLinkPartnerId] = useState(partners[0]?.id || '');
  const [linkChannelId, setLinkChannelId] = useState(channels[0]?.id || '');

  const [authPartnerChannelId, setAuthPartnerChannelId] = useState(partnerChannels[0]?.id || '');
  const [authProductId, setAuthProductId] = useState(products[0]?.id || '');

  const [authProducerId, setAuthProducerId] = useState('');
  const [authDistStatus, setAuthDistStatus] = useState<'enabled' | 'disabled'>('enabled');
  const [authCanQuote, setAuthCanQuote] = useState(true);
  const [authCanSubmit, setAuthCanSubmit] = useState(true);
  const [authCanBind, setAuthCanBind] = useState(true);
  const [authCanCollect, setAuthCanCollect] = useState(true);
  const [authMaxDiscount, setAuthMaxDiscount] = useState(10);
  const [authValidFrom, setAuthValidFrom] = useState('2026-01-01');
  const [authValidTo, setAuthValidTo] = useState('2028-12-31');
  const [authStatus, setAuthStatus] = useState<'draft' | 'active' | 'retired'>('active');

  const handleCreatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partName || !partCode) return;

    addPartner({
      id: `part_${partCode.toLowerCase()}`,
      name: partName,
      code: partCode.toUpperCase(),
      type: partType
    });
    setPartName('');
    setPartCode('');
    setShowAddPartner(false);
  };

  const handleCreateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkPartnerId || !linkChannelId) return;

    addPartnerChannel({
      id: `pc_${linkPartnerId.replace('part_', '')}_${linkChannelId.replace('ch_', '')}`,
      partner_id: linkPartnerId,
      channel_id: linkChannelId,
      status: 'ACTIVE' as const
    });
    setShowAddChannelLink(false);
  };

  const handleCreateAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authPartnerChannelId || !authProductId) return;

    addPartnerProductAuth({
      id: `ppa_${authPartnerChannelId}_${authProductId.replace('prod_', '')}_${Date.now()}`,
      partner_channel_id: authPartnerChannelId,
      product_id: authProductId,
      producer_id: authProducerId || undefined,
      distribution_status: authDistStatus,
      can_quote: authCanQuote,
      can_submit: authCanSubmit,
      can_bind: authCanBind,
      can_collect_payment: authCanCollect,
      max_discount_pct: Number(authMaxDiscount),
      valid_from: authValidFrom,
      valid_to: authValidTo,
      status: authStatus
    });
    setShowAddAuth(false);
    setAuthProducerId('');
    setAuthDistStatus('enabled');
    setAuthCanQuote(true);
    setAuthCanSubmit(true);
    setAuthCanBind(true);
    setAuthCanCollect(true);
    setAuthMaxDiscount(10);
    setAuthStatus('active');
  };

  // Matrix Data representation based on seed + standard direct configs
  const matrixRows = [
    {
      partnerName: 'MoMo Wallet App',
      productName: 'Individual Health 2026',
      productCode: 'prod_ind_2026',
      canQuote: true,
      canSubmit: true,
      canBind: true,
      canCollect: true,
      maxDiscount: '10%',
      validity: '2026-01-01 to 2028-12-31',
      status: 'Active',
      ruleTip: 'MoMo can sell only Individual Health. Mapped to EWALLET channel.'
    },
    {
      partnerName: 'MoMo Wallet App',
      productName: 'SME Group Health 2026',
      productCode: 'prod_sme_2026',
      canQuote: false,
      canSubmit: false,
      canBind: false,
      canCollect: false,
      maxDiscount: '0%',
      validity: 'N/A',
      status: 'Not Authorized',
      ruleTip: 'MoMo is barred from corporate/SME sales.'
    },
    {
      partnerName: 'Bank ABC (Bancassurance)',
      productName: 'Individual Health 2026',
      productCode: 'prod_ind_2026',
      canQuote: true,
      canSubmit: true,
      canBind: true,
      canCollect: true,
      maxDiscount: '15%',
      validity: '2026-01-01 to 2028-12-31',
      status: 'Active',
      ruleTip: 'Bank RM Gold can configure and instantly bind individual policies.'
    },
    {
      partnerName: 'Bank ABC (Bancassurance)',
      productName: 'SME Group Health 2026',
      productCode: 'prod_sme_2026',
      canQuote: true,
      canSubmit: true,
      canBind: false, // Bank ABC cannot bind SME Group Health before underwriting approval
      canCollect: true,
      maxDiscount: '10%',
      validity: '2026-01-01 to 2028-12-31',
      status: 'Active',
      ruleTip: 'Binding blocked until manual Underwriting review & loading is resolved.'
    },
    {
      partnerName: 'Direct Online Website',
      productName: 'Individual Health 2026',
      productCode: 'prod_ind_2026',
      canQuote: true,
      canSubmit: true,
      canBind: true,
      canCollect: true,
      maxDiscount: '3%',
      validity: '2026-01-01 to 2028-12-31',
      status: 'Active',
      ruleTip: 'Direct website retail campaign authorized.'
    },
    {
      partnerName: 'Direct Online Website',
      productName: 'SME Group Health 2026',
      productCode: 'prod_sme_2026',
      canQuote: false,
      canSubmit: false,
      canBind: false,
      canCollect: false,
      maxDiscount: '0%',
      validity: 'N/A',
      status: 'Not Authorized',
      ruleTip: 'Direct web does not support corporate group enrollment.'
    },
    {
      partnerName: 'Internal Telesales',
      productName: 'Individual Health 2026',
      productCode: 'prod_ind_2026',
      canQuote: true,
      canSubmit: true,
      canBind: true,
      canCollect: true,
      maxDiscount: '5%',
      validity: '2026-01-01 to 2028-12-31',
      status: 'Active',
      ruleTip: 'In-house sales staff authorized for Individual Health 2026.'
    }
  ];

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Partner & Channel Setup</h2>
          <p className="text-xs text-slate-500">Configure corporate partner credentials, link channels, and manage product selling matrices & discount limits</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddPartner(true)}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold py-2 px-3 rounded-lg border border-slate-350 shadow-sm cursor-pointer transition active:scale-95"
          >
            <Plus className="w-4 h-4 text-slate-500" /> Add Partner
          </button>
          <button
            onClick={() => setShowAddChannelLink(true)}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold py-2 px-3 rounded-lg border border-slate-350 shadow-sm cursor-pointer transition active:scale-95"
          >
            <Link className="w-3.5 h-3.5 text-slate-500" /> Link Channel
          </button>
          <button
            onClick={() => setShowAddAuth(true)}
            className="flex items-center gap-1.5 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer transition active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" /> Grant Permission
          </button>
        </div>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            Which partner is allowed to sell what product, with what limits? This screen defines the product authorization parameters, such as restricting MoMo from corporate SME plans and blocking Bank ABC from binding group contracts before manual underwriting verification.
          </p>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Product Selling Permission Matrix</span>
          <span className="text-[10px] text-slate-400 font-mono">Active Rules Governance Matrix</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 bg-slate-50/70">
                <th className="p-3">Partner / Link</th>
                <th className="p-3">Product Name</th>
                <th className="p-3 text-center">Can Quote</th>
                <th className="p-3 text-center">Can Submit</th>
                <th className="p-3 text-center">Can Bind</th>
                <th className="p-3 text-center">Can Pay</th>
                <th className="p-3 text-center">Max Disc.</th>
                <th className="p-3">Valid Timeline</th>
                <th className="p-3">Status</th>
                <th className="p-3">Distribution Restriction Rules & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-xs">
              {matrixRows.map((row, idx) => {
                const isActive = row.status === 'Active';
                return (
                  <tr key={idx} className={`hover:bg-slate-50/40 transition ${!isActive ? 'opacity-60 bg-slate-50/10' : ''}`}>
                    <td className="p-3 font-bold text-slate-800">{row.partnerName}</td>
                    <td className="p-3 font-semibold text-slate-700">{row.productName}</td>
                    
                    {/* Can Quote */}
                    <td className="p-3 text-center">
                      {row.canQuote ? (
                        <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-rose-500 mx-auto" />
                      )}
                    </td>

                    {/* Can Submit */}
                    <td className="p-3 text-center">
                      {row.canSubmit ? (
                        <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-rose-500 mx-auto" />
                      )}
                    </td>

                    {/* Can Bind */}
                    <td className="p-3 text-center">
                      {row.canBind ? (
                        <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 uppercase" title="Underwriting Approval Required">
                          UW Req.
                        </span>
                      )}
                    </td>

                    {/* Can Pay */}
                    <td className="p-3 text-center">
                      {row.canCollect ? (
                        <Check className="w-4 h-4 text-emerald-500 mx-auto" />
                      ) : (
                        <X className="w-4 h-4 text-rose-500 mx-auto" />
                      )}
                    </td>

                    {/* Max Discount */}
                    <td className="p-3 text-center font-mono font-bold text-slate-700">{row.maxDiscount}</td>

                    {/* Validity */}
                    <td className="p-3 text-slate-550 font-mono text-[10px]">{row.validity}</td>

                    {/* Status */}
                    <td className="p-3">
                      <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-850 border border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {row.status}
                      </span>
                    </td>

                    {/* Rule Tip */}
                    <td className="p-3 text-slate-600 text-[10px] italic leading-relaxed">{row.ruleTip}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid of Partners & Linked Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Partner Organizations Registry */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[280px]">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-3">
            Registered Partner Organizations
          </span>
          <div className="flex-1 overflow-y-auto flex flex-col gap-2">
            {partners.map((p) => (
              <div key={p.id} className="p-3 rounded-lg border border-slate-150 bg-slate-50/50 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-800">{p.name}</h4>
                  <span className="text-[10px] text-slate-450 font-mono">Code: {p.code} | Type: {p.type}</span>
                </div>
                <span className="bg-indigo-50 border border-indigo-200 text-indigo-750 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">
                  ACTIVE PARTNER
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Linked Channels Registry */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[280px]">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-3">
            Connected Channels Links
          </span>
          <div className="flex-1 overflow-y-auto flex flex-col gap-2">
            {partnerChannels.map((pc) => {
              const part = partners.find((p) => p.id === pc.partner_id);
              const chan = channels.find((c) => c.id === pc.channel_id);
              return (
                <div key={pc.id} className="p-3 rounded-lg border border-slate-150 bg-slate-50/50 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-850">{part?.name} Connected Link</h4>
                    <span className="text-[10px] text-slate-450 font-mono">
                      Partner: {part?.code} → Channel: {chan?.name} ({chan?.code})
                    </span>
                  </div>
                  <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">
                    LINK CONNECTED
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Partner Modal */}
      {showAddPartner && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePartner}
            className="bg-white border border-slate-250 rounded-xl p-6 w-full max-w-md flex flex-col gap-4 shadow-xl"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Register New Partner</h3>
              <p className="text-xs text-slate-500">Add a new corporate partner or digital platform participant.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Partner Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Grab Mini App"
                value={partName}
                onChange={(e) => setPartName(e.target.value)}
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-550 uppercase">Partner Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GRAB"
                  value={partCode}
                  onChange={(e) => setPartCode(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono uppercase"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-550 uppercase">Partner Type</label>
                <select
                  value={partType}
                  onChange={(e) => setPartType(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  <option value="E-Wallet">E-Wallet Platform</option>
                  <option value="Bank">Bancassurance Bank</option>
                  <option value="Retail Broker">Retail Broker</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowAddPartner(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer"
              >
                Create Partner
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Link Channel Modal */}
      {showAddChannelLink && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateLink}
            className="bg-white border border-slate-250 rounded-xl p-6 w-full max-w-md flex flex-col gap-4 shadow-xl"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Connect Channel to Partner</h3>
              <p className="text-xs text-slate-500">Map an existing distribution channel to an authorized partner.</p>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Select Partner</label>
              <select
                value={linkPartnerId}
                onChange={(e) => setLinkPartnerId(e.target.value)}
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-550 uppercase">Select Distribution Channel</label>
              <select
                value={linkChannelId}
                onChange={(e) => setLinkChannelId(e.target.value)}
                className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
              >
                {channels
                  .filter((c) => c.id !== 'ch_direct')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 mt-2">
              <button
                type="button"
                onClick={() => setShowAddChannelLink(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer"
              >
                Establish Link
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grant Authorization Modal */}
      {showAddAuth && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateAuth}
            className="bg-white border border-slate-250 rounded-xl p-6 w-full max-w-lg flex flex-col gap-3.5 shadow-xl overflow-y-auto max-h-[90vh]"
          >
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Configure Selling Permission</h3>
              <p className="text-xs text-slate-500">Establish selling parameters, toggles, and limits for this product distribution route.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Select Partner Channel</label>
                <select
                  value={authPartnerChannelId}
                  onChange={(e) => setAuthPartnerChannelId(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  {partnerChannels.map((pc) => {
                    const part = partners.find((p) => p.id === pc.partner_id);
                    const chan = channels.find((c) => c.id === pc.channel_id);
                    return (
                      <option key={pc.id} value={pc.id}>
                        {part?.code} - {chan?.name}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Select Product</label>
                <select
                  value={authProductId}
                  onChange={(e) => setAuthProductId(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.product_name} ({p.product_code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Restricted to Producer (Optional)</label>
                <select
                  value={authProducerId}
                  onChange={(e) => setAuthProducerId(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  <option value="">All Producers (Unrestricted)</option>
                  {producers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Distribution Status</label>
                <select
                  value={authDistStatus}
                  onChange={(e) => setAuthDistStatus(e.target.value as 'enabled' | 'disabled')}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                >
                  <option value="enabled">Enabled (Authorized to sell)</option>
                  <option value="disabled">Disabled (Temporarily blocked)</option>
                </select>
              </div>
            </div>

            {/* Selling actions checkboxes */}
            <div>
              <span className="text-[9px] font-bold text-slate-550 uppercase tracking-wider block mb-2">Allowed Selling Actions Toggles</span>
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={authCanQuote}
                    onChange={(e) => setAuthCanQuote(e.target.checked)}
                    className="w-4 h-4 text-indigo-650 rounded"
                  />
                  Can Quote (Prepare calculations)
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={authCanSubmit}
                    onChange={(e) => setAuthCanSubmit(e.target.checked)}
                    className="w-4 h-4 text-indigo-650 rounded"
                  />
                  Can Submit (Submit Proposal)
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={authCanBind}
                    onChange={(e) => setAuthCanBind(e.target.checked)}
                    className="w-4 h-4 text-indigo-650 rounded"
                  />
                  Can Bind (Issue certificate instantly)
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={authCanCollect}
                    onChange={(e) => setAuthCanCollect(e.target.checked)}
                    className="w-4 h-4 text-indigo-650 rounded"
                  />
                  Can Collect Payment (API collection)
                </label>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Max Campaign Discount (%)</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="100"
                  value={authMaxDiscount}
                  onChange={(e) => setAuthMaxDiscount(Number(e.target.value))}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Valid From</label>
                <input
                  type="date"
                  required
                  value={authValidFrom}
                  onChange={(e) => setAuthValidFrom(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-bold text-slate-550 uppercase">Valid To</label>
                <input
                  type="date"
                  required
                  value={authValidTo}
                  onChange={(e) => setAuthValidTo(e.target.value)}
                  className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddAuth(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer"
              >
                Establish Selling Route
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
