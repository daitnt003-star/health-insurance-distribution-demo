'use client';

import React, { useState } from 'react';
import { usePlatform } from '@/context/PlatformContext';
import Sidebar from '@/components/Sidebar';
import ScenarioWalkthrough, { scenariosData } from '@/components/ScenarioWalkthrough';

// Import Screens
import DashboardScreen from '@/components/screens/DashboardScreen';
import DistributionProductCatalogScreen from '@/components/screens/DistributionProductCatalogScreen';
import PartnerSetupScreen from '@/components/screens/PartnerSetupScreen';
import ProducerSetupScreen from '@/components/screens/ProducerSetupScreen';
import LeadManagementScreen from '@/components/screens/LeadManagementScreen';
import QuoteSelectorScreen from '@/components/screens/QuoteSelectorScreen';
import QuoteDetailScreen from '@/components/screens/QuoteDetailScreen';
import ProposalScreen from '@/components/screens/ProposalScreen';
import PaymentScreen from '@/components/screens/PaymentScreen';
import PolicyDetailScreen from '@/components/screens/PolicyDetailScreen';
import CommissionScreen from '@/components/screens/CommissionScreen';
import KPIScreen from '@/components/screens/KPIScreen';
import HomeScreen from '@/components/screens/HomeScreen';

export default function Home() {
  const {
    leads,
    createLead,
    createQuote,
    createQuoteVersion,
    quotes,
    quoteVersions,
    proposals,
    policies,
    uwReferrals,
    resetDatabase
  } = usePlatform();

  // Navigation and active panel states
  const [activeTab, setActiveTab] = useState('home');
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  // Database IDs active selection
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [selectedQuoteId, setSelectedQuoteId] = useState('');
  const [selectedQuoteVersionId, setSelectedQuoteVersionId] = useState('');
  const [selectedProposalId, setSelectedProposalId] = useState('');
  const [selectedPolicyId, setSelectedPolicyId] = useState('');

  // Start a scenario simulation
  const startSimulation = (scenarioId: string) => {
    if (!scenarioId) {
      setActiveScenarioId(null);
      setCurrentStepIdx(0);
      return;
    }
    setActiveScenarioId(scenarioId);
    setCurrentStepIdx(0);
    setActiveTab('leads');
    // Clear selections
    setSelectedLeadId('');
    setSelectedQuoteId('');
    setSelectedQuoteVersionId('');
    setSelectedProposalId('');
    setSelectedPolicyId('');
  };

  // Stepper triggers automatic conversions and tab selections
  const handleNextStep = () => {
    if (!activeScenarioId) return;

    const scenarioObj = scenariosData[activeScenarioId];
    const currentStep = scenarioObj.steps[currentStepIdx];

    if (currentStepIdx === 0) {
      // Step 1: Lead Conversion -> initialize Quote
      let activeLead = leads.find((l) => l.id === selectedLeadId);
      if (!activeLead) {
        // Fallback auto-generate
        activeLead = handleAutoCreateScenarioLead();
      }

      // Convert lead to quote
      const pVerId = activeScenarioId === 'D' ? 'HEALTH_SME_2026_V1' : 'HEALTH_IND_2026_V1';
      const quoteObj = createQuote(activeLead.id, pVerId);
      setSelectedQuoteId(quoteObj.id);
      setSelectedLeadId(activeLead.id);
    } else if (currentStepIdx === 1) {
      // Step 2: Quote saved -> verify or load quote version
      // Find latest quote version
      const qvList = quoteVersions.filter((v) => v.quote_id === selectedQuoteId);
      if (qvList.length === 0) {
        // If they did not click save, we mock-save a default version
        const pVerId = activeScenarioId === 'D' ? 'HEALTH_SME_2026_V1' : 'HEALTH_IND_2026_V1';
        const coveragesSelected = activeScenarioId === 'D'
          ? ['cov_sme_inpatient', 'cov_sme_outpatient']
          : ['cov_ind_inpatient', 'cov_ind_outpatient'];

        const discApplied = [];
        if (activeScenarioId === 'A') {
          discApplied.push({
            id: 'disc_direct_web',
            name: 'Web Campaign Discount (3%)',
            rate: 0.03,
            priority: 1,
            resolution_order: 1,
            resolution_strategy: 'MULTIPLY' as const,
            stackable_flag: true,
            exclusive_flag: false,
            campaign_id: 'CAMP_WEB_3'
          });
        }
        if (activeScenarioId === 'B') {
          discApplied.push({
            id: 'disc_momo_campaign',
            name: 'MoMo Campaign Discount (8%)',
            rate: 0.08,
            priority: 1,
            resolution_order: 1,
            resolution_strategy: 'MULTIPLY' as const,
            stackable_flag: true,
            exclusive_flag: false,
            campaign_id: 'CAMP_MOMO_8'
          });
        }
        if (activeScenarioId === 'C') {
          discApplied.push({
            id: 'disc_bank_campaign',
            name: 'Bank Campaign Discount (5%)',
            rate: 0.05,
            priority: 1,
            resolution_order: 1,
            resolution_strategy: 'MULTIPLY' as const,
            stackable_flag: true,
            exclusive_flag: false,
            campaign_id: 'CAMP_BANK_5'
          });
        }

        const qvObj = createQuoteVersion(selectedQuoteId, coveragesSelected, discApplied);
        setSelectedQuoteVersionId(qvObj.id);
      } else {
        setSelectedQuoteVersionId(qvList[0].id);
      }
    } else if (currentStepIdx === 2) {
      // Step 3: Proposal KYC declared. Verify proposal is created
      const propObj = proposals.find((p) => p.quote_version_id === selectedQuoteVersionId);
      if (!propObj) {
        // Require user to press trigger underwriting
        alert('Please fill out the Proposal Form and click "Verify KYC & Run Underwriting" to proceed.');
        return;
      }
      setSelectedProposalId(propObj.id);
    } else if (currentStepIdx === 3 && activeScenarioId === 'D') {
      // Step 4 (Only Corporate): Check underwriting review approval status
      const propObj = proposals.find((p) => p.id === selectedProposalId);
      if (propObj && propObj.uw_status === 'REFERRED') {
        alert('Underwriting is still pending. Select manual approval under "Underwriter Review Board" to proceed.');
        return;
      }
    } else if (currentStepIdx === 4 && activeScenarioId === 'D') {
      // Step 5 (Corporate Payment page)
    }

    // Move step index
    setCurrentStepIdx((prev) => Math.min(scenarioObj.steps.length - 1, prev + 1));
  };

  const handlePrevStep = () => {
    setCurrentStepIdx((prev) => Math.max(0, prev - 1));
  };

  const handleCancelSimulation = () => {
    setActiveScenarioId(null);
    setCurrentStepIdx(0);
    setActiveTab('dashboard');
  };

  // Generates the scenario-specific lead automatically
  const handleAutoCreateScenarioLead = () => {
    let leadData;
    if (activeScenarioId === 'A') {
      leadData = {
        tenant_id: 'tenant_abc',
        channel_id: 'ch_direct',
        producer_id: 'prod_direct_sys',
        prospect_name: 'Jane Direct',
        email: 'jane.d@gmail.com',
        phone: '+84903333444',
        source_system: 'DIRECT_WEBSITE',
        source_channel: 'DIRECT_ONLINE' as const,
        status: 'NEW' as const
      };
    } else if (activeScenarioId === 'B') {
      leadData = {
        tenant_id: 'tenant_abc',
        channel_id: 'ch_momo',
        partner_id: 'part_momo',
        producer_id: 'prod_momo_plat',
        prospect_name: 'Minh Momo',
        email: 'minh.m@momo.vn',
        phone: '+84918888777',
        source_system: 'MOMO_MINI_APP',
        source_channel: 'EWALLET' as const,
        status: 'NEW' as const
      };
    } else if (activeScenarioId === 'C') {
      leadData = {
        tenant_id: 'tenant_abc',
        channel_id: 'ch_banca',
        partner_id: 'part_bank_abc',
        producer_id: 'prod_bank_rm_001',
        prospect_name: 'David Bank Customer',
        email: 'david.b@bankabc.com',
        phone: '+84989666555',
        source_system: 'BANK_ABC_APP',
        source_channel: 'BANCA' as const,
        status: 'NEW' as const
      };
    } else {
      // Scenario D
      leadData = {
        tenant_id: 'tenant_abc',
        channel_id: 'ch_banca',
        partner_id: 'part_bank_abc',
        producer_id: 'prod_bank_rm_002',
        prospect_name: 'ABC Manufacturing',
        email: 'procurement@abcmanufacturing.com',
        phone: '+842838442222',
        source_system: 'BANK_CORP_PORTAL',
        source_channel: 'BANCA' as const,
        status: 'NEW' as const
      };
    }

    const created = createLead(leadData);
    setSelectedLeadId(created.id);
    return created;
  };

  const handleStartQuoteFromLeadList = (leadId: string) => {
    setSelectedLeadId(leadId);
    setActiveTab('quote-selector');
  };

  const handleInitializeQuoteFromSelector = (leadId: string, pVersionId: string) => {
    const quoteObj = createQuote(leadId, pVersionId);
    setSelectedQuoteId(quoteObj.id);
    setSelectedLeadId(leadId);
    setActiveTab('quote-detail');
  };

  const handleConvertToProposal = (quoteVersionId: string) => {
    setSelectedQuoteVersionId(quoteVersionId);
    setActiveTab('proposal');
  };

  const handleProceedToPayment = (proposalId: string) => {
    setSelectedProposalId(proposalId);
    setActiveTab('payment');
  };

  const handlePaymentSuccess = (policyId: string) => {
    setSelectedPolicyId(policyId);
    setActiveTab('policy-detail');
  };

  // Render screens depending on active tab selection
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomeScreen
            onStartScenario={(scId) => startSimulation(scId)}
            onViewJourney={(scId) => {
              setActiveScenarioId(scId);
              setCurrentStepIdx(0);
              setActiveTab('quote-selector');
            }}
          />
        );
      case 'dashboard':
        return <DashboardScreen />;
      case 'products':
        return <DistributionProductCatalogScreen />;
      case 'partners':
        return <PartnerSetupScreen />;
      case 'producers':
        return <ProducerSetupScreen />;
      case 'leads':
        return <LeadManagementScreen onStartQuote={handleStartQuoteFromLeadList} />;
      case 'quote-selector':
        return (
          <QuoteSelectorScreen
            selectedLeadId={selectedLeadId}
            setSelectedLeadId={setSelectedLeadId}
            onInitializeQuote={handleInitializeQuoteFromSelector}
          />
        );
      case 'quote-detail':
        return (
          <QuoteDetailScreen
            quoteId={selectedQuoteId}
            onConvertToProposal={handleConvertToProposal}
          />
        );
      case 'proposal':
        return (
          <ProposalScreen
            selectedQuoteVersionId={selectedQuoteVersionId}
            onProceedToPayment={handleProceedToPayment}
          />
        );
      case 'payment':
        return (
          <PaymentScreen
            proposalId={selectedProposalId}
            onPaymentSuccess={handlePaymentSuccess}
          />
        );
      case 'policy-detail':
        return (
          <PolicyDetailScreen
            selectedPolicyId={selectedPolicyId}
            setSelectedPolicyId={setSelectedPolicyId}
          />
        );
      case 'commissions':
        return <CommissionScreen />;
      case 'kpi':
        return <KPIScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeScenario={activeScenarioId}
        startSimulation={startSimulation}
      />

      {/* Main Container */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold bg-indigo-50 border border-indigo-200 text-indigo-750 px-2 py-0.5 rounded uppercase">
              ABC Group
            </span>
            <span className="text-xs text-slate-500">Sandbox Environment</span>
          </div>

          <div className="text-xs font-semibold text-slate-500">
            System Clock: <span className="font-mono text-slate-600">2026-07-08 08:45</span>
          </div>
        </header>

        {/* Content Portal */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Stepper Guide Banner */}
          {activeScenarioId && (
            <ScenarioWalkthrough
              scenarioId={activeScenarioId}
              currentStepIndex={currentStepIdx}
              onNextStep={handleNextStep}
              onPrevStep={handlePrevStep}
              onCancel={handleCancelSimulation}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onCreateLeadMock={handleAutoCreateScenarioLead}
            />
          )}

          {/* Screen Content Wrapper */}
          <div className="max-w-7xl mx-auto">
            {renderTabContent()}
          </div>
        </div>
      </main>
    </div>
  );
}
