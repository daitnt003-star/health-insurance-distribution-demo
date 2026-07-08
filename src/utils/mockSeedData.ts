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
  StatusHistory,
  IntegrationEvent,
  Policy,
  CommissionTransaction
} from '../types/insurance';

export const mockTenants: Tenant[] = [
  { id: 'tenant_abc', name: 'ABC Insurance Group', code: 'ABC_INS' }
];

export const mockProductLines: ProductLine[] = [
  { id: 'pl_health', name: 'Health Insurance', code: 'HEALTH' }
];

export const mockProducts: Product[] = [
  {
    id: 'prod_ind_2026',
    product_line_id: 'pl_health',
    product_name: 'Individual Health 2026',
    product_code: 'HEALTH_IND_2026',
    product_type: 'Individual',
    external_product_id: 'EXT_HEALTH_IND_2026',
    source_system: 'PRODUCT_RULE_ENGINE',
    status: 'ACTIVE',
    last_synced_at: '2026-07-08T09:00:00Z'
  },
  {
    id: 'prod_sme_2026',
    product_line_id: 'pl_health',
    product_name: 'SME Group Health 2026',
    product_code: 'HEALTH_SME_2026',
    product_type: 'Group',
    external_product_id: 'EXT_HEALTH_SME_2026',
    source_system: 'PRODUCT_RULE_ENGINE',
    status: 'ACTIVE',
    last_synced_at: '2026-07-08T09:00:00Z'
  }
];

export const mockProductVersions: ProductVersion[] = [
  {
    id: 'pv_ind_2026',
    product_id: 'prod_ind_2026',
    product_version_code: 'HEALTH_IND_2026_V1',
    external_product_version_id: 'EXT_HEALTH_IND_2026_V1',
    effective_from: '2026-01-01',
    effective_to: '2028-12-31',
    product_engine_status: 'ACTIVE',
    distribution_status: 'enabled',
    last_synced_at: '2026-07-08T09:00:00Z'
  },
  {
    id: 'pv_sme_2026',
    product_id: 'prod_sme_2026',
    product_version_code: 'HEALTH_SME_2026_V1',
    external_product_version_id: 'EXT_HEALTH_SME_2026_V1',
    effective_from: '2026-01-01',
    effective_to: '2028-12-31',
    product_engine_status: 'ACTIVE',
    distribution_status: 'enabled',
    last_synced_at: '2026-07-08T09:00:00Z'
  }
];

export const mockCoverages: Coverage[] = [
  // Individual Health Coverages
  {
    id: 'cov_ind_inpatient',
    product_version_id: 'pv_ind_2026',
    benefit_name: 'Standard Inpatient Benefit',
    benefit_code: 'IND_INPATIENT',
    limit_amount: 60000,
    sub_limit_amount: 5000,
    deductible: 100,
    waiting_period: '30 Days',
    display_order: 1,
    last_synced_at: '2026-07-08T09:00:00Z',
    base_premium_annual: 300
  },
  {
    id: 'cov_ind_outpatient',
    product_version_id: 'pv_ind_2026',
    benefit_name: 'Outpatient Care Rider',
    benefit_code: 'IND_OUTPATIENT',
    limit_amount: 6000,
    sub_limit_amount: 500,
    deductible: 20,
    waiting_period: 'None',
    display_order: 2,
    last_synced_at: '2026-07-08T09:00:00Z',
    base_premium_annual: 150
  },
  {
    id: 'cov_ind_dental',
    product_version_id: 'pv_ind_2026',
    benefit_name: 'Dental Care Rider',
    benefit_code: 'IND_DENTAL',
    limit_amount: 3000,
    sub_limit_amount: 250,
    deductible: 10,
    waiting_period: '90 Days',
    display_order: 3,
    last_synced_at: '2026-07-08T09:00:00Z',
    base_premium_annual: 100
  },

  // SME Group Health Coverages
  {
    id: 'cov_sme_inpatient',
    product_version_id: 'pv_sme_2026',
    benefit_name: 'SME Executive Inpatient Benefit',
    benefit_code: 'SME_INPATIENT',
    limit_amount: 200000,
    sub_limit_amount: 20000,
    deductible: 0,
    waiting_period: 'None',
    display_order: 1,
    last_synced_at: '2026-07-08T09:00:00Z',
    base_premium_annual: 1000
  },
  {
    id: 'cov_sme_outpatient',
    product_version_id: 'pv_sme_2026',
    benefit_name: 'SME Executive Outpatient Rider',
    benefit_code: 'SME_OUTPATIENT',
    limit_amount: 15000,
    sub_limit_amount: 1500,
    deductible: 0,
    waiting_period: 'None',
    display_order: 2,
    last_synced_at: '2026-07-08T09:00:00Z',
    base_premium_annual: 400
  }
];

export const mockChannels: Channel[] = [
  { id: 'ch_direct', name: 'Direct Online', code: 'DIRECT_ONLINE', type: 'DIRECT_ONLINE' },
  { id: 'ch_momo', name: 'MoMo Mini App', code: 'EWALLET', type: 'EWALLET' },
  { id: 'ch_banca', name: 'Bank Bancassurance', code: 'BANCA', type: 'BANCA' }
];

export const mockPartners: Partner[] = [
  { id: 'part_momo', name: 'MoMo', code: 'MOMO', type: 'E-Wallet' },
  { id: 'part_bank_abc', name: 'Bank ABC', code: 'BANK_ABC', type: 'Bank' }
];

export const mockPartnerChannels: PartnerChannel[] = [
  { id: 'pc_momo_app', partner_id: 'part_momo', channel_id: 'ch_momo', status: 'ACTIVE' },
  { id: 'pc_bank_banca', partner_id: 'part_bank_abc', channel_id: 'ch_banca', status: 'ACTIVE' }
];

export const mockPartnerProductAuthorizations: PartnerProductAuthorization[] = [
  {
    id: 'ppa_momo_ind',
    partner_channel_id: 'pc_momo_app',
    product_id: 'prod_ind_2026',
    distribution_status: 'enabled',
    can_quote: true,
    can_submit: true,
    can_bind: true,
    can_collect_payment: true,
    max_discount_pct: 10,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active'
  },
  {
    id: 'ppa_bank_ind',
    partner_channel_id: 'pc_bank_banca',
    product_id: 'prod_ind_2026',
    distribution_status: 'enabled',
    can_quote: true,
    can_submit: true,
    can_bind: true,
    can_collect_payment: true,
    max_discount_pct: 15,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active'
  },
  {
    id: 'ppa_bank_sme',
    partner_channel_id: 'pc_bank_banca',
    product_id: 'prod_sme_2026',
    distribution_status: 'enabled',
    can_quote: true,
    can_submit: true,
    can_bind: false, // Bank ABC cannot bind SME Group Health before underwriting approval
    can_collect_payment: true,
    max_discount_pct: 10,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active'
  }
];

export const mockProducers: Producer[] = [
  {
    id: 'prod_direct_sys',
    name: 'Direct Online System',
    code: 'DIRECT_ONLINE_SYSTEM',
    channel_id: 'ch_direct',
    email: 'direct-system@abcinsurance.com',
    status: 'ACTIVE'
  },
  {
    id: 'prod_abc_tele',
    name: 'ABC Telesales 001',
    code: 'ABC_TELE_001',
    channel_id: 'ch_direct',
    email: 'abc_tele_001@abcinsurance.com',
    status: 'ACTIVE'
  },
  {
    id: 'prod_momo_plat',
    name: 'MoMo Platform Producer',
    code: 'MOMO_PLATFORM_PRODUCER',
    partner_id: 'part_momo',
    channel_id: 'ch_momo',
    email: 'momo-integration@abcinsurance.com',
    status: 'ACTIVE'
  },
  {
    id: 'prod_bank_plat',
    name: 'Bank ABC Platform',
    code: 'BANKABC_PLATFORM',
    partner_id: 'part_bank_abc',
    channel_id: 'ch_banca',
    email: 'banca-integration@bankabc.com',
    status: 'ACTIVE'
  },
  {
    id: 'prod_bank_rm_001',
    name: 'Bank RM Gold 001',
    code: 'BANKABC_RM_001',
    partner_id: 'part_bank_abc',
    channel_id: 'ch_banca',
    email: 'rm001@bankabc.com',
    status: 'ACTIVE'
  },
  {
    id: 'prod_bank_rm_002',
    name: 'Bank Corporate RM 002',
    code: 'BANKABC_CORP_RM_002',
    partner_id: 'part_bank_abc',
    channel_id: 'ch_banca',
    email: 'rm002@bankabc.com',
    status: 'ACTIVE'
  }
];

export const mockProducerLevelAssignments: ProducerLevelAssignment[] = [
  {
    id: 'pla_direct_sys',
    producer_id: 'prod_direct_sys',
    level: 'System Producer',
    start_date: '2025-01-01',
    end_date: '9999-12-31'
  },
  {
    id: 'pla_abc_tele',
    producer_id: 'prod_abc_tele',
    level: 'Internal Gold',
    start_date: '2025-01-01',
    end_date: '9999-12-31'
  },
  {
    id: 'pla_momo_plat',
    producer_id: 'prod_momo_plat',
    level: 'Partner Platform',
    start_date: '2025-01-01',
    end_date: '9999-12-31'
  },
  {
    id: 'pla_bank_plat',
    producer_id: 'prod_bank_plat',
    level: 'Partner Platform',
    start_date: '2025-01-01',
    end_date: '9999-12-31'
  },
  {
    id: 'pla_bank_rm_001',
    producer_id: 'prod_bank_rm_001',
    level: 'Bank RM Gold',
    start_date: '2025-01-01',
    end_date: '9999-12-31'
  },
  {
    id: 'pla_bank_rm_002',
    producer_id: 'prod_bank_rm_002',
    level: 'Bank RM Gold',
    start_date: '2025-01-01',
    end_date: '9999-12-31'
  }
];

export const mockCommissionPlans: CommissionPlan[] = [
  {
    id: 'DIRECT_ONLINE_NO_COMMISSION',
    name: 'Direct Online No Commission Plan',
    product_id: 'ALL',
    channel_id: 'ch_direct',
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 1,
    resolution_order: 1,
    resolution_strategy: 'STACK'
  },
  {
    id: 'MOMO_HEALTH_REVSHARE_2026',
    name: 'MoMo Health Revenue Share 2026',
    product_id: 'prod_ind_2026',
    channel_id: 'ch_momo',
    partner_id: 'part_momo',
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 1,
    resolution_order: 1,
    resolution_strategy: 'STACK'
  },
  {
    id: 'BANK_ABC_HEALTH_REVSHARE_2026',
    name: 'Bank ABC Health Revenue Share 2026',
    product_id: 'ALL',
    channel_id: 'ch_banca',
    partner_id: 'part_bank_abc',
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 1,
    resolution_order: 1,
    resolution_strategy: 'STACK'
  },
  {
    id: 'BANK_RM_HEALTH_INCENTIVE_2026',
    name: 'Bank RM Health Incentive 2026',
    product_id: 'prod_ind_2026',
    channel_id: 'ch_banca',
    partner_id: 'part_bank_abc',
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 2,
    resolution_order: 1,
    resolution_strategy: 'STACK'
  }
];

export const mockCommissionRules: CommissionRule[] = [
  {
    id: 'cr_direct_none',
    commission_plan_id: 'DIRECT_ONLINE_NO_COMMISSION',
    producer_level: 'System Producer',
    commission_rate_percentage: 0,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 1,
    resolution_order: 1,
    stackable_flag: false,
    rule_code: 'DIRECT_NO_COMMISSION'
  },
  {
    id: 'cr_momo_revshare',
    commission_plan_id: 'MOMO_HEALTH_REVSHARE_2026',
    producer_level: 'Partner Platform',
    commission_rate_percentage: 15,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 1,
    resolution_order: 1,
    stackable_flag: true,
    rule_code: 'MOMO_REVSHARE'
  },
  {
    id: 'cr_bank_abc_revshare',
    commission_plan_id: 'BANK_ABC_HEALTH_REVSHARE_2026',
    producer_level: 'Partner Platform',
    commission_rate_percentage: 20,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 1,
    resolution_order: 1,
    stackable_flag: true,
    rule_code: 'BANK_ABC_REVSHARE'
  },
  {
    id: 'cr_bank_rm_gold_incentive',
    commission_plan_id: 'BANK_RM_HEALTH_INCENTIVE_2026',
    producer_level: 'Bank RM Gold',
    commission_rate_percentage: 3,
    valid_from: '2026-01-01',
    valid_to: '2028-12-31',
    status: 'active',
    priority: 2,
    resolution_order: 1,
    stackable_flag: true,
    rule_code: 'BANK_RM_GOLD_INCENTIVE'
  }
];

export const mockPolicies: Policy[] = [
  {
    id: 'pol_scenario_a',
    proposal_id: 'prop_scenario_a',
    policy_number: 'HL-2026-000001',
    effective_date: '2026-07-01',
    expiry_date: '2027-06-30',
    status: 'ACTIVE',
    created_at: '2026-07-01T10:05:00Z',
    distribution_snapshot: {
      policy_id: 'pol_scenario_a',
      policy_no: 'HL-2026-000001',
      channel_id: 'ch_direct',
      partner_id: undefined,
      selling_producer_id: 'prod_direct_sys',
      producer_level_assignment_id: 'pla_direct_sys',
      producer_level_at_issue: 'System Producer',
      product_id: 'prod_ind_2026',
      product_line: 'HEALTH',
      total_premium: 7760000,
      issue_date: '2026-07-01'
    }
  },
  {
    id: 'pol_scenario_b',
    proposal_id: 'prop_scenario_b',
    policy_number: 'HL-2026-000002',
    effective_date: '2026-07-02',
    expiry_date: '2027-06-30',
    status: 'ACTIVE',
    created_at: '2026-07-02T14:35:00Z',
    distribution_snapshot: {
      policy_id: 'pol_scenario_b',
      policy_no: 'HL-2026-000002',
      channel_id: 'ch_momo',
      partner_id: 'part_momo',
      selling_producer_id: 'prod_momo_plat',
      producer_level_assignment_id: 'pla_momo_plat',
      producer_level_at_issue: 'Partner Platform',
      product_id: 'prod_ind_2026',
      product_line: 'HEALTH',
      total_premium: 7360000,
      issue_date: '2026-07-02'
    }
  },
  {
    id: 'pol_scenario_c',
    proposal_id: 'prop_scenario_c',
    policy_number: 'HL-2026-000003',
    effective_date: '2026-07-03',
    expiry_date: '2027-06-30',
    status: 'ACTIVE',
    created_at: '2026-07-03T09:20:00Z',
    distribution_snapshot: {
      policy_id: 'pol_scenario_c',
      policy_no: 'HL-2026-000003',
      channel_id: 'ch_banca',
      partner_id: 'part_bank_abc',
      selling_producer_id: 'prod_bank_rm_001',
      producer_level_assignment_id: 'pla_bank_rm_001',
      producer_level_at_issue: 'Bank RM Gold',
      product_id: 'prod_ind_2026',
      product_line: 'HEALTH',
      total_premium: 9500000,
      issue_date: '2026-07-03'
    }
  },
  {
    id: 'pol_scenario_d',
    proposal_id: 'prop_scenario_d',
    policy_number: 'HL-2026-000004',
    effective_date: '2026-07-04',
    expiry_date: '2027-06-30',
    status: 'ACTIVE',
    created_at: '2026-07-04T16:55:00Z',
    distribution_snapshot: {
      policy_id: 'pol_scenario_d',
      policy_no: 'HL-2026-000004',
      channel_id: 'ch_banca',
      partner_id: 'part_bank_abc',
      selling_producer_id: 'prod_bank_rm_002',
      producer_level_assignment_id: 'pla_bank_rm_002',
      producer_level_at_issue: 'Bank RM Gold',
      product_id: 'prod_sme_2026',
      product_line: 'HEALTH',
      total_premium: 276000000,
      issue_date: '2026-07-04'
    }
  }
];

export const mockCommissionTransactions: CommissionTransaction[] = [
  {
    commission_txn_id: 'ctxn_pol_scenario_a_cr_direct_none',
    tenant_id: 'tenant_abc',
    policy_id: 'pol_scenario_a',
    policy_no: 'HL-2026-000001',
    commission_plan_id: 'DIRECT_ONLINE_NO_COMMISSION',
    commission_rule_id: 'cr_direct_none',
    recipient_type: 'PRODUCER',
    recipient_id: 'prod_direct_sys',
    recipient_name: 'Direct Online System',
    producer_id: 'prod_direct_sys',
    producer_level_assignment_id: 'pla_direct_sys',
    transaction_type: 'NO_COMMISSION',
    eligible_premium: 7760000,
    rate: 0,
    commission_amount: 0,
    commission_status: 'CALCULATED',
    calculated_at: '2026-07-01T10:05:00Z',
    calculation_basis_detail: 'Calculated 0% commission under plan DIRECT_ONLINE_NO_COMMISSION for recipient Direct Online System from eligible premium of $7,760,000'
  },
  {
    commission_txn_id: 'ctxn_pol_scenario_b_cr_momo_revshare',
    tenant_id: 'tenant_abc',
    policy_id: 'pol_scenario_b',
    policy_no: 'HL-2026-000002',
    commission_plan_id: 'MOMO_HEALTH_REVSHARE_2026',
    commission_rule_id: 'cr_momo_revshare',
    recipient_type: 'PARTNER',
    recipient_id: 'part_momo',
    recipient_name: 'MoMo',
    producer_id: 'prod_momo_plat',
    producer_level_assignment_id: 'pla_momo_plat',
    transaction_type: 'REVENUE_SHARE',
    eligible_premium: 7360000,
    rate: 15,
    commission_amount: 1104000,
    commission_status: 'CALCULATED',
    calculated_at: '2026-07-02T14:35:00Z',
    calculation_basis_detail: 'Calculated 15% commission under plan MOMO_HEALTH_REVSHARE_2026 for recipient MoMo from eligible premium of $7,360,000'
  },
  {
    commission_txn_id: 'ctxn_pol_scenario_c_cr_bank_abc_revshare',
    tenant_id: 'tenant_abc',
    policy_id: 'pol_scenario_c',
    policy_no: 'HL-2026-000003',
    commission_plan_id: 'BANK_ABC_HEALTH_REVSHARE_2026',
    commission_rule_id: 'cr_bank_abc_revshare',
    recipient_type: 'PARTNER',
    recipient_id: 'part_bank_abc',
    recipient_name: 'Bank ABC',
    producer_id: 'prod_bank_rm_001',
    producer_level_assignment_id: 'pla_bank_rm_001',
    transaction_type: 'REVENUE_SHARE',
    eligible_premium: 9500000,
    rate: 20,
    commission_amount: 1900000,
    commission_status: 'CALCULATED',
    calculated_at: '2026-07-03T09:20:00Z',
    calculation_basis_detail: 'Calculated 20% commission under plan BANK_ABC_HEALTH_REVSHARE_2026 for recipient Bank ABC from eligible premium of $9,500,000'
  },
  {
    commission_txn_id: 'ctxn_pol_scenario_c_cr_bank_rm_gold_incentive',
    tenant_id: 'tenant_abc',
    policy_id: 'pol_scenario_c',
    policy_no: 'HL-2026-000003',
    commission_plan_id: 'BANK_RM_HEALTH_INCENTIVE_2026',
    commission_rule_id: 'cr_bank_rm_gold_incentive',
    recipient_type: 'PRODUCER',
    recipient_id: 'prod_bank_rm_001',
    recipient_name: 'Bank RM 001',
    producer_id: 'prod_bank_rm_001',
    producer_level_assignment_id: 'pla_bank_rm_001',
    transaction_type: 'PRODUCER_INCENTIVE',
    eligible_premium: 9500000,
    rate: 3,
    commission_amount: 285000,
    commission_status: 'CALCULATED',
    calculated_at: '2026-07-03T09:20:00Z',
    calculation_basis_detail: 'Calculated 3% commission under plan BANK_RM_HEALTH_INCENTIVE_2026 for recipient Bank RM 001 from eligible premium of $9,500,000'
  },
  {
    commission_txn_id: 'ctxn_pol_scenario_d_cr_bank_abc_revshare',
    tenant_id: 'tenant_abc',
    policy_id: 'pol_scenario_d',
    policy_no: 'HL-2026-000004',
    commission_plan_id: 'BANK_ABC_HEALTH_REVSHARE_2026',
    commission_rule_id: 'cr_bank_abc_revshare',
    recipient_type: 'PARTNER',
    recipient_id: 'part_bank_abc',
    recipient_name: 'Bank ABC',
    producer_id: 'prod_bank_rm_002',
    producer_level_assignment_id: 'pla_bank_rm_002',
    transaction_type: 'REVENUE_SHARE',
    eligible_premium: 276000000,
    rate: 20,
    commission_amount: 55200000,
    commission_status: 'CALCULATED',
    calculated_at: '2026-07-04T16:55:00Z',
    calculation_basis_detail: 'Calculated 20% commission under plan BANK_ABC_HEALTH_REVSHARE_2026 for recipient Bank ABC from eligible premium of $276,000,000'
  }
];

export const mockSalesPlans: SalesPlan[] = [
  { id: 'sp_direct_2026_07', year: 2026, month: 7, target_premium: 50000, channel_id: 'ch_direct' },
  { id: 'sp_momo_2026_07', year: 2026, month: 7, target_premium: 80000, channel_id: 'ch_momo' },
  { id: 'sp_banca_2026_07', year: 2026, month: 7, target_premium: 320000, channel_id: 'ch_banca' }
];

export const mockProducerTargets: ProducerTarget[] = [
  { id: 'pt_rm001_07', producer_id: 'prod_bank_rm_001', year: 2026, month: 7, target_premium: 40000 },
  { id: 'pt_rm002_07', producer_id: 'prod_bank_rm_002', year: 2026, month: 7, target_premium: 100000 }
];

// Initial active records to populate tables
export const mockLeads: Lead[] = [
  {
    id: 'lead_a_direct',
    tenant_id: 'tenant_abc',
    channel_id: 'ch_direct',
    prospect_name: 'Alex Direct Buyer',
    email: 'alex.db@gmail.com',
    phone: '+84903123456',
    source_system: 'DIRECT_WEBSITE',
    source_channel: 'DIRECT_ONLINE',
    campaign_id: 'CAMP_WEB_3',
    status: 'NEW',
    created_at: '2026-07-01T10:00:00Z'
  },
  {
    id: 'lead_b_momo',
    tenant_id: 'tenant_abc',
    channel_id: 'ch_momo',
    partner_id: 'part_momo',
    producer_id: 'prod_momo_plat',
    prospect_name: 'Nguyen Momo User',
    email: 'momo.user@momo.vn',
    phone: '+84918234567',
    source_system: 'MOMO_MINI_APP',
    source_channel: 'EWALLET',
    campaign_id: 'CAMP_MOMO_8',
    status: 'CONTACTED',
    created_at: '2026-07-02T14:30:00Z'
  },
  {
    id: 'lead_c_banca',
    tenant_id: 'tenant_abc',
    channel_id: 'ch_banca',
    partner_id: 'part_bank_abc',
    producer_id: 'prod_bank_rm_001',
    prospect_name: 'Tran Banca Lead',
    email: 'tran.banca@bankabc.com',
    phone: '+84989345678',
    source_system: 'BANK_ABC_APP',
    source_channel: 'BANCA',
    external_staff_code: 'RM001',
    external_branch_code: 'HCM01',
    campaign_id: 'CAMP_BANK_5',
    status: 'QUOTED',
    created_at: '2026-07-03T09:15:00Z'
  },
  {
    id: 'lead_d_corporate',
    tenant_id: 'tenant_abc',
    channel_id: 'ch_banca',
    partner_id: 'part_bank_abc',
    producer_id: 'prod_bank_rm_002',
    prospect_name: 'ABC Manufacturing',
    email: 'procurement@abcmanufacturing.vn',
    phone: '+842838442222',
    source_system: 'BANK_CORP_PORTAL',
    source_channel: 'BANCA',
    external_staff_code: 'RM002',
    external_branch_code: 'HCM02',
    status: 'NEW',
    created_at: '2026-07-04T16:45:00Z'
  }
];

export const mockStatusHistory: StatusHistory[] = [
  {
    id: 'sh_001',
    entity_type: 'LEAD',
    entity_id: 'lead_c_banca',
    old_status: 'NEW',
    new_status: 'CONTACTED',
    changed_at: '2026-07-03T09:16:00Z',
    changed_by: 'BANKABC_RM_001',
    reason: 'Initial follow-up call with customer.'
  }
];

export const mockIntegrationEvents: IntegrationEvent[] = [
  {
    id: 'evt_001',
    event_type: 'KYC_VERIFICATION',
    payload: JSON.stringify({ lead_id: 'lead_c_banca', status: 'SUCCESS', verified_at: '2026-07-03T09:18:00Z' }),
    timestamp: '2026-07-03T09:18:00Z',
    status: 'SUCCESS'
  }
];
