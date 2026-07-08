'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  UserCheck,
  ShieldAlert,
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  CheckCircle,
  XCircle,
  HelpCircle,
  Info,
  Building,
  User,
  Activity,
  UserPlus
} from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface ProposalScreenProps {
  selectedQuoteVersionId: string;
  onProceedToPayment: (proposalId: string) => void;
}

export default function ProposalScreen({
  selectedQuoteVersionId,
  onProceedToPayment
}: ProposalScreenProps) {
  const {
    proposals,
    uwReferrals,
    quoteVersions,
    quotes,
    leads,
    createProposal,
    processUWReferral
  } = usePlatform();

  // Selected proposal for review
  const [selectedProposalId, setSelectedProposalId] = useState('');

  // KYC Form states
  const [fullName, setFullName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [dob, setDob] = useState('1990-01-01');
  const [gender, setGender] = useState('MALE');
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(65);
  const [hasPreExisting, setHasPreExisting] = useState(false);
  const [preExistingDetails, setPreExistingDetails] = useState('');
  const [sumInsured, setSumInsured] = useState(50000);

  // Corporate Specific States
  const [groupSize, setGroupSize] = useState(120);
  const [claimsRatio, setClaimsRatio] = useState(85);

  // Underwriter review states
  const [selectedReferralId, setSelectedReferralId] = useState('');
  const [uwNotes, setUwNotes] = useState('');

  const qVersion = quoteVersions.find((v) => v.id === selectedQuoteVersionId);
  const quote = qVersion ? quotes.find((q) => q.id === qVersion.quote_id) : null;
  const lead = quote ? leads.find((l) => l.id === quote.lead_id) : null;

  // Auto-complete KYC based on lead prospect name
  useEffect(() => {
    if (lead) {
      setFullName(lead.prospect_name);
      setNationalId(lead.channel_id === 'ch_momo' ? 'MOMO-KYC-998877' : '031090123456');

      // Pre-fill sum insured depending on standard care or corp plan
      if (quote?.product_version_id.includes('sme')) {
        setSumInsured(250000); // Trigger UW referral for high Sum Insured
      } else {
        setSumInsured(50000);
      }
    }
  }, [selectedQuoteVersionId, lead, quote]);

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuoteVersionId || !fullName || !nationalId) return;

    const isCorporate = quote?.product_version_id.includes('sme');

    const { proposal, referral } = createProposal(
      selectedQuoteVersionId,
      {
        fullName,
        nationalId,
        dob,
        gender,
        height: Number(height),
        weight: Number(weight),
        hasPreExistingConditions: hasPreExisting,
        preExistingDetails: hasPreExisting ? preExistingDetails : undefined,
        sumInsured: Number(sumInsured),
        group_size: isCorporate ? groupSize : undefined,
        previous_claim_ratio: isCorporate ? claimsRatio : undefined
      },
      lead?.producer_id || 'SYSTEM'
    );

    setSelectedProposalId(proposal.id);
    if (referral) {
      setSelectedReferralId(referral.id);
    }
    alert('Proposal & Declarations submitted successfully! Routing to Underwriting rules engine...');
  };

  const handleUnderwriterDecision = (action: 'APPROVED' | 'REJECTED') => {
    if (!selectedReferralId) return;
    const isCorporate = quote?.product_version_id.includes('sme');
    const loadingVal = isCorporate && action === 'APPROVED' ? 0.15 : 0;
    processUWReferral(selectedReferralId, action, uwNotes, loadingVal, 'UW_OFFICER_ABC');
    setUwNotes('');
    alert(`Underwriter Decision Processed: ${action}`);
  };

  const getProspectNameForReferral = (refObj: any) => {
    if (!refObj) return 'Prospect';
    const prop = proposals.find((p) => p.id === refObj.proposal_id);
    return prop?.kyc_details.fullName || 'Prospect';
  };

  const currentProposal = proposals.find((p) => p.id === selectedProposalId) || proposals[0];
  const pendingReferrals = uwReferrals.filter((r) => r.status === 'PENDING');
  const selectedReferral = uwReferrals.find((r) => r.id === selectedReferralId) || pendingReferrals[0];

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto py-2">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-800">Proposal, KYC & Underwriting Gateway</h2>
        <p className="text-xs text-slate-500">Complete customer KYC, declare health histories, and process underwriting risk assessment</p>
      </div>

      {/* Screen Business Purpose Explanation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3 shadow-sm">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">What business question does this screen solve?</h3>
          <p className="text-xs text-slate-650 mt-1 leading-relaxed">
            Does the prospect meet our risk guidelines? This gateway evaluates health history declarations, applies loading parameters for corporate cases (Scenario D), and allows manual Underwriter review for complex referrals before issuing policies.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: Proposal Form & Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Proposal status card if exists */}
          {currentProposal ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-5 shadow-sm">
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[9px] font-bold text-slate-450 uppercase block">Active Proposal File</span>
                  <h3 className="text-sm font-bold text-slate-800">{currentProposal.kyc_details.fullName}</h3>
                  <span className="text-[10px] text-slate-500 font-mono block">Proposal ID: {currentProposal.id}</span>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span className="text-slate-500 uppercase">KYC Check:</span>
                    <span className={`px-2 py-0.5 rounded ${
                      currentProposal.kyc_status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {currentProposal.kyc_status}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] font-bold">
                    <span className="text-slate-500 uppercase">UW Decision:</span>
                    <span className={`px-2 py-0.5 rounded uppercase ${
                      currentProposal.uw_status === 'AUTO_APPROVED' || currentProposal.uw_status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : currentProposal.uw_status === 'REFERRED'
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {currentProposal.uw_status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Display KYC details summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-lg text-slate-700 border border-slate-200">
                {currentProposal.kyc_details.group_size ? (
                  <>
                    <div>
                      <span className="text-[9px] text-slate-450 block font-bold">SME Group Size</span>
                      <strong className="text-slate-850 font-mono">{currentProposal.kyc_details.group_size} employees</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-450 block font-bold">Previous Claims Ratio</span>
                      <strong className="text-amber-705 font-mono">{currentProposal.kyc_details.previous_claim_ratio}%</strong>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-450 block font-bold">Declared Sum Insured</span>
                      <span className="font-bold text-slate-850 font-mono">${currentProposal.kyc_details.sumInsured.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-450 block font-bold">UW Premium Loading</span>
                      <span className={`font-bold font-mono ${currentProposal.kyc_details.underwriter_loading ? 'text-rose-700' : 'text-slate-500'}`}>
                        {currentProposal.kyc_details.underwriter_loading ? `+${currentProposal.kyc_details.underwriter_loading * 100}% Loading` : 'None'}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <span className="text-[9px] text-slate-455 block font-bold">DOB / Gender</span>
                      {currentProposal.kyc_details.dob} ({currentProposal.kyc_details.gender})
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-455 block font-bold">Height / Weight</span>
                      {currentProposal.kyc_details.height}cm / {currentProposal.kyc_details.weight}kg
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-455 block font-bold">Declared Sum Insured</span>
                      <span className="font-bold text-slate-850 font-mono">${currentProposal.kyc_details.sumInsured.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-455 block font-bold">Pre-Existing Conditions</span>
                      <span className={currentProposal.kyc_details.hasPreExistingConditions ? 'text-amber-700 font-bold' : 'text-slate-500'}>
                        {currentProposal.kyc_details.hasPreExistingConditions ? 'Declared' : 'None'}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Action row to proceed to payment */}
              <div className="flex justify-end border-t border-slate-100 pt-4">
                {currentProposal.uw_status === 'AUTO_APPROVED' || currentProposal.uw_status === 'APPROVED' ? (
                  <button
                    onClick={() => onProceedToPayment(currentProposal.id)}
                    className="bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm transition active:scale-95"
                  >
                    Proceed to Payment Gateway <ArrowRight className="w-4 h-4" />
                  </button>
                ) : currentProposal.uw_status === 'REFERRED' ? (
                  <div className="flex items-center gap-2 bg-amber-50 border border-amber-250 p-3 rounded-lg text-amber-800 text-xs">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>Underwriting referral is pending decision. Please review and approve in the Underwriter Review Panel on the right.</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-rose-50 border border-rose-250 p-3 rounded-lg text-rose-800 text-xs">
                    <XCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>This proposal has been REJECTED by Underwriting and cannot be converted to a policy.</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Proposal Form input */
            <form onSubmit={handleSubmitProposal} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
              <div>
                <h3 className="text-sm font-bold text-slate-805 uppercase tracking-wider">Configure Proposal & Declarations</h3>
                <p className="text-xs text-slate-500">Specify medical risks and customer KYC info to trigger Underwriting rules evaluation.</p>
              </div>

              {selectedQuoteVersionId ? (
                <>
                  {quote?.product_version_id.includes('sme') ? (
                    /* Corporate Form */
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Corporate Client Name</label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Business Registration Number</label>
                          <input
                            type="text"
                            value={nationalId}
                            onChange={(e) => setNationalId(e.target.value)}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono uppercase"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Group Size (Employees)</label>
                          <input
                            type="number"
                            value={groupSize}
                            onChange={(e) => setGroupSize(Number(e.target.value))}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Previous Claims Ratio (%)</label>
                          <input
                            type="number"
                            value={claimsRatio}
                            onChange={(e) => setClaimsRatio(Number(e.target.value))}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-indigo-700 uppercase">Sum Insured Limit ($)</label>
                          <input
                            type="number"
                            value={sumInsured}
                            onChange={(e) => setSumInsured(Number(e.target.value))}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Individual Form */
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Prospect Full Name</label>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">National ID Number</label>
                          <input
                            type="text"
                            value={nationalId}
                            onChange={(e) => setNationalId(e.target.value)}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-550 uppercase">Date of Birth</label>
                          <input
                            type="date"
                            value={dob}
                            onChange={(e) => setDob(e.target.value)}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-550 uppercase">Prospect Gender</label>
                          <select
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium"
                          >
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                          </select>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-indigo-705 uppercase">Sum Insured Limit ($)</label>
                          <input
                            type="number"
                            value={sumInsured}
                            onChange={(e) => setSumInsured(Number(e.target.value))}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-550 uppercase font-mono">Height (cm)</label>
                          <input
                            type="number"
                            value={height}
                            onChange={(e) => setHeight(Number(e.target.value))}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-slate-550 uppercase font-mono">Weight (kg)</label>
                          <input
                            type="number"
                            value={weight}
                            onChange={(e) => setWeight(Number(e.target.value))}
                            required
                            className="bg-white border border-slate-200 text-xs rounded-lg py-2.5 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium font-mono"
                          />
                        </div>
                      </div>

                      {/* Declared health condition */}
                      <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col gap-2.5">
                        <label className="flex items-center gap-2.5 font-bold text-slate-800 cursor-pointer text-xs select-none">
                          <input
                            type="checkbox"
                            checked={hasPreExisting}
                            onChange={(e) => setHasPreExisting(e.target.checked)}
                            className="w-4 h-4 rounded text-indigo-650 border-slate-300"
                          />
                          Declare Pre-Existing Medical Conditions?
                        </label>
                        {hasPreExisting && (
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-bold text-slate-500 uppercase">Pre-existing Disease Details</label>
                            <textarea
                              value={preExistingDetails}
                              onChange={(e) => setPreExistingDetails(e.target.value)}
                              placeholder="e.g. Asthma, Hypertension, Diabetes"
                              required={hasPreExisting}
                              className="bg-white border border-slate-200 text-xs rounded-lg py-2 px-3 focus:outline-none focus:border-indigo-500 text-slate-850 font-medium h-16 resize-none"
                            ></textarea>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-2.5 px-3 rounded-lg shadow-sm cursor-pointer transition active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    Submit Proposal & KYC <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="text-xs text-slate-550 border border-dashed border-slate-200 bg-slate-50 py-8 text-center rounded-xl">
                  Select a quote version first using the journey configurations.
                </div>
              )}
            </form>
          )}
        </div>

        {/* Right column: Underwriting Desk Review Panel */}
        <div className="flex flex-col gap-6">
          {/* Underwriter manually reviews referred cases */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col gap-4">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-indigo-650" /> Underwriter Officer Desk
            </span>

            {selectedReferral ? (
              <div className="flex flex-col gap-3">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs flex flex-col gap-1.5">
                  <div className="flex justify-between font-bold text-slate-800 border-b border-slate-200 pb-1 mb-1">
                    <span>Referred Case details</span>
                    <span className="text-[10px] text-amber-700 bg-amber-50 px-1 py-0.2 rounded font-mono uppercase">
                      {selectedReferral.status}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-450 block uppercase font-bold">Referral ID</span>
                    <strong className="font-mono text-slate-700">{selectedReferral.id}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-455 block uppercase font-bold">Client Prospect</span>
                    <strong className="text-slate-850">{getProspectNameForReferral(selectedReferral)}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-455 block uppercase font-bold">Referral Reason</span>
                    <span className="text-amber-800 font-medium block leading-normal">{selectedReferral.reason}</span>
                  </div>
                </div>

                {selectedReferral.status === 'PENDING' ? (
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Underwriter Review Comments</label>
                    <textarea
                      value={uwNotes}
                      onChange={(e) => setUwNotes(e.target.value)}
                      placeholder="e.g. Risk check matches acceptable guidelines. Loading factor of 15% applied to premium rules basis."
                      required
                      className="bg-white border border-slate-200 text-xs rounded-lg py-2 px-3 focus:outline-none focus:border-indigo-500 text-slate-855 font-medium h-16 resize-none"
                    ></textarea>

                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => handleUnderwriterDecision('REJECTED')}
                        className="bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold py-2 px-3 rounded-lg shadow-sm border border-rose-200 cursor-pointer text-center"
                      >
                        Decline Risk
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUnderwriterDecision('APPROVED')}
                        className="bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold py-2 px-3 rounded-lg shadow-sm cursor-pointer text-center"
                      >
                        Approve & Load
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-xs text-slate-650 flex flex-col gap-1 text-[11px] leading-relaxed">
                    <div>
                      <strong>Evaluator Officer:</strong> {selectedReferral.assigned_to || 'System'}
                    </div>
                    <div>
                      <strong>Result Date:</strong> {new Date().toLocaleDateString()}
                    </div>
                    <div>
                      <strong>Decided status:</strong> <span className={selectedReferral.status === 'APPROVED' ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>{selectedReferral.status}</span>
                    </div>
                    {selectedReferral.underwriter_notes && (
                      <div className="mt-1.5 italic bg-white p-2 rounded border border-slate-150">
                        "{selectedReferral.underwriter_notes}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">No pending manual referrals require underwriter action.</p>
            )}
          </div>

          {/* Referred pipeline lists */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col h-[200px] shadow-sm">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block border-b border-slate-100 pb-2 mb-3">
              Referrals Inbox Queue
            </span>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2">
              {uwReferrals.map((ref) => {
                const isSelected = selectedReferralId === ref.id;
                return (
                  <button
                    key={ref.id}
                    onClick={() => setSelectedReferralId(ref.id)}
                    className={`p-2.5 rounded-lg border text-left text-xs flex flex-col gap-0.5 transition cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/50 border-indigo-350 text-indigo-950 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <div className="flex justify-between items-center font-bold">
                      <span className="truncate">{getProspectNameForReferral(ref)}</span>
                      <span className={`text-[8px] px-1 py-0.2 rounded font-mono uppercase ${
                        ref.status === 'PENDING' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-650'
                      }`}>
                        {ref.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 truncate mt-1">Reason: {ref.reason}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
