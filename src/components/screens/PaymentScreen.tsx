'use client';

import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Wallet,
  Building,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Coins,
  Info
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface PaymentScreenProps {
  proposalId: string;
  onPaymentSuccess: (policyId: string) => void;
}

export default function PaymentScreen({ proposalId, onPaymentSuccess }: PaymentScreenProps) {
  const {
    proposals,
    quoteVersions,
    quotes,
    leads,
    createPaymentRequest,
    processPayment,
    paymentRequests
  } = usePlatform();

  const proposal = proposals.find((p) => p.id === proposalId);
  const qVersion = proposal ? quoteVersions.find((v) => v.id === proposal.quote_version_id) : null;
  const quote = qVersion ? quotes.find((q) => q.id === qVersion.quote_id) : null;
  const lead = quote ? leads.find((l) => l.id === quote.lead_id) : null;

  // Checkout states
  const [payMethod, setPayMethod] = useState<'CREDIT_CARD' | 'E_WALLET' | 'BANK_TRANSFER'>('CREDIT_CARD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);
  const [createdPolicyId, setCreatedPolicyId] = useState('');

  // Auto-set payment method depending on channel for seed scenarios
  useEffect(() => {
    if (lead) {
      if (lead.channel_id === 'ch_momo') {
        setPayMethod('E_WALLET');
      } else if (lead.channel_id === 'ch_bank_rm' || lead.channel_id === 'ch_bank_corp') {
        setPayMethod('BANK_TRANSFER');
      } else {
        setPayMethod('CREDIT_CARD');
      }
    }
  }, [proposalId, lead]);

  if (!proposal || !qVersion) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 text-xs shadow-sm">
        No active proposal selected for payment. Complete the KYC & Underwriting verification to start checkout.
      </div>
    );
  }

  const handleProcessCheckout = () => {
    setIsProcessing(true);

    // Create payment request
    const pr = createPaymentRequest(proposalId, payMethod);

    // Simulate network delay
    setTimeout(() => {
      const ref = `${payMethod.slice(0, 3)}-REF-${Date.now().toString().slice(-6)}`;
      const { success, policy } = processPayment(pr.id, ref, lead?.producer_id || 'SYSTEM');

      setIsProcessing(false);
      if (success && policy) {
        setPaySuccess(true);
        setCreatedPolicyId(policy.id);
      }
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Secure Premium Checkout</h2>
        <p className="text-xs text-slate-500">Mock payment gateway integration to complete contract issuance</p>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            How do we verify premiums are collected? This secure gateway triggers mock external payment webhooks to mark premium as received and locks the transaction snapshot.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: Payment Selector / Success confirmation */}
        <div className="lg:col-span-2">
          {paySuccess ? (
            <div className="bg-white border border-emerald-300 rounded-xl p-8 text-center flex flex-col items-center gap-4 shadow-sm relative overflow-hidden">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mb-2">
                <ShieldCheck className="w-10 h-10" />
              </div>

              <h3 className="text-lg font-bold text-slate-800">Payment Verified & Policy Issued</h3>
              <p className="text-xs text-slate-650 max-w-md leading-relaxed">
                Premium payment has been processed successfully. ABC Insurance Core system has issued policy coverage and computed distribution commissions.
              </p>

              <button
                onClick={() => onPaymentSuccess(createdPolicyId)}
                className="mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-6 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition active:scale-95"
              >
                View Issued Policy <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5 shadow-sm">
              {/* Payment details */}
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-3">
                  1. Choose Payment Instrument
                </span>

                <div className="grid grid-cols-3 gap-3">
                  {/* Option 1: Card */}
                  <div
                    onClick={() => setPayMethod('CREDIT_CARD')}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition select-none shadow-sm ${
                      payMethod === 'CREDIT_CARD'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-650 hover:border-slate-350'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-indigo-650" />
                    <span className="text-xs">Credit/Debit Card</span>
                  </div>

                  {/* Option 2: Wallet */}
                  <div
                    onClick={() => setPayMethod('E_WALLET')}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition select-none shadow-sm ${
                      payMethod === 'E_WALLET'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-650 hover:border-slate-350'
                    }`}
                  >
                    <Wallet className="w-6 h-6 text-pink-500" />
                    <span className="text-xs">MoMo E-Wallet</span>
                  </div>

                  {/* Option 3: Bank */}
                  <div
                    onClick={() => setPayMethod('BANK_TRANSFER')}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition select-none shadow-sm ${
                      payMethod === 'BANK_TRANSFER'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 font-bold'
                        : 'bg-white border-slate-200 text-slate-650 hover:border-slate-350'
                    }`}
                  >
                    <Building className="w-6 h-6 text-sky-600" />
                    <span className="text-xs">Bank Wire Transfer</span>
                  </div>
                </div>
              </div>

              {/* Checkout details confirmation */}
              <div className="border-t border-slate-100 pt-4 flex flex-col gap-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  2. Review Payment Parameters
                </span>

                <div className="flex flex-col gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                  <div className="flex justify-between text-slate-700">
                    <span>Payee:</span>
                    <strong className="text-slate-800">{proposal.kyc_details.fullName}</strong>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>National ID / Registration:</span>
                    <strong className="font-mono text-slate-800">{proposal.kyc_details.nationalId}</strong>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>Associated Channel:</span>
                    <span className="font-mono text-slate-850 font-bold">
                      {lead?.source_channel || lead?.channel_id}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 mt-2 text-indigo-950 font-bold text-sm">
                    <span>Premium Collection Due:</span>
                    <span className="font-mono text-indigo-850 text-base font-black">
                      ${qVersion.final_premium.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleProcessCheckout}
                  disabled={isProcessing}
                  className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-2.5 px-3 rounded-lg shadow-sm cursor-pointer disabled:opacity-50 transition active:scale-95 flex items-center justify-center gap-1.5"
                >
                  {isProcessing ? 'Processing Premium Collection...' : `Authorize Premium Charge ($${qVersion.final_premium.toLocaleString()})`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right column: Invoicing summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-3">
          <span className="text-xs font-bold text-slate-705 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-1">
            Premium Invoicing Ledger
          </span>

          <div className="flex flex-col gap-2">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-700 flex flex-col gap-1.5 leading-normal">
              <div>
                <strong>Policyholder Invoice:</strong>
                <span className="font-mono text-[10px] text-slate-550 block">INV-{Date.now().toString().slice(-6)}</span>
              </div>
              <div>
                <strong>Due date:</strong>
                <span className="block font-mono text-[10px]">{new Date().toLocaleDateString()} (Instant)</span>
              </div>
              <div className="border-t border-slate-200 pt-1.5 mt-1">
                <strong>Premium breakdown:</strong>
                <div className="flex justify-between text-[11px] text-slate-550 mt-1">
                  <span>Standard Gross premium:</span>
                  <span>${qVersion.final_premium.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-550">
                  <span>Applicable Tax (VAT 10%):</span>
                  <span>Included</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 italic mt-2 leading-relaxed">
              * Payment request is generated dynamically under ABC Insurance merchant ID to authorize channel collection webhooks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
