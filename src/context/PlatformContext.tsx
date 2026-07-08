'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  Tenant,
  ProductLine,
  Product,
  ProductVersion,
  Coverage,
  Channel,
  Partner,
  PartnerChannel,
  PartnerProductAuthorization,
  Producer,
  ProducerLevelAssignment,
  CommissionPlan,
  CommissionRule,
  SalesPlan,
  ProducerTarget,
  Lead,
  Quote,
  QuoteVersion,
  Proposal,
  UWReferral,
  PaymentRequest,
  Policy,
  CommissionTransaction,
  StatusHistory,
  IntegrationEvent,
  DiscountApplied,
  PolicySnapshot,
  ProducerLevel
} from '../types/insurance';
import {
  mockTenants,
  mockProductLines,
  mockProducts,
  mockProductVersions,
  mockCoverages,
  mockChannels,
  mockPartners,
  mockPartnerChannels,
  mockPartnerProductAuthorizations,
  mockProducers,
  mockProducerLevelAssignments,
  mockCommissionPlans,
  mockCommissionRules,
  mockSalesPlans,
  mockProducerTargets,
  mockLeads,
  mockStatusHistory,
  mockIntegrationEvents,
  mockPolicies,
  mockCommissionTransactions
} from '../utils/mockSeedData';
import {
  checkProductAuthorization,
  evaluateUnderwriting,
  calculatePremium,
  calculateCommissionForPolicy
} from '../utils/businessRules';

interface PlatformContextProps {
  tenants: Tenant[];
  productLines: ProductLine[];
  products: Product[];
  productVersions: ProductVersion[];
  coverages: Coverage[];
  channels: Channel[];
  partners: Partner[];
  partnerChannels: PartnerChannel[];
  partnerProductAuthorizations: PartnerProductAuthorization[];
  producers: Producer[];
  producerLevelAssignments: ProducerLevelAssignment[];
  commissionPlans: CommissionPlan[];
  commissionRules: CommissionRule[];
  salesPlans: SalesPlan[];
  producerTargets: ProducerTarget[];

  // Dynamic tables
  leads: Lead[];
  quotes: Quote[];
  quoteVersions: QuoteVersion[];
  proposals: Proposal[];
  uwReferrals: UWReferral[];
  paymentRequests: PaymentRequest[];
  policies: Policy[];
  commissionTransactions: CommissionTransaction[];
  statusHistory: StatusHistory[];
  integrationEvents: IntegrationEvent[];

  // Operations
  createLead: (leadData: Omit<Lead, 'id' | 'created_at'>) => Lead;
  updateLeadStatus: (leadId: string, newStatus: Lead['status'], changedBy: string, reason?: string) => void;
  createQuote: (leadId: string, productVersionId: string) => Quote;
  createQuoteVersion: (
    quoteId: string,
    coveragesSelected: string[],
    discounts: DiscountApplied[],
    underwriterLoading?: number
  ) => QuoteVersion;
  createProposal: (
    quoteVersionId: string,
    kycDetails: Proposal['kyc_details'],
    changedBy: string
  ) => { proposal: Proposal; referral?: UWReferral };
  processUWReferral: (referralId: string, action: 'APPROVED' | 'REJECTED', notes: string, loading: number, changedBy: string) => void;
  createPaymentRequest: (proposalId: string, paymentMethod: PaymentRequest['payment_method']) => PaymentRequest;
  processPayment: (paymentRequestId: string, transactionReference: string, changedBy: string) => { success: boolean; policy?: Policy };
  resetDatabase: () => void;
  recalculateCommissionForPolicyId: (policyId: string) => CommissionTransaction[] | undefined;
  recalculateAllCommissions: () => void;
  addStatusHistory: (entityType: StatusHistory['entity_type'], entityId: string, oldStatus: string, newStatus: string, changedBy: string, reason?: string) => void;
  triggerIntegrationEvent: (eventType: IntegrationEvent['event_type'], payload: object, status: 'SUCCESS' | 'FAILED') => void;

  // Helpers
  getProducerActiveLevel: (producerId: string, dateStr: string) => ProducerLevel;
  getCoveragesForVersion: (versionId: string) => Coverage[];

  // Admin modifiers
  addProduct: (p: Product) => void;
  addCoverage: (c: Coverage) => void;
  addProducer: (p: Producer) => void;
  addPartner: (part: Partner) => void;
  addPartnerChannel: (pc: PartnerChannel) => void;
  addPartnerProductAuth: (ppa: PartnerProductAuthorization) => void;
  updateProducerLevel: (producerId: string, level: ProducerLevel) => void;
}

const PlatformContext = createContext<PlatformContextProps | undefined>(undefined);

export function PlatformProvider({ children }: { children: ReactNode }) {
  // Static state
  const [tenants, setTenants] = useState<Tenant[]>(mockTenants);
  const [productLines, setProductLines] = useState<ProductLine[]>(mockProductLines);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [productVersions, setProductVersions] = useState<ProductVersion[]>(mockProductVersions);
  const [coverages, setCoverages] = useState<Coverage[]>(mockCoverages);
  const [channels, setChannels] = useState<Channel[]>(mockChannels);
  const [partners, setPartners] = useState<Partner[]>(mockPartners);
  const [partnerChannels, setPartnerChannels] = useState<PartnerChannel[]>(mockPartnerChannels);
  const [partnerProductAuthorizations, setPartnerProductAuthorizations] = useState<PartnerProductAuthorization[]>(mockPartnerProductAuthorizations);
  const [producers, setProducers] = useState<Producer[]>(mockProducers);
  const [producerLevelAssignments, setProducerLevelAssignments] = useState<ProducerLevelAssignment[]>(mockProducerLevelAssignments);
  const [commissionPlans, setCommissionPlans] = useState<CommissionPlan[]>(mockCommissionPlans);
  const [commissionRules, setCommissionRules] = useState<CommissionRule[]>(mockCommissionRules);
  const [salesPlans, setSalesPlans] = useState<SalesPlan[]>(mockSalesPlans);
  const [producerTargets, setProducerTargets] = useState<ProducerTarget[]>(mockProducerTargets);

  // Dynamic state
  const [leads, setLeads] = useState<Lead[]>(mockLeads);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [quoteVersions, setQuoteVersions] = useState<QuoteVersion[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [uwReferrals, setUwReferrals] = useState<UWReferral[]>([]);
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [policies, setPolicies] = useState<Policy[]>(mockPolicies);
  const [commissionTransactions, setCommissionTransactions] = useState<CommissionTransaction[]>(mockCommissionTransactions);
  const [statusHistory, setStatusHistory] = useState<StatusHistory[]>(mockStatusHistory);
  const [integrationEvents, setIntegrationEvents] = useState<IntegrationEvent[]>(mockIntegrationEvents);

  const addStatusHistory = (
    entityType: StatusHistory['entity_type'],
    entityId: string,
    oldStatus: string,
    newStatus: string,
    changedBy: string,
    reason?: string
  ) => {
    const newLog: StatusHistory = {
      id: `sh_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      entity_type: entityType,
      entity_id: entityId,
      old_status: oldStatus,
      new_status: newStatus,
      changed_at: new Date().toISOString(),
      changed_by: changedBy,
      reason
    };
    setStatusHistory((prev) => [newLog, ...prev]);
  };

  const triggerIntegrationEvent = (
    eventType: IntegrationEvent['event_type'],
    payload: object,
    status: 'SUCCESS' | 'FAILED'
  ) => {
    const newEvt: IntegrationEvent = {
      id: `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      event_type: eventType,
      payload: JSON.stringify(payload),
      timestamp: new Date().toISOString(),
      status
    };
    setIntegrationEvents((prev) => [newEvt, ...prev]);
  };

  const getProducerActiveLevel = (producerId: string, dateStr: string): ProducerLevel => {
    const d = new Date(dateStr);
    const assignment = producerLevelAssignments.find((a) => {
      if (a.producer_id !== producerId) return false;
      return d >= new Date(a.start_date) && d <= new Date(a.end_date);
    });
    return assignment ? assignment.level : 'System Producer';
  };

  const getCoveragesForVersion = (versionId: string) => {
    return coverages.filter((c) => c.product_version_id === versionId);
  };

  const createLead = (leadData: Omit<Lead, 'id' | 'created_at'>) => {
    const newLead: Lead = {
      ...leadData,
      id: `lead_${Date.now()}`,
      created_at: new Date().toISOString()
    };
    setLeads((prev) => [newLead, ...prev]);
    addStatusHistory('LEAD', newLead.id, 'NONE', newLead.status, leadData.producer_id || 'SYSTEM', 'Lead created in pipeline');
    return newLead;
  };

  const updateLeadStatus = (leadId: string, newStatus: Lead['status'], changedBy: string, reason?: string) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id === leadId) {
          addStatusHistory('LEAD', leadId, l.status, newStatus, changedBy, reason);
          return { ...l, status: newStatus };
        }
        return l;
      })
    );
  };

  const createQuote = (leadId: string, productVersionId: string) => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) throw new Error('Lead not found');

    const pVer = productVersions.find((v) => v.id === productVersionId);
    if (!pVer) throw new Error('Product Version not found');

    // 1. Verify Distribution Authorization Check
    const authCheck = checkProductAuthorization(
      lead.partner_id,
      lead.channel_id,
      pVer.product_id,
      partnerProductAuthorizations,
      partnerChannels,
      lead.producer_id
    );

    if (!authCheck.authorized) {
      throw new Error(`Product authorization check failed: ${authCheck.reason}`);
    }

    // 2. Mock call Product Rule Engine for Eligibility Check & Referral Evaluation
    triggerIntegrationEvent(
      'PRODUCT_ELIGIBILITY_CHECK',
      {
        lead_id: leadId,
        product_id: pVer.product_id,
        external_product_id: 'EXT_' + pVer.product_id.toUpperCase(),
        source_system: 'PRODUCT_RULE_ENGINE',
        is_eligible: true,
        eligibility_rules_checked: ['AGE_LIMITS', 'GEOGRAPHIC_RESIDENCE']
      },
      'SUCCESS'
    );

    triggerIntegrationEvent(
      'PRODUCT_REFERRAL_EVALUATION',
      {
        product_id: pVer.product_id,
        external_product_id: 'EXT_' + pVer.product_id.toUpperCase(),
        requires_referral: pVer.product_id === 'prod_sme_2026',
        reason: pVer.product_id === 'prod_sme_2026' ? 'SME Group Health underwriter review required' : 'Standard auto-uw pass'
      },
      'SUCCESS'
    );

    const newQuote: Quote = {
      id: `quote_${Date.now()}`,
      lead_id: leadId,
      product_version_id: productVersionId,
      created_at: new Date().toISOString(),
      status: 'DRAFT'
    };
    setQuotes((prev) => [newQuote, ...prev]);
    addStatusHistory('QUOTE', newQuote.id, 'NONE', 'DRAFT', 'SYSTEM', 'Quote initialized');
    updateLeadStatus(leadId, 'QUOTED', 'SYSTEM', 'Lead converted to quote');
    return newQuote;
  };

  const createQuoteVersion = (
    quoteId: string,
    coveragesSelected: string[],
    discounts: DiscountApplied[],
    underwriterLoading: number = 0
  ) => {
    const quote = quotes.find((q) => q.id === quoteId);
    if (!quote) throw new Error('Quote not found');

    const prevVersions = quoteVersions.filter((v) => v.quote_id === quoteId);
    const nextVerNum = prevVersions.length + 1;

    const allCoverages = getCoveragesForVersion(quote.product_version_id);
    const basePremium = allCoverages
      .filter((c) => coveragesSelected.includes(c.id))
      .reduce((sum, c) => sum + c.base_premium_annual, 0);

    const { finalPremium, appliedDiscounts } = calculatePremium(basePremium, discounts, underwriterLoading);

    // Mock call Product Rule Engine for Rating/Premium Calculation
    triggerIntegrationEvent(
      'PRODUCT_PREMIUM_CALCULATION',
      {
        quote_id: quoteId,
        base_premium: basePremium,
        calculated_premium: basePremium,
        underwriter_loading: underwriterLoading,
        source_system: 'PRODUCT_RULE_ENGINE',
        calc_timestamp: new Date().toISOString()
      },
      'SUCCESS'
    );

    const newVersion: QuoteVersion = {
      id: `qv_${quoteId}_v${nextVerNum}`,
      quote_id: quoteId,
      version_number: nextVerNum,
      coverages_selected: coveragesSelected,
      discounts_applied: appliedDiscounts,
      base_premium: basePremium,
      final_premium: finalPremium,
      created_at: new Date().toISOString()
    };

    setQuoteVersions((prev) => [newVersion, ...prev]);
    addStatusHistory('QUOTE', quoteId, 'DRAFT', 'FINALIZED', 'SYSTEM', `Quote version ${nextVerNum} created`);
    return newVersion;
  };

  const createProposal = (
    quoteVersionId: string,
    kycDetails: Proposal['kyc_details'],
    changedBy: string
  ) => {
    const qVersion = quoteVersions.find((v) => v.id === quoteVersionId);
    if (!qVersion) throw new Error('Quote version not found');

    const quote = quotes.find((q) => q.id === qVersion.quote_id);
    if (!quote) throw new Error('Quote not found');

    const lead = leads.find((l) => l.id === quote.lead_id);
    if (!lead) throw new Error('Lead not found');

    const productId = quote.product_version_id.includes('ind') ? 'prod_ind_2026' : 'prod_sme_2026';

    // 1. Authorization check before proposal bind
    const authCheck = checkProductAuthorization(
      lead.partner_id,
      lead.channel_id,
      productId,
      partnerProductAuthorizations,
      partnerChannels,
      lead.producer_id
    );

    if (!authCheck.authorized) {
      throw new Error(`Product authorization check failed: ${authCheck.reason}`);
    }

    // 2. Perform Mock KYC Verification
    const isKycSuccess = kycDetails.fullName.length > 2 && kycDetails.nationalId.length >= 6;
    const kyc_status = isKycSuccess ? 'APPROVED' : 'FAILED';

    triggerIntegrationEvent(
      'KYC_VERIFICATION',
      { quote_version_id: quoteVersionId, kycDetails, status: kyc_status },
      isKycSuccess ? 'SUCCESS' : 'FAILED'
    );

    // Calculate age from DOB
    const dobDate = new Date(kycDetails.dob);
    const age = new Date().getFullYear() - dobDate.getFullYear();

    // 3. Evaluate Underwriting (Always Referred for Group SME Health)
    const uwResult = evaluateUnderwriting(age, kycDetails.sumInsured, kycDetails.hasPreExistingConditions, productId);

    const newProposal: Proposal = {
      id: `prop_${Date.now()}`,
      quote_version_id: quoteVersionId,
      kyc_status,
      kyc_details: kycDetails,
      uw_status: uwResult.status === 'AUTO_APPROVED' ? 'AUTO_APPROVED' : 'REFERRED',
      created_at: new Date().toISOString()
    };

    setProposals((prev) => [newProposal, ...prev]);
    addStatusHistory('PROPOSAL', newProposal.id, 'NONE', newProposal.uw_status, changedBy, 'Proposal created from quote');

    let referral: UWReferral | undefined;

    if (uwResult.status === 'REFERRED') {
      referral = {
        id: `ref_${Date.now()}`,
        proposal_id: newProposal.id,
        reason: uwResult.reason || 'Manual review required',
        status: 'PENDING',
        assigned_to: 'UW_OFFICER_ABC',
        created_at: new Date().toISOString()
      };
      setUwReferrals((prev) => [referral!, ...prev]);
      addStatusHistory('REFERRAL', referral.id, 'NONE', 'PENDING', 'SYSTEM', `Referred to Underwriting: ${referral.reason}`);
      triggerIntegrationEvent('UW_DECISION', { proposal_id: newProposal.id, action: 'REFERRAL_CREATED', reason: referral.reason }, 'SUCCESS');
    } else {
      triggerIntegrationEvent('UW_DECISION', { proposal_id: newProposal.id, action: 'AUTO_APPROVED' }, 'SUCCESS');
    }

    updateLeadStatus(lead.id, 'CONVERTED', changedBy, 'Lead proposal issued');
    return { proposal: newProposal, referral };
  };

  const processUWReferral = (
    referralId: string,
    action: 'APPROVED' | 'REJECTED',
    notes: string,
    loading: number,
    changedBy: string
  ) => {
    setUwReferrals((prev) =>
      prev.map((r) => {
        if (r.id === referralId) {
          const updatedReferral = {
            ...r,
            status: action,
            underwriter_notes: notes,
            updated_at: new Date().toISOString()
          };

          // Update corresponding proposal
          setProposals((propPrev) =>
            propPrev.map((p) => {
              if (p.id === r.proposal_id) {
                const newUwStatus = action === 'APPROVED' ? 'APPROVED' : 'REJECTED';

                // If loading is applied, update proposal loading field & recalculate premium
                if (action === 'APPROVED' && loading > 0) {
                  p.kyc_details.underwriter_loading = loading;

                  // Find quote version and generate loaded version
                  const oldQv = quoteVersions.find((qv) => qv.id === p.quote_version_id);
                  if (oldQv) {
                    const quoteObj = quotes.find((q) => q.id === oldQv.quote_id);
                    if (quoteObj) {
                      // Recalculate with loading
                      const allCoverages = getCoveragesForVersion(quoteObj.product_version_id);
                      const basePremium = allCoverages
                        .filter((c) => oldQv.coverages_selected.includes(c.id))
                        .reduce((sum, c) => sum + c.base_premium_annual, 0);

                      const { finalPremium } = calculatePremium(basePremium, oldQv.discounts_applied, loading);
                      oldQv.final_premium = finalPremium; // directly update for simplicity
                    }
                  }
                }

                addStatusHistory('PROPOSAL', p.id, p.uw_status, newUwStatus, changedBy, `UW Underwriter Decision: ${action}. Loading: ${loading * 100}%. Notes: ${notes}`);
                return { ...p, uw_status: newUwStatus };
              }
              return p;
            })
          );

          addStatusHistory('REFERRAL', r.id, r.status, action, changedBy, `Underwriter decision finalized: ${notes}`);
          triggerIntegrationEvent(
            'UW_DECISION',
            { referral_id: referralId, proposal_id: r.proposal_id, action, notes, loading_percent: loading * 100 },
            'SUCCESS'
          );

          return updatedReferral;
        }
        return r;
      })
    );
  };

  const createPaymentRequest = (proposalId: string, paymentMethod: PaymentRequest['payment_method']) => {
    const proposal = proposals.find((p) => p.id === proposalId);
    if (!proposal) throw new Error('Proposal not found');

    const qVersion = quoteVersions.find((v) => v.id === proposal.quote_version_id);
    if (!qVersion) throw new Error('Quote version not found');

    const newPaymentRequest: PaymentRequest = {
      id: `pay_${Date.now()}`,
      proposal_id: proposalId,
      amount: qVersion.final_premium,
      payment_method: paymentMethod,
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    setPaymentRequests((prev) => [newPaymentRequest, ...prev]);
    addStatusHistory('PAYMENT', newPaymentRequest.id, 'NONE', 'PENDING', 'SYSTEM', 'Payment request generated');
    return newPaymentRequest;
  };

  const processPayment = (
    paymentRequestId: string,
    transactionReference: string,
    changedBy: string
  ) => {
    let returnPolicy: Policy | undefined;

    setPaymentRequests((prev) =>
      prev.map((pr) => {
        if (pr.id === paymentRequestId) {
          const updated = {
            ...pr,
            status: 'PAID' as const,
            transaction_reference: transactionReference
          };

          addStatusHistory('PAYMENT', pr.id, pr.status, 'PAID', changedBy, `Payment successful, reference: ${transactionReference}`);

          // Trigger policy issuance & matching webhooks
          returnPolicy = issuePolicy(pr.proposal_id, changedBy);

          // MoMo wallet callback event log
          const proposal = proposals.find((p) => p.id === pr.proposal_id);
          const qVersion = proposal ? quoteVersions.find((v) => v.id === proposal.quote_version_id) : null;
          const quote = qVersion ? quotes.find((q) => q.id === qVersion.quote_id) : null;
          const lead = quote ? leads.find((l) => l.id === quote.lead_id) : null;

          triggerIntegrationEvent(
            'PAYMENT_RECEIVED',
            {
              payment_request_id: pr.id,
              ref: transactionReference,
              amount: pr.amount,
              partner_notified: lead?.partner_id || 'None',
              channel: lead?.source_channel || 'DIRECT_ONLINE'
            },
            'SUCCESS'
          );

          return updated;
        }
        return pr;
      })
    );

    return { success: true, policy: returnPolicy };
  };

  const issuePolicy = (proposalId: string, changedBy: string): Policy => {
    const proposal = proposals.find((p) => p.id === proposalId);
    if (!proposal) throw new Error('Proposal not found');

    const qVersion = quoteVersions.find((v) => v.id === proposal.quote_version_id);
    if (!qVersion) throw new Error('Quote version not found');

    const quote = quotes.find((q) => q.id === qVersion.quote_id);
    if (!quote) throw new Error('Quote not found');

    const lead = leads.find((l) => l.id === quote.lead_id);
    if (!lead) throw new Error('Lead not found');

    const productId = quote.product_version_id.includes('ind') ? 'prod_ind_2026' : 'prod_sme_2026';

    // 1. Build Snapshot Metadata at Policy Issue Date
    const issueDateStr = new Date().toISOString();
    let levelUsed: ProducerLevel = 'System Producer';
    let levelAssignmentId: string | undefined;

    if (lead.producer_id) {
      const activeAssignment = producerLevelAssignments.find((a) => {
        if (a.producer_id !== lead.producer_id) return false;
        const start = new Date(a.start_date);
        const end = new Date(a.end_date);
        const now = new Date(issueDateStr);
        return now >= start && now <= end;
      });

      if (activeAssignment) {
        levelUsed = activeAssignment.level;
        levelAssignmentId = activeAssignment.id;
      }
    }

    const isGroupProduct = productId === 'prod_sme_2026';
    const policyNumber = isGroupProduct
      ? `GP-ABC-${Date.now().toString().slice(-6)}-SME`
      : `POL-ABC-${Date.now().toString().slice(-6)}-IND`;

    const policyId = `pol_${Date.now()}`;

    const distribution_snapshot: PolicySnapshot = {
      policy_id: policyId,
      policy_no: policyNumber,
      channel_id: lead.channel_id,
      partner_id: lead.partner_id || undefined,
      selling_producer_id: lead.producer_id || undefined,
      producer_level_assignment_id: levelAssignmentId || undefined,
      producer_level_at_issue: levelUsed || undefined,
      product_id: productId,
      product_line: 'HEALTH',
      total_premium: qVersion.final_premium,
      issue_date: issueDateStr,
      source_system: lead.source_system,
      source_channel: lead.source_channel,
      external_staff_code: lead.external_staff_code,
      external_branch_code: lead.external_branch_code,
      campaign_id: lead.campaign_id
    };

    const expDate = new Date();
    expDate.setFullYear(expDate.getFullYear() + 1);

    const newPolicy: Policy = {
      id: policyId,
      proposal_id: proposalId,
      policy_number: policyNumber,
      effective_date: issueDateStr,
      expiry_date: expDate.toISOString(),
      distribution_snapshot,
      status: 'ACTIVE',
      created_at: issueDateStr
    };

    // 2. Calculate Commissions using Policy Snapshot data (valid on issue date)
    const newTxns = calculateCommissionForPolicy(newPolicy, commissionRules, commissionPlans);

    for (const tx of newTxns) {
      setCommissionTransactions((prev) => [...prev, tx]);
      triggerIntegrationEvent(
        'COMMISSION_POSTED',
        {
          policy_id: newPolicy.id,
          tx_id: tx.commission_txn_id,
          recipient: tx.recipient_id,
          type: tx.recipient_type,
          amount: tx.commission_amount,
          rate: tx.rate
        },
        'SUCCESS'
      );
    }

    setPolicies((prev) => [newPolicy, ...prev]);
    addStatusHistory('POLICY', newPolicy.id, 'NONE', 'ACTIVE', changedBy, `Policy Issued: ${newPolicy.policy_number}. Certificate: ${isGroupProduct ? 'Group Certificate generated' : 'Individual Cert generated'}`);
    triggerIntegrationEvent(
      'POLICY_ISSUED',
      {
        policy_id: newPolicy.id,
        policy_number: newPolicy.policy_number,
        certificate_type: isGroupProduct ? 'GROUP_CERTIFICATE' : 'INDIVIDUAL_CERTIFICATE',
        snapshot: distribution_snapshot
      },
      'SUCCESS'
    );

    return newPolicy;
  };

  const resetDatabase = () => {
    setLeads(mockLeads);
    setQuotes([]);
    setQuoteVersions([]);
    setProposals([]);
    setUwReferrals([]);
    setPaymentRequests([]);
    setPolicies(mockPolicies);
    setCommissionTransactions(mockCommissionTransactions);
    setStatusHistory(mockStatusHistory);
    setIntegrationEvents(mockIntegrationEvents);
    setProducers(mockProducers);
    setProducerLevelAssignments(mockProducerLevelAssignments);
    setPartners(mockPartners);
    setPartnerChannels(mockPartnerChannels);
    setPartnerProductAuthorizations(mockPartnerProductAuthorizations);
    setProducts(mockProducts);
    setCoverages(mockCoverages);
  };

  // Modifiers
  const addProduct = (p: Product) => {
    setProducts((prev) => [...prev, p]);
    const newVer: ProductVersion = {
      id: `pv_${p.id.replace('prod_', '')}_v1`,
      product_id: p.id,
      product_version_code: `${p.product_code}_V1`,
      external_product_version_id: `EXT_${p.product_code}_V1`,
      effective_from: new Date().toISOString().split('T')[0],
      effective_to: '2028-12-31',
      product_engine_status: 'ACTIVE',
      distribution_status: 'enabled',
      last_synced_at: new Date().toISOString()
    };
    setProductVersions((prev) => [...prev, newVer]);
  };

  const addCoverage = (c: Coverage) => {
    setCoverages((prev) => [...prev, c]);
  };

  const addProducer = (p: Producer) => {
    setProducers((prev) => [...prev, p]);
    const newPla: ProducerLevelAssignment = {
      id: `pla_${p.id}_${Date.now()}`,
      producer_id: p.id,
      level: p.channel_id === 'ch_momo' ? 'Partner Platform' : 'Bank RM Gold',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '9999-12-31'
    };
    setProducerLevelAssignments((prev) => [...prev, newPla]);
  };

  const addPartner = (part: Partner) => {
    setPartners((prev) => [...prev, part]);
  };

  const addPartnerChannel = (pc: PartnerChannel) => {
    setPartnerChannels((prev) => [...prev, pc]);
  };

  const addPartnerProductAuth = (ppa: PartnerProductAuthorization) => {
    setPartnerProductAuthorizations((prev) => [...prev, ppa]);
  };

  const updateProducerLevel = (producerId: string, level: ProducerLevel) => {
    const today = new Date().toISOString().split('T')[0];
    setProducerLevelAssignments((prev) => {
      const ended = prev.map((a) => {
        if (a.producer_id === producerId && a.end_date === '9999-12-31') {
          return { ...a, end_date: today };
        }
        return a;
      });
      const added = [
        ...ended,
        {
          id: `pla_${producerId}_level_${Date.now()}`,
          producer_id: producerId,
          level,
          start_date: today,
          end_date: '9999-12-31'
        }
      ];
      return added;
    });
  };

  const recalculateCommissionForPolicyId = (policyId: string) => {
    const policy = policies.find((p) => p.id === policyId);
    if (!policy) return;

    // Calculate new txns
    const newTxns = calculateCommissionForPolicy(policy, commissionRules, commissionPlans);

    setCommissionTransactions((prev) => {
      // Remove old transactions for this policy
      const filtered = prev.filter((tx) => tx.policy_id !== policyId);
      return [...filtered, ...newTxns];
    });

    return newTxns;
  };

  const recalculateAllCommissions = () => {
    const allNewTxns: CommissionTransaction[] = [];
    for (const policy of policies) {
      const txns = calculateCommissionForPolicy(policy, commissionRules, commissionPlans);
      allNewTxns.push(...txns);
    }
    setCommissionTransactions(allNewTxns);
  };

  return (
    <PlatformContext.Provider
      value={{
        tenants,
        productLines,
        products,
        productVersions,
        coverages,
        channels,
        partners,
        partnerChannels,
        partnerProductAuthorizations,
        producers,
        producerLevelAssignments,
        commissionPlans,
        commissionRules,
        salesPlans,
        producerTargets,
        leads,
        quotes,
        quoteVersions,
        proposals,
        uwReferrals,
        paymentRequests,
        policies,
        commissionTransactions,
        statusHistory,
        integrationEvents,
        createLead,
        updateLeadStatus,
        createQuote,
        createQuoteVersion,
        createProposal,
        processUWReferral,
        createPaymentRequest,
        processPayment,
        resetDatabase,
        recalculateCommissionForPolicyId,
        recalculateAllCommissions,
        addStatusHistory,
        triggerIntegrationEvent,
        getProducerActiveLevel,
        getCoveragesForVersion,
        addProduct,
        addCoverage,
        addProducer,
        addPartner,
        addPartnerChannel,
        addPartnerProductAuth,
        updateProducerLevel
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return context;
}
