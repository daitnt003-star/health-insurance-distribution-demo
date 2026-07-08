'use client';

import React from 'react';
import { ArrowRight, Info, CheckCircle2, ShieldAlert, AlertTriangle, Play, HelpCircle } from 'lucide-react';
import { usePlatform } from '@/context/PlatformContext';

interface Step {
  title: string;
  tab: string;
  description: string;
  ruleExplanation: string;
}

interface Scenario {
  id: string;
  name: string;
  description: string;
  steps: Step[];
  demoHints: {
    demonstrates: string;
    checkData: string;
    expectedSnapshot: string;
    expectedCommission: string;
  };
}

export const scenariosData: Record<string, Scenario> = {
  A: {
    id: 'A',
    name: 'Direct Online Care',
    description: 'Simulates a customer purchasing Individual Health 2026 directly on the public web portal. Shows self-service checkout, web campaign discount, and zero commission.',
    demoHints: {
      demonstrates: 'Direct self-service online portal with zero intermediary commission.',
      checkData: 'Verify that the policy issue snapshot records direct system origin.',
      expectedSnapshot: 'source_system = DIRECT_WEBSITE, selling_producer_id = prod_direct_sys',
      expectedCommission: '$0.00 (No commission rules matched)'
    },
    steps: [
      {
        title: 'Lead Creation',
        tab: 'leads',
        description: 'Customer visits the ABC website and enters basic contact information.',
        ruleExplanation: 'Source Portal: DIRECT_WEBSITE, Channel: DIRECT_ONLINE, Partner: None, Selling Producer: DIRECT_ONLINE_SYSTEM.'
      },
      {
        title: 'Quote Configuration',
        tab: 'quote-detail',
        description: 'Configure standard individual health coverage riders. Web campaign discount of 3% is auto-applied.',
        ruleExplanation: 'Discount Rules: Web Campaign Discount (3% rate, campaign_id: CAMP_WEB_3, priority 1) is matched and applied.'
      },
      {
        title: 'Proposal & KYC',
        tab: 'proposal',
        description: 'Enter personal details for KYC. Under age 60 and sum insured < $100k triggers auto-approval.',
        ruleExplanation: 'Underwriting Engine: Age and sum insured meet auto-underwriting limits, resulting in AUTO_APPROVED status.'
      },
      {
        title: 'Mock Payment',
        tab: 'payment',
        description: 'Mock credit card payment checkout to trigger policy generation.',
        ruleExplanation: 'Payment: Generates a PAYMENT_RECEIVED integration event to notify the core ledger.'
      },
      {
        title: 'Policy & Commission',
        tab: 'policy-detail',
        description: 'Review issued policy. Observe the channel snapshot details and commission ledgers.',
        ruleExplanation: 'Snapshot Rules: Snapshots channel: DIRECT_ONLINE, partner: None, producer: DIRECT_ONLINE_SYSTEM. Commission: None ($0.00).'
      }
    ]
  },
  B: {
    id: 'B',
    name: 'MoMo Mini App Purchase',
    description: 'Simulates an end-user buying health coverage from within the MoMo Wallet App. Demonstrates Partner Channel Authorization check, discount campaigns, MoMo Platform Producer mapping, and 15% MoMo Revenue Share commissions.',
    demoHints: {
      demonstrates: 'E-Wallet API partner integration with discount campaigns and automatic revshare.',
      checkData: 'Verify partner_id = part_momo and commission_amount = $1,104,000.',
      expectedSnapshot: 'channel_id = ch_momo, partner_id = part_momo, rate = 15%',
      expectedCommission: '$1,104,000 paid to MoMo Platform (15% rate)'
    },
    steps: [
      {
        title: 'Lead Creation',
        tab: 'leads',
        description: 'User taps the ABC Insurance icon inside the MoMo App, capturing user details via API.',
        ruleExplanation: 'Channel Link: MoMo (E-Wallet) is mapped to EWALLET channel. Selling Producer: MOMO_PLATFORM_PRODUCER.'
      },
      {
        title: 'Authorization & Quote',
        tab: 'quote-detail',
        description: 'Product authorization is verified. Select coverages. MoMo campaign discount of 8% is auto-applied.',
        ruleExplanation: 'Authorization: Verifies HEALTH_IND_2026 is active on MOMO channel. Discount: MoMo Campaign (8% rate, campaign_id: CAMP_MOMO_8) applied.'
      },
      {
        title: 'Proposal & KYC',
        tab: 'proposal',
        description: 'Fill in KYC data retrieved from MoMo profile. National ID and Full Name are auto-completed.',
        ruleExplanation: 'Integration Event: KYC details verified against MoMo KYC API. Underwriting evaluates standard health limits.'
      },
      {
        title: 'E-Wallet Payment',
        tab: 'payment',
        description: 'Mock instant e-wallet checkout. Generates API callback webhook logs.',
        ruleExplanation: 'Integration Event: Callback mock created. Policy is issued automatically upon success.'
      },
      {
        title: 'Policy & Commission',
        tab: 'policy-detail',
        description: 'Review policy and commissions generated.',
        ruleExplanation: 'Commission Engine: Policy snapshots selling_producer_id: MOMO_PLATFORM_PRODUCER. Commission calculated at default rule of 15% paid to MoMo.'
      }
    ]
  },
  C: {
    id: 'C',
    name: 'Bank App Lead assigned to RM',
    description: 'Simulates a lead captured inside Bank ABC App, assigned to BANKABC_RM_001. The RM applies a 5% bank campaign discount, runs KYC, and binds. Shows double commission split (20% Bank ABC revenue share + 3% individual RM incentive).',
    demoHints: {
      demonstrates: 'Bancassurance lead assignment, staff sales assists, and double-split commissions.',
      checkData: 'Verify that commission transactions include both Bank ABC platform and RM001.',
      expectedSnapshot: 'partner_id = part_bank_abc, selling_producer_id = prod_bank_rm_001',
      expectedCommission: '$1,900,000 (20% Bank ABC Share) + $285,000 (3% RM Gold incentive)'
    },
    steps: [
      {
        title: 'Lead Capture',
        tab: 'leads',
        description: 'Prospect details logged in Bank App. Assigned to relationship manager BANKABC_RM_001.',
        ruleExplanation: 'Bancassurance Assign: Mapped to BANCA channel, Bank ABC, RM001, Branch HCM01.'
      },
      {
        title: 'Quote Selection & Config',
        tab: 'quote-detail',
        description: 'RM configures quote with prospect. Bank campaign discount of 5% is auto-applied.',
        ruleExplanation: 'Discount Engine: Bank Campaign Discount (5% rate, campaign_id: CAMP_BANK_5) is resolved and stackable.'
      },
      {
        title: 'Proposal Form & KYC',
        tab: 'proposal',
        description: 'RM completes proposal form with the customer. Auto-approved.',
        ruleExplanation: 'Underwriting limits check passes automatically.'
      },
      {
        title: 'Payment Checkout',
        tab: 'payment',
        description: 'Mock bank account debit checkout.',
        ruleExplanation: 'Triggers POLICY_ISSUED event payload upon success.'
      },
      {
        title: 'Policy & Commission Split',
        tab: 'policy-detail',
        description: 'Review double commission transactions.',
        ruleExplanation: 'Commission Rules: 20% paid to Bank ABC + 3% individual incentive paid to BANKABC_RM_001.'
      }
    ]
  },
  D: {
    id: 'D',
    name: 'SME Corporate Health',
    description: 'Simulates a corporate sale to ABC Manufacturing (120 employees). High claims history (85%) triggers manual underwriting. Underwriter applies +15% premium loading before approval. RM receives no incentive for group health.',
    demoHints: {
      demonstrates: 'SME group manual underwriting, premium loading rules, and individual RM exclusions.',
      checkData: 'Confirm policy has +15% premium loading and commission has NO RM Gold incentive.',
      expectedSnapshot: 'product_id = prod_sme_2026, loading = 15%, RM incentive excluded',
      expectedCommission: '$55,200,000 (20% Bank ABC revenue share only)'
    },
    steps: [
      {
        title: 'Corporate Lead',
        tab: 'leads',
        description: 'Corporate RM logging lead for ABC Manufacturing (120 employees).',
        ruleExplanation: 'SME Lead: Mapped to BANCA channel, Bank ABC, Corporate RM BANKABC_CORP_RM_002.'
      },
      {
        title: 'SME Quote Config',
        tab: 'quote-detail',
        description: 'Select SME Group Health 2026 product version.',
        ruleExplanation: 'Product Rule Engine: Base premium fetched from rule engine. SME policies do not qualify for retail campaigns.'
      },
      {
        title: 'UW Referral Trigger',
        tab: 'proposal',
        description: 'Fill in group proposal. Declare Group Size: 120 employees, Previous Claims Ratio: 85%.',
        ruleExplanation: 'Underwriting Trigger: SME Group Health 2026 ALWAYS requires underwriting review. Status changes to REFERRED. UW Referral record created.'
      },
      {
        title: 'Underwriter Review & Loading',
        tab: 'proposal',
        description: 'Toggle the "Underwriter View" on the right. Underwriter notes the high claim ratio (85%) and approves with a 15% loading.',
        ruleExplanation: 'Underwriting Action: Approval applies a 15% loading multiplier. Premium is recalculated. Bank cannot bind or collect payment before this approval.'
      },
      {
        title: 'Corporate Payment',
        tab: 'payment',
        description: 'Corporate invoice payment request is mocked as paid.',
        ruleExplanation: 'Payment: Blocked if UW Referral is pending. Unblocked once UW status is APPROVED with the 15% loading applied.'
      },
      {
        title: 'Revenue Share Ledger',
        tab: 'policy-detail',
        description: 'Review issued Group Policy. Observe group snapshot certificate and commission splits.',
        ruleExplanation: 'Snapshot: Snapshots group size (120) and claims ratio (85%). Certificate: Group Certificate issued. Commission: Bank ABC Platform gets 10% revenue share; individual RM gets $0.00.'
      }
    ]
  }
};

interface ScenarioWalkthroughProps {
  scenarioId: string;
  currentStepIndex: number;
  onNextStep: () => void;
  onPrevStep: () => void;
  onCancel: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onCreateLeadMock?: () => void;
}

export default function ScenarioWalkthrough({
  scenarioId,
  currentStepIndex,
  onNextStep,
  onPrevStep,
  onCancel,
  activeTab,
  setActiveTab,
  onCreateLeadMock
}: ScenarioWalkthroughProps) {
  const {
    leads,
    quotes,
    quoteVersions,
    proposals,
    policies,
    commissionTransactions
  } = usePlatform();

  const scenario = scenariosData[scenarioId];
  if (!scenario) return null;

  const currentStep = scenario.steps[currentStepIndex];
  const isLastStep = currentStepIndex === scenario.steps.length - 1;

  // Sync tab with current step tab automatically
  React.useEffect(() => {
    if (currentStep && activeTab !== currentStep.tab) {
      setActiveTab(currentStep.tab);
    }
  }, [currentStepIndex, scenarioId, currentStep, activeTab, setActiveTab]);

  // Determine the 10 Universal steps status dynamically
  const leadObj = leads.find((l) => l.tenant_id === 'tenant_abc' && l.source_system !== 'DIRECT_WEBSITE' && l.prospect_name.includes(scenarioId === 'A' ? 'Jane' : scenarioId === 'B' ? 'Minh' : scenarioId === 'C' ? 'David' : 'ABC'));
  const hasLead = !!leadObj || currentStepIndex > 0;
  const hasQuote = quotes.length > 0 || currentStepIndex > 0;
  const hasQuoteVersion = quoteVersions.length > 0 || currentStepIndex > 1;
  const hasProposal = proposals.length > 0 || currentStepIndex > 2;
  const activeProposal = proposals[0];
  const isSme = scenarioId === 'D';
  const hasPolicy = policies.length > 4; // preseeded is 4, new policy makes it > 4
  const latestPolicy = policies[0]; // first in list (newly added)
  const hasCommission = commissionTransactions.length > 5;

  const universalSteps = [
    {
      name: 'Lead / Source',
      status: hasLead ? 'Completed' : 'In Progress'
    },
    {
      name: 'Authorization Check',
      status: hasLead ? 'Completed' : 'Not Started'
    },
    {
      name: 'Quote Configuration',
      status: hasQuoteVersion ? 'Completed' : hasQuote ? 'In Progress' : 'Not Started'
    },
    {
      name: 'Product Engine Mock',
      status: hasQuoteVersion ? 'Completed' : 'Not Started'
    },
    {
      name: 'Proposal KYC',
      status: hasProposal ? 'Completed' : hasQuoteVersion ? 'In Progress' : 'Not Started'
    },
    {
      name: 'Underwriting Review',
      status: isSme 
        ? (activeProposal?.uw_status === 'APPROVED' ? 'Completed' : activeProposal?.uw_status === 'REFERRED' ? 'Referral Required' : 'Not Started')
        : (hasProposal ? 'Completed' : 'Not Started')
    },
    {
      name: 'Payment Request',
      status: hasPolicy ? 'Completed' : (hasProposal && activeProposal?.uw_status !== 'REFERRED') ? 'In Progress' : 'Not Started'
    },
    {
      name: 'Policy Issue',
      status: hasPolicy ? 'Completed' : 'Not Started'
    },
    {
      name: 'Commission Split',
      status: hasPolicy ? 'Completed' : 'Not Started'
    },
    {
      name: 'KPI Plan Update',
      status: hasPolicy ? 'Completed' : 'Not Started'
    }
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6 shadow-md flex flex-col gap-4">
      {/* Scenario Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Simulation Active
            </span>
            <h2 className="text-base font-bold text-slate-800 leading-none">Scenario {scenarioId}: {scenario.name}</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">{scenario.description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onCancel}
            className="text-xs text-rose-600 font-bold hover:bg-rose-50 border border-rose-250 py-1.5 px-3 rounded transition cursor-pointer"
          >
            End Simulation
          </button>
        </div>
      </div>

      {/* Universal 10-Step Journey Progress Bar */}
      <div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Universal Operations Journey</span>
        <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-2">
          {universalSteps.map((step, idx) => {
            const isCompleted = step.status === 'Completed';
            const isInProgress = step.status === 'In Progress';
            const isReferral = step.status === 'Referral Required';

            return (
              <div
                key={idx}
                className={`p-2 rounded-lg border text-center flex flex-col gap-1 transition shadow-sm ${
                  isCompleted
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : isReferral
                    ? 'bg-amber-50 border-amber-300 text-amber-800 animate-pulse'
                    : isInProgress
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-800 font-bold'
                    : 'bg-slate-50 border-slate-100 text-slate-400'
                }`}
              >
                <span className="text-[9px] uppercase tracking-wide font-mono block">Step {idx + 1}</span>
                <span className="text-[10px] font-bold truncate block" title={step.name}>{step.name}</span>
                <span className="text-[8px] font-bold block uppercase mt-0.5">
                  {step.status}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* Current Step Walkthrough Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left Column: Description */}
        <div className="lg:col-span-2 flex gap-3 items-start bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-sm">
          <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">GUIDED STEP {currentStepIndex + 1}</span>
            <h3 className="text-sm font-bold text-slate-800 mt-0.5">
              Action: {currentStep.title}
            </h3>
            <p className="text-xs text-slate-650 leading-relaxed mt-1">{currentStep.description}</p>
            <p className="text-[11px] text-slate-500 font-mono italic mt-2 border-t border-slate-150 pt-2 bg-white/50 p-2 rounded">
              Rule logic: {currentStep.ruleExplanation}
            </p>

            {currentStepIndex === 0 && onCreateLeadMock && !hasLead && (
              <button
                onClick={onCreateLeadMock}
                className="mt-3 inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold text-xs py-2 px-3 rounded-lg shadow cursor-pointer transition active:scale-95"
              >
                <Play className="w-3 h-3 fill-current" /> Auto-Generate Lead Data
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Demo Hint details */}
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-650" />
            <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">Demo Script Guide</span>
          </div>

          <div className="text-[10px] flex flex-col gap-2 leading-relaxed">
            <div>
              <strong className="text-slate-500 block uppercase">What it proves</strong>
              <span className="text-slate-800">{scenario.demoHints.demonstrates}</span>
            </div>
            <div>
              <strong className="text-slate-500 block uppercase">What to check</strong>
              <span className="text-slate-800">{scenario.demoHints.checkData}</span>
            </div>
            <div>
              <strong className="text-indigo-650 block uppercase">Expected Snapshot</strong>
              <span className="font-mono text-slate-700 block bg-white p-1 rounded border border-slate-150 mt-0.5">{scenario.demoHints.expectedSnapshot}</span>
            </div>
            <div>
              <strong className="text-indigo-650 block uppercase">Expected Commission</strong>
              <span className="font-bold text-indigo-850 font-mono block">{scenario.demoHints.expectedCommission}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stepper Navigation Buttons */}
      <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-150">
        <button
          onClick={onPrevStep}
          disabled={currentStepIndex === 0}
          className="text-xs font-bold text-slate-600 hover:text-slate-900 px-3.5 py-2 rounded border border-slate-250 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
        >
          Previous Step
        </button>

        <span className="text-xs text-slate-500 font-semibold">
          Step {currentStepIndex + 1} of {scenario.steps.length}: <span className="text-indigo-600">{currentStep.title}</span>
        </span>

        <button
          onClick={onNextStep}
          disabled={isLastStep}
          className="bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-200 text-white disabled:text-slate-400 text-xs font-bold py-2 px-4 rounded-lg shadow-sm cursor-pointer transition active:scale-95"
        >
          {isLastStep ? 'Simulation Done' : 'Next Step →'}
        </button>
      </div>
    </div>
  );
}
