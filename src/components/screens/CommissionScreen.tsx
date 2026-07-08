'use client';

import React, { useState } from 'react';
import {
  BadgePercent,
  ShieldAlert,
  Award,
  RefreshCw,
  CheckCircle,
  Coins,
  AlertTriangle,
  UserCheck,
  Building,
  AlertCircle,
  Info,
  Calculator
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';
import { CommissionTransaction } from '@/types/insurance';

export default function CommissionScreen() {
  const {
    commissionTransactions,
    policies,
    recalculateCommissionForPolicyId,
    recalculateAllCommissions
  } = usePlatform();

  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [recalculatingAll, setRecalculatingAll] = useState(false);
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);

  const selectedTx = commissionTransactions.find(t => t.commission_txn_id === selectedTxId) || commissionTransactions[0];

  const handleRecalculateSingle = async (policyId: string) => {
    setLoadingMap((prev) => ({ ...prev, [policyId]: true }));
    await new Promise((resolve) => setTimeout(resolve, 500));
    recalculateCommissionForPolicyId(policyId);
    setLoadingMap((prev) => ({ ...prev, [policyId]: false }));
  };

  const handleRecalculateAll = async () => {
    setRecalculatingAll(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    recalculateAllCommissions();
    setRecalculatingAll(false);
  };

  // Summaries Calculations
  const totalCommissionPayable = commissionTransactions.reduce((sum, tx) => sum + tx.commission_amount, 0);
  
  const momoCommission = commissionTransactions
    .filter((tx) => tx.recipient_id === 'part_momo')
    .reduce((sum, tx) => sum + tx.commission_amount, 0);
    
  const bankAbcCommission = commissionTransactions
    .filter((tx) => tx.recipient_id === 'part_bank_abc')
    .reduce((sum, tx) => sum + tx.commission_amount, 0);

  const rmIncentive = commissionTransactions
    .filter((tx) => tx.recipient_type === 'PRODUCER' && tx.transaction_type === 'PRODUCER_INCENTIVE')
    .reduce((sum, tx) => sum + tx.commission_amount, 0);

  const policiesWithNoTxns = policies.filter(
    (p) => !commissionTransactions.some((tx) => tx.policy_id === p.id)
  );
  
  const policiesMissingCommissionCount = policiesWithNoTxns.length;

  // Validation Warnings Checks
  const warnings: { type: 'error' | 'warning'; message: string; policyNo?: string }[] = [];

  policiesWithNoTxns.forEach((p) => {
    warnings.push({
      type: 'warning',
      message: `Policy is missing all commission transactions in the ledger.`,
      policyNo: p.policy_number
    });
  });

  policies.forEach((p) => {
    if (!p.distribution_snapshot.producer_level_assignment_id && p.distribution_snapshot.channel_id !== 'ch_direct') {
      warnings.push({
        type: 'error',
        message: `Producer level assignment is missing from the policy distribution snapshot.`,
        policyNo: p.policy_number
      });
    }
  });

  const duplicateKeys = new Set<string>();
  const seenKeys = new Set<string>();
  commissionTransactions.forEach((tx) => {
    const key = `${tx.policy_id}_${tx.commission_rule_id}_${tx.recipient_id}`;
    if (seenKeys.has(key)) {
      duplicateKeys.add(key);
    } else {
      seenKeys.add(key);
    }
  });

  duplicateKeys.forEach((key) => {
    const matchingTx = commissionTransactions.find(
      (tx) => `${tx.policy_id}_${tx.commission_rule_id}_${tx.recipient_id}` === key
    );
    if (matchingTx) {
      warnings.push({
        type: 'error',
        message: `Duplicate commission transaction entry found for rule ${matchingTx.commission_rule_id}.`,
        policyNo: matchingTx.policy_no
      });
    }
  });

  const totalErrors = warnings.filter((w) => w.type === 'error').length;

  // Find policy mapping for selected tx
  const selectedPolicyObj = selectedTx ? policies.find(p => p.id === selectedTx.policy_id) : null;

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Commissions Ledger</h2>
          <p className="text-xs text-slate-500">Manage partner revenue shares, staff incentives, and audited calculations from snapshots</p>
        </div>

        <button
          onClick={handleRecalculateAll}
          disabled={recalculatingAll}
          className="flex items-center justify-center gap-2 bg-indigo-650 hover:bg-indigo-600 disabled:bg-indigo-750 text-white text-xs font-bold py-2.5 px-4 rounded-lg shadow-sm cursor-pointer transition active:scale-95 shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${recalculatingAll ? 'animate-spin' : ''}`} />
          {recalculatingAll ? 'Recalculating...' : 'Recalculate All Commission'}
        </button>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            How are commissions split and is the ledger audit-ready? This screen reconciles revenue share payouts to platform partners and individual RM incentive commissions, verifying that payouts match original policy snapshot variables.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Payable card */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 relative overflow-hidden shadow-sm col-span-2 md:col-span-1 lg:col-span-1">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Total Payable</span>
          <h3 className="text-lg font-black text-indigo-750 font-mono">${totalCommissionPayable.toLocaleString()}</h3>
          <span className="text-[10px] text-slate-500 font-medium">Platform gross payouts</span>
        </div>

        {/* MoMo card */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">MoMo share</span>
          <h3 className="text-base font-black text-slate-800 font-mono">${momoCommission.toLocaleString()}</h3>
          <span className="text-[9px] text-indigo-700 font-bold uppercase">15% rev share</span>
        </div>

        {/* Bank ABC card */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Bank ABC share</span>
          <h3 className="text-base font-black text-slate-800 font-mono">${bankAbcCommission.toLocaleString()}</h3>
          <span className="text-[9px] text-indigo-700 font-bold uppercase">20% rev share</span>
        </div>

        {/* RM Incentive card */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">RM Incentives</span>
          <h3 className="text-base font-black text-slate-800 font-mono">${rmIncentive.toLocaleString()}</h3>
          <span className="text-[9px] text-indigo-700 font-bold uppercase">3% gold incentive</span>
        </div>

        {/* Audit warnings card */}
        <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-1.5 shadow-sm">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Missing/Errors</span>
          <h3 className="text-base font-black text-rose-600 font-mono">
            {policiesMissingCommissionCount} / {totalErrors}
          </h3>
          <span className="text-[10px] text-slate-500 font-medium">Validation Alerts</span>
        </div>
      </div>

      {/* Warnings Panel */}
      {warnings.length > 0 && (
        <div className="bg-rose-50 border border-rose-250 rounded-xl p-4 flex flex-col gap-3 shadow-sm">
          <div className="flex items-center gap-2 border-b border-rose-200 pb-2">
            <AlertTriangle className="w-4 h-4 text-rose-700 font-bold" />
            <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider">
              Commission Ledger Integrity Validation warnings
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[140px] overflow-y-auto pr-2">
            {warnings.map((w, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg border text-xs bg-white border-rose-200 text-rose-900 flex items-start gap-2.5 leading-relaxed shadow-sm"
              >
                <AlertCircle className="w-4 h-4 text-rose-650 shrink-0 mt-0.5" />
                <div>
                  <strong>{w.policyNo ? `[Policy ${w.policyNo}] ` : ''}</strong>
                  {w.message}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Split Details: Ledger list & explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Ledger Table */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Commission Transactions Ledger</span>
            <span className="text-[10px] text-slate-400 font-mono">Transactions: {commissionTransactions.length}</span>
          </div>

          <div className="overflow-x-auto">
            {commissionTransactions.length === 0 ? (
              <div className="text-xs text-slate-500 text-center py-12">
                No commission transactions calculated. Click "Recalculate All" to run rules.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500 bg-slate-50/70">
                    <th className="p-3">Policy Number</th>
                    <th className="p-3">Recipient Name / Type</th>
                    <th className="p-3">Transaction Type</th>
                    <th className="p-3">Eligible Premium</th>
                    <th className="p-3">Rate</th>
                    <th className="p-3">Payout Amount</th>
                    <th className="p-3">Audit Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 text-xs">
                  {commissionTransactions.map((tx) => {
                    const isSelected = selectedTx?.commission_txn_id === tx.commission_txn_id;
                    const isSingleLoading = loadingMap[tx.policy_id] || false;

                    return (
                      <tr key={tx.commission_txn_id} className={`hover:bg-slate-50/40 transition ${isSelected ? 'bg-indigo-50/20 font-semibold' : ''}`}>
                        <td className="p-3 font-mono font-bold text-slate-800">{tx.policy_no}</td>

                        <td className="p-3">
                          <span className="font-bold text-slate-800 block">{tx.recipient_name}</span>
                          <span className="text-[8px] text-indigo-700 font-bold block uppercase">{tx.recipient_type}</span>
                        </td>

                        <td className="p-3">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            tx.transaction_type === 'REVENUE_SHARE'
                              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                              : tx.transaction_type === 'PRODUCER_INCENTIVE'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-550 border border-slate-200'
                          }`}>
                            {tx.transaction_type}
                          </span>
                        </td>

                        <td className="p-3 font-mono text-slate-700">${tx.eligible_premium.toLocaleString()}</td>
                        <td className="p-3 font-mono font-bold text-slate-800">{tx.rate}%</td>
                        <td className="p-3 font-mono font-black text-indigo-700">${tx.commission_amount.toLocaleString()}</td>

                        <td className="p-3">
                          <div className="flex gap-1.5 justify-end">
                            <button
                              onClick={() => setSelectedTxId(tx.commission_txn_id)}
                              className="text-[10px] font-bold bg-white border border-slate-250 hover:bg-slate-50 text-slate-650 py-1 px-2 rounded shadow-sm cursor-pointer"
                            >
                              Explain
                            </button>
                            <button
                              onClick={() => handleRecalculateSingle(tx.policy_id)}
                              disabled={isSingleLoading}
                              className="p-1 bg-white border border-slate-250 rounded hover:bg-slate-50 text-slate-500 hover:text-slate-800 cursor-pointer disabled:opacity-40"
                              title="Recalculate Policy Commissions"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isSingleLoading ? 'animate-spin' : ''}`} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right column: Explanation Panel */}
        <div>
          {selectedTx && selectedPolicyObj ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <Calculator className="w-4 h-4 text-indigo-650" />
                <span className="text-xs font-bold text-slate-850 uppercase tracking-wider">Calculation Explanation Panel</span>
              </div>

              <div className="text-xs leading-relaxed flex flex-col gap-3">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col gap-1.5">
                  <div className="font-bold text-slate-800 text-xs border-b border-slate-200 pb-1 mb-1">
                    Matching Rule Attributes
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-450 block uppercase font-bold">Matched Commission Plan</span>
                    <strong className="font-mono text-slate-700 block">{selectedTx.commission_plan_id}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-450 block uppercase font-bold">Matched Rule Code</span>
                    <strong className="font-mono text-slate-700 block">{selectedTx.commission_rule_id}</strong>
                  </div>
                </div>

                <div className="flex flex-col gap-2 bg-slate-50 border border-slate-200 p-3 rounded-lg">
                  <div className="font-bold text-slate-800 text-xs border-b border-slate-200 pb-1 mb-1">
                    Snapshot Date & Level Verification
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Policy Issue Date:</span>
                    <strong className="font-mono text-slate-700">{selectedPolicyObj.distribution_snapshot.issue_date}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Producer Level Assignment:</span>
                    <strong className="text-indigo-850">{selectedPolicyObj.distribution_snapshot.producer_level_at_issue || 'System Producer'}</strong>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 mt-1">
                    <span className="text-slate-500">Level Assignment ID:</span>
                    <span className="font-mono text-[9px] text-slate-500 break-all">{selectedPolicyObj.distribution_snapshot.producer_level_assignment_id || 'N/A'}</span>
                  </div>
                </div>

                <div className="bg-indigo-50 border border-indigo-200 p-3.5 rounded-lg flex flex-col gap-1 text-indigo-950 font-medium">
                  <div className="font-bold text-indigo-900 text-xs border-b border-indigo-200 pb-1 mb-1.5 uppercase">
                    Payout Formula Summary
                  </div>
                  <div className="flex justify-between">
                    <span>Eligible Premium Basis:</span>
                    <span className="font-mono">${selectedTx.eligible_premium.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Applied Commission Rate:</span>
                    <span className="font-mono">{selectedTx.rate}%</span>
                  </div>
                  <div className="border-t border-indigo-200 pt-1.5 mt-1.5 flex justify-between font-bold text-indigo-900 text-sm">
                    <span>Payout Amount:</span>
                    <span className="font-mono">${selectedTx.commission_amount.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] text-indigo-800 italic mt-2 bg-white/60 p-2 rounded leading-relaxed border border-indigo-150">
                    Formula: Eligible Premium (${selectedTx.eligible_premium.toLocaleString()}) * Rate ({selectedTx.rate}%) = Commission Amount (${selectedTx.commission_amount.toLocaleString()})
                  </div>
                </div>

                <div className="text-[10px] text-slate-500 italic mt-1 leading-normal">
                  * Note: Calculations are derived from the immutable policy snap at issuance, preventing promotions from changing historical ledger payouts retrospectively.
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 text-xs shadow-sm">
              Select a transaction row and click "Explain" to audit its calculation formula.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
