export interface Tenant {
  id: string;
  name: string;
  code: string;
}

export interface ProductLine {
  id: string;
  name: string;
  code: string;
}

export interface Product {
  id: string;
  product_line_id: string; // always HEALTH
  product_code: string;
  product_name: string;
  product_type: string;
  external_product_id: string;
  source_system: 'PRODUCT_RULE_ENGINE';
  status: 'ACTIVE' | 'INACTIVE';
  last_synced_at: string;
}

export interface ProductVersion {
  id: string;
  product_id: string;
  product_version_code: string;
  external_product_version_id: string;
  effective_from: string;
  effective_to: string;
  product_engine_status: 'ACTIVE' | 'DRAFT' | 'RETIRED';
  distribution_status: 'enabled' | 'disabled';
  last_synced_at: string;
}

export interface Coverage {
  id: string;
  product_version_id: string;
  benefit_code: string;
  benefit_name: string;
  limit_amount: number;
  sub_limit_amount: number;
  deductible: number;
  waiting_period: string;
  display_order: number;
  last_synced_at: string;
  base_premium_annual: number; // Keep for mock premium calculations
}

export type ChannelType = 'DIRECT_ONLINE' | 'EWALLET' | 'BANCA';

export interface Channel {
  id: string;
  name: string;
  code: string;
  type: ChannelType;
}

export interface Partner {
  id: string;
  name: string;
  code: string;
  type: string; // e.g., 'E-Wallet', 'Bank'
}

export interface PartnerChannel {
  id: string;
  partner_id: string;
  channel_id: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface PartnerProductAuthorization {
  id: string;
  partner_channel_id: string; // linked partner channel
  product_id: string;
  producer_id?: string; // optional producer limit
  distribution_status: 'enabled' | 'disabled';
  can_quote: boolean;
  can_submit: boolean;
  can_bind: boolean;
  can_collect_payment: boolean;
  max_discount_pct: number;
  valid_from: string;
  valid_to: string;
  status: 'draft' | 'active' | 'retired';
}

export interface Producer {
  id: string;
  name: string;
  code: string;
  partner_id?: string; // If bank RM or Momo Agent
  channel_id: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export type ProducerLevel =
  | 'Internal Gold'
  | 'Bank RM Silver'
  | 'Bank RM Gold'
  | 'Partner Platform'
  | 'System Producer';

export interface ProducerLevelAssignment {
  id: string;
  producer_id: string;
  level: ProducerLevel;
  start_date: string;
  end_date: string; // ISO date string or '9999-12-31'
}

export interface Lead {
  id: string;
  tenant_id: string;
  channel_id: string;
  partner_id?: string;
  producer_id?: string;
  prospect_name: string;
  email: string;
  phone: string;
  source_system: string;
  source_channel: string;
  external_staff_code?: string;
  external_branch_code?: string;
  campaign_id?: string;
  status: 'NEW' | 'CONTACTED' | 'QUOTED' | 'CONVERTED' | 'LOST';
  product_interest?: string;
  created_at: string;
}

export interface Quote {
  id: string;
  lead_id: string;
  product_version_id: string;
  created_at: string;
  status: 'DRAFT' | 'FINALIZED' | 'EXPIRED';
}

export interface DiscountApplied {
  id: string;
  name: string;
  rate: number; // e.g., 0.10 for 10%
  priority: number;
  resolution_order: number;
  resolution_strategy: 'ADDITIVE' | 'MULTIPLY';
  stackable_flag: boolean;
  exclusive_flag: boolean;
  campaign_id?: string;
}

export interface QuoteVersion {
  id: string;
  quote_id: string;
  version_number: number;
  coverages_selected: string[]; // Coverage IDs
  discounts_applied: DiscountApplied[];
  base_premium: number;
  final_premium: number;
  created_at: string;
}

export interface Proposal {
  id: string;
  quote_version_id: string;
  kyc_status: 'PENDING' | 'APPROVED' | 'FAILED';
  kyc_details: {
    fullName: string;
    nationalId: string;
    dob: string;
    gender: string;
    height: number;
    weight: number;
    hasPreExistingConditions: boolean;
    preExistingDetails?: string;
    sumInsured: number;
    // Corporate Specific Fields
    group_size?: number;
    previous_claim_ratio?: number;
    underwriter_loading?: number;
  };
  uw_status: 'AUTO_APPROVED' | 'REFERRED' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

export interface UWReferral {
  id: string;
  proposal_id: string;
  reason: string;
  underwriter_notes?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  assigned_to?: string;
  created_at: string;
  updated_at?: string;
}

export interface PaymentRequest {
  id: string;
  proposal_id: string;
  amount: number;
  payment_method: 'CREDIT_CARD' | 'E_WALLET' | 'BANK_TRANSFER';
  transaction_reference?: string;
  status: 'PENDING' | 'PAID' | 'FAILED';
  created_at: string;
}

export interface PolicySnapshot {
  policy_id: string;
  policy_no: string;
  channel_id: string;
  partner_id?: string;
  selling_producer_id?: string;
  producer_level_assignment_id?: string;
  producer_level_at_issue?: ProducerLevel;
  product_id: string;
  product_line: string;
  total_premium: number;
  issue_date: string;
  source_system?: string;
  source_channel?: string;
  external_staff_code?: string;
  external_branch_code?: string;
  campaign_id?: string;
}

export interface Policy {
  id: string;
  proposal_id: string;
  policy_number: string;
  effective_date: string;
  expiry_date: string;
  distribution_snapshot: PolicySnapshot;
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED';
  created_at: string;
}

export interface CommissionPlan {
  id: string;
  name: string;
  product_id: string; // 'ALL' or specific product_id
  channel_id: string;
  partner_id?: string; // option for partner target
  valid_from: string;
  valid_to: string;
  status: 'active' | 'inactive';
  priority: number;
  resolution_order: number;
  resolution_strategy: 'MULTIPLY' | 'ADDITIVE' | 'STACK';
}

export interface CommissionRule {
  id: string;
  commission_plan_id: string;
  producer_level: ProducerLevel | 'ALL' | 'PARTNER';
  commission_rate_percentage: number;
  valid_from: string;
  valid_to: string;
  status: 'active' | 'inactive';
  priority: number;
  resolution_order: number;
  stackable_flag: boolean;
  rule_code: string;
}

export interface CommissionTransaction {
  commission_txn_id: string;
  tenant_id: string;
  policy_id: string;
  policy_no: string;
  commission_plan_id: string;
  commission_rule_id: string;
  recipient_type: 'PARTNER' | 'PRODUCER' | 'INTERNAL';
  recipient_id: string;
  recipient_name: string;
  producer_id: string | null;
  producer_level_assignment_id: string | null;
  transaction_type: 'REVENUE_SHARE' | 'PRODUCER_INCENTIVE' | 'NO_COMMISSION';
  eligible_premium: number;
  rate: number;
  commission_amount: number;
  commission_status: 'CALCULATED' | 'PAID' | 'PENDING';
  calculated_at: string;
  calculation_basis_detail: string;
}

export interface SalesPlan {
  id: string;
  year: number;
  month: number; // 1-12
  target_premium: number;
  channel_id: string;
}

export interface ProducerTarget {
  id: string;
  producer_id: string;
  year: number;
  month: number;
  target_premium: number;
}

export interface SalesPerformanceSnapshot {
  id: string;
  year: number;
  month: number;
  channel_id: string;
  issued_policies_count: number;
  written_premium: number;
}

export interface IntegrationEvent {
  id: string;
  event_type:
    | 'KYC_VERIFICATION'
    | 'PAYMENT_RECEIVED'
    | 'POLICY_ISSUED'
    | 'COMMISSION_POSTED'
    | 'UW_DECISION'
    | 'PRODUCT_ELIGIBILITY_CHECK'
    | 'PRODUCT_PREMIUM_CALCULATION'
    | 'PRODUCT_REFERRAL_EVALUATION';
  payload: string; // JSON string
  timestamp: string;
  status: 'SUCCESS' | 'FAILED';
}

export interface StatusHistory {
  id: string;
  entity_type: 'LEAD' | 'QUOTE' | 'PROPOSAL' | 'REFERRAL' | 'PAYMENT' | 'POLICY';
  entity_id: string;
  old_status: string;
  new_status: string;
  changed_at: string;
  changed_by: string;
  reason?: string;
}
