'use client';

import React, { useState } from 'react';
import { ShieldCheck, Info, RefreshCw, Layers, Award } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

export default function DistributionProductCatalogScreen() {
  const {
    products,
    productVersions,
    coverages
  } = usePlatform();

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  const activeVersions = selectedProduct
    ? productVersions.filter((v) => v.product_id === selectedProduct.id)
    : [];

  const [activeVersionId, setActiveVersionId] = useState(activeVersions[0]?.id || '');
  const activeVersion = activeVersions.find((v) => v.id === activeVersionId) || activeVersions[0];

  const versionCoverages = activeVersion
    ? coverages.filter((c) => c.product_version_id === activeVersion.id).sort((a, b) => a.display_order - b.display_order)
    : [];

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Title & Status */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Distribution Product Catalog</h2>
          <p className="text-xs text-slate-500">View read-only master product codes and benefit limits synchronized from the Product Rule Engine</p>
        </div>
        <div className="bg-white border border-slate-250 text-[10px] text-slate-600 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-mono shadow-sm">
          <RefreshCw className="w-3.5 h-3.5 text-indigo-650 animate-spin" />
          Rule Engine Status: Connected
        </div>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            What products are cataloged and what benefits do they offer? This screen acts as the read-only catalog synced directly from the Product Rule Engine, serving as the master database for rating, benefit configurations, and waiting periods.
          </p>
        </div>
      </div>

      {/* Warning Banner: External Governance */}
      <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-xl flex gap-3 items-start shadow-sm">
        <ShieldCheck className="w-5 h-5 text-indigo-650 shrink-0 mt-0.5" />
        <div className="text-xs">
          <h4 className="font-bold text-indigo-900 mb-0.5">Product Governance & Master Data Boundary</h4>
          <p className="text-indigo-950 leading-relaxed max-w-4xl font-medium">
            Benefits, deductibles, waiting periods, and base rating models are managed and calculated exclusively by the external **Product Rule Engine**. All values displayed here are read-only sync properties. Sales authorizations, permissions, and channel commission plans are configured in the distribution setup panel.
          </p>
        </div>
      </div>

      {/* Product List Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Side: Product Selector list */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Synchronized Products</span>
          {products.map((p) => {
            const isSelected = p.id === selectedProductId;
            return (
              <button
                key={p.id}
                onClick={() => {
                  setSelectedProductId(p.id);
                  const vers = productVersions.filter((v) => v.product_id === p.id);
                  if (vers.length > 0) {
                    setActiveVersionId(vers[0].id);
                  }
                }}
                className={`w-full p-4 rounded-xl border text-left transition relative overflow-hidden cursor-pointer shadow-sm ${
                  isSelected
                    ? 'bg-white border-indigo-500 ring-2 ring-indigo-500/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="bg-slate-50 text-indigo-800 font-mono text-[9px] font-bold px-2 py-0.5 rounded border border-slate-200">
                    {p.product_code}
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                    p.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {p.status}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-650" /> {p.product_name}
                </h3>
                <div className="text-[10px] text-slate-550 mt-2 font-mono flex items-center justify-between">
                  <span>ID: {p.external_product_id}</span>
                  <span>Synced: {new Date(p.last_synced_at).toLocaleDateString()}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Side: Version Details & Benefits */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {selectedProduct ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5 shadow-sm">
              {/* Product Info Block */}
              <div className="flex justify-between items-start border-b border-slate-100 pb-3.5 gap-4">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Product Details</span>
                  <h3 className="text-sm font-bold text-slate-800">{selectedProduct.product_name}</h3>
                  <span className="text-[10px] text-slate-500 block mt-0.5 font-mono font-semibold">
                    Product Line: HEALTH | Type: {selectedProduct.product_type}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Master Governance</span>
                  <span className="inline-block bg-slate-50 border border-slate-200 text-slate-650 text-[10px] font-bold px-2 py-0.5 rounded font-mono mt-0.5">
                    {selectedProduct.source_system}
                  </span>
                </div>
              </div>

              {/* Version Selector tabs */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-550 uppercase">Product Engine Versions</span>
                <div className="flex gap-2">
                  {activeVersions.map((v) => {
                    const isActive = v.id === activeVersionId;
                    return (
                      <button
                        key={v.id}
                        onClick={() => setActiveVersionId(v.id)}
                        className={`py-1.5 px-3 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                          isActive
                            ? 'bg-indigo-650 border-indigo-650 text-white shadow shadow-indigo-600/10'
                            : 'bg-white border-slate-200 text-slate-650 hover:text-slate-800'
                        }`}
                      >
                        {v.product_version_code}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Version Sync Details */}
              {activeVersion && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-[11px] text-slate-700">
                  <div>
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Engine Code</span>
                    <strong className="font-mono text-slate-800">{activeVersion.product_version_code}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Rule Engine Status</span>
                    <span className="text-emerald-700 font-bold font-mono">{activeVersion.product_engine_status}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Effective Range</span>
                    <span className="font-mono">{activeVersion.effective_from} to {activeVersion.effective_to}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Distribution Status</span>
                    <span className={`font-mono font-bold ${activeVersion.distribution_status === 'enabled' ? 'text-indigo-700' : 'text-slate-600'}`}>
                      {activeVersion.distribution_status.toUpperCase()}
                    </span>
                  </div>
                </div>
              )}

              {/* Benefits / Coverages List */}
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-indigo-650" /> Benefit Configuration & Limits
                  </span>
                  <span className="bg-slate-50 border border-slate-200 text-[9px] text-slate-550 font-bold px-2 py-0.5 rounded">
                    Managed by Product Rule Engine
                  </span>
                </div>

                {versionCoverages.length === 0 ? (
                  <div className="text-slate-500 text-xs text-center py-6">No benefit clauses synced for this version.</div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {versionCoverages.map((cov) => (
                      <div
                        key={cov.id}
                        className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-3 items-center text-xs"
                      >
                        <div className="md:col-span-2">
                          <span className="bg-slate-100 text-slate-650 text-[8px] font-bold px-1.5 py-0.5 rounded font-mono border border-slate-200 mr-2">
                            {cov.benefit_code}
                          </span>
                          <strong className="text-slate-800">{cov.benefit_name}</strong>
                          <div className="text-[9px] text-slate-500 mt-1 font-mono">
                            Waiting Period: {cov.waiting_period} | Display Order: {cov.display_order}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 md:col-span-2 font-mono text-[11px] text-right">
                          <div>
                            <span className="text-[8px] text-slate-450 block uppercase font-mono">Annual Limit</span>
                            <span className="text-indigo-800 font-bold">${cov.limit_amount.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-450 block uppercase font-mono">Deductible</span>
                            <span className="text-slate-700 font-semibold">${cov.deductible.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-slate-500 text-xs text-center py-12">Select a product to view catalog properties.</div>
          )}
        </div>
      </div>
    </div>
  );
}
