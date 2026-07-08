import {
  PartnerProductAuthorization,
  PartnerChannel,
  DiscountApplied,
  ProducerLevelAssignment,
  CommissionPlan,
  CommissionRule,
  ProducerLevel,
  PolicySnapshot,
  Policy,
  CommissionTransaction
} from '../types/insurance';

/**
 * Checks if a product is authorized for sale on a given partner and channel.
 */
export function checkProductAuthorization(
  partnerId: string | undefined,
  channelId: string,
  productId: string,
  authorizations: PartnerProductAuthorization[],
  partnerChannels: PartnerChannel[],
  producerId?: string
): { authorized: boolean; reason?: string } {
  // 1. Direct Online & Internal Telesales validations
  if (channelId === 'ch_direct') {
    if (productId === 'prod_sme_2026') {
      return { authorized: false, reason: 'Direct Online / Telesales channel cannot sell SME Group Health 2026.' };
    }
    return { authorized: true };
  }

  // 2. Partner Specific Checks
  if (partnerId === 'part_momo' && productId === 'prod_sme_2026') {
    return { authorized: false, reason: 'MoMo cannot sell SME Group Health 2026.' };
  }

  if (!partnerId) {
    return { authorized: false, reason: 'Partner ID is missing for partner-distributed channel.' };
  }

  // Find partner channel mapping
  const pc = partnerChannels.find(
    (c) => c.partner_id === partnerId && c.channel_id === channelId && c.status === 'ACTIVE'
  );
  if (!pc) {
    return {
      authorized: false,
      reason: `Partner channel link inactive or not found for Partner: ${partnerId}, Channel: ${channelId}.`
    };
  }

  // Find authorization credentials
  const auth = authorizations.find(
    (a) =>
      a.partner_channel_id === pc.id &&
      a.product_id === productId &&
      a.status === 'active' &&
      a.distribution_status === 'enabled'
  );

  if (!auth) {
    return {
      authorized: false,
      reason: `Product ${productId} is not authorized for this Partner Channel link.`
    };
  }

  // Validate date ranges
  const nowStr = new Date().toISOString().split('T')[0];
  if (nowStr < auth.valid_from || nowStr > auth.valid_to) {
    return {
      authorized: false,
      reason: `Product authorization date range is invalid (${auth.valid_from} to ${auth.valid_to}).`
    };
  }

  // Verify Quote Action permission
  if (!auth.can_quote) {
    return {
      authorized: false,
      reason: 'Quoting is disabled under this channel authorization.'
    };
  }

  // If a specific producer constraint is link-restricted
  if (auth.producer_id && producerId && auth.producer_id !== producerId) {
    return {
      authorized: false,
      reason: 'Product is restricted to another selling producer.'
    };
  }

  return { authorized: true };
}

/**
 * Underwriting evaluator.
 * - Auto-Approval: Age < 60, Sum Insured < $100,000, and no pre-existing conditions.
 * - UW Referral: Age >= 60, Sum Insured >= $100,000, or any pre-existing conditions.
 * - SME Corporate Health (prod_sme_2026) ALWAYS requires underwriting referral.
 */
export function evaluateUnderwriting(
  age: number,
  sumInsured: number,
  hasPreExistingConditions: boolean,
  productId?: string
): { status: 'AUTO_APPROVED' | 'REFERRED'; reason?: string } {
  if (productId === 'prod_sme_2026') {
    return {
      status: 'REFERRED',
      reason: 'SME Corporate Group Health underwriting referral is always required for group risk assessment.'
    };
  }

  if (sumInsured >= 100000) {
    return {
      status: 'REFERRED',
      reason: `Sum Insured ($${sumInsured.toLocaleString()}) meets or exceeds the Auto-UW threshold of $100,000.`
    };
  }

  if (age >= 60) {
    return {
      status: 'REFERRED',
      reason: `Applicant age (${age}) meets or exceeds the auto-approval threshold of 60.`
    };
  }

  if (hasPreExistingConditions) {
    return {
      status: 'REFERRED',
      reason: 'Pre-existing medical conditions declared, requiring manual review.'
    };
  }

  return { status: 'AUTO_APPROVED' };
}

/**
 * Calculates premium applying discount rules:
 * - Returns matched discount rules, priorities, and strategies.
 * - Handles Exclusive and Stackable validations.
 */
export function calculatePremium(
  basePremium: number,
  discounts: DiscountApplied[],
  underwriterLoadingPercentage: number = 0
): {
  finalPremium: number;
  appliedDiscounts: DiscountApplied[];
  matchedRules: DiscountApplied[];
} {
  // Store all input rules as matched rules
  const matchedRules = [...discounts];

  if (discounts.length === 0) {
    const loadedPremium = Math.round(basePremium * (1 + underwriterLoadingPercentage) * 100) / 100;
    return { finalPremium: loadedPremium, appliedDiscounts: [], matchedRules };
  }

  // 1. Sort by Priority (lower number = higher priority) then Resolution Order
  const sortedDiscounts = [...discounts].sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    return a.resolution_order - b.resolution_order;
  });

  // 2. Check for Exclusive Discounts
  const exclusiveDiscount = sortedDiscounts.find((d) => d.exclusive_flag);
  let applied: DiscountApplied[] = [];
  let tempPremium = basePremium;

  if (exclusiveDiscount) {
    applied = [exclusiveDiscount];
    const rate = Math.min(1, Math.max(0, exclusiveDiscount.rate));
    tempPremium = basePremium * (1 - rate);
  } else {
    // 3. Process Stackable & Non-stackable
    let additiveRateSum = 0;
    let hasAppliedNonStackable = false;

    for (const discount of sortedDiscounts) {
      if (hasAppliedNonStackable) break;

      if (!discount.stackable_flag) {
        if (applied.length === 0) {
          applied.push(discount);
          const rate = Math.min(1, Math.max(0, discount.rate));
          tempPremium = basePremium * (1 - rate);
          hasAppliedNonStackable = true;
        }
        continue;
      }

      // It is stackable
      applied.push(discount);
      if (discount.resolution_strategy === 'ADDITIVE') {
        additiveRateSum += discount.rate;
      } else {
        const rate = Math.min(1, Math.max(0, discount.rate));
        tempPremium = tempPremium * (1 - rate);
      }
    }

    if (additiveRateSum > 0 && !hasAppliedNonStackable) {
      const combinedAdditiveRate = Math.min(1, additiveRateSum);
      tempPremium = tempPremium * (1 - combinedAdditiveRate);
    }
  }

  // Apply underwriter loading if present (loading is applied AFTER discounts)
  tempPremium = tempPremium * (1 + underwriterLoadingPercentage);

  return {
    finalPremium: Math.round(tempPremium * 100) / 100,
    appliedDiscounts: applied,
    matchedRules
  };
}

export interface CommissionResultItem {
  recipientId: string;
  recipientType: 'PRODUCER' | 'PARTNER';
  rateApplied: number;
  amount: number;
  ruleId: string;
}

export function calculateCommissionForPolicy(
  policy: Policy,
  rules: CommissionRule[],
  plans: CommissionPlan[]
): CommissionTransaction[] {
  const snap = policy.distribution_snapshot;
  const issueDateStr = snap.issue_date || policy.effective_date;
  const issueDateOnly = issueDateStr.split('T')[0];

  // 1. Find matching plans
  const matchedPlans = plans.filter((plan) => {
    if (plan.status !== 'active') return false;
    // Check date range
    if (issueDateOnly < plan.valid_from || issueDateOnly > plan.valid_to) return false;
    // Check channel
    if (plan.channel_id !== snap.channel_id) return false;
    // Check partner
    if (plan.partner_id && plan.partner_id !== snap.partner_id) return false;
    // Check product
    if (plan.product_id !== 'ALL' && plan.product_id !== snap.product_id) return false;
    return true;
  });

  const txns: CommissionTransaction[] = [];

  for (const plan of matchedPlans) {
    // 2. Find matching rules for this plan
    const planRules = rules.filter((rule) => {
      if (rule.commission_plan_id !== plan.id) return false;
      if (rule.status !== 'active') return false;
      if (issueDateOnly < rule.valid_from || issueDateOnly > rule.valid_to) return false;
      return true;
    });

    for (const rule of planRules) {
      // Exclude Bank RM incentive for SME Group Health
      if (snap.product_id === 'prod_sme_2026' && rule.producer_level !== 'Partner Platform' && rule.rule_code === 'BANK_RM_GOLD_INCENTIVE') {
        continue;
      }
      
      // Let's determine if this rule matches our recipient
      let matches = false;
      let recipientId = '';
      let recipientName = '';
      let recipientType: 'PARTNER' | 'PRODUCER' | 'INTERNAL' = 'INTERNAL';
      let transactionType: 'REVENUE_SHARE' | 'PRODUCER_INCENTIVE' | 'NO_COMMISSION' = 'NO_COMMISSION';

      if (rule.producer_level === 'System Producer') {
        matches = true;
        recipientId = snap.selling_producer_id || 'DIRECT_ONLINE_SYSTEM';
        recipientName = 'Direct Online System';
        recipientType = 'PRODUCER';
        transactionType = 'NO_COMMISSION';
      } else if (rule.producer_level === 'Partner Platform') {
        if (snap.partner_id) {
          matches = true;
          recipientId = snap.partner_id;
          recipientName = snap.partner_id === 'part_momo' ? 'MoMo' : 'Bank ABC';
          recipientType = 'PARTNER';
          transactionType = 'REVENUE_SHARE';
        }
      } else {
        // Individual RM or staff level incentive
        // Matches if rule.producer_level matches snap.producer_level_at_issue
        if (snap.selling_producer_id && snap.producer_level_at_issue === rule.producer_level) {
          matches = true;
          recipientId = snap.selling_producer_id;
          recipientName = snap.selling_producer_id === 'prod_bank_rm_001' ? 'Bank RM 001' : 'Bank Corporate RM 002';
          recipientType = 'PRODUCER';
          transactionType = 'PRODUCER_INCENTIVE';
        }
      }

      if (matches) {
        const amount = Math.round(snap.total_premium * (rule.commission_rate_percentage / 100) * 100) / 100;
        
        txns.push({
          commission_txn_id: `ctxn_${policy.id}_${rule.id}`,
          tenant_id: 'tenant_abc',
          policy_id: policy.id,
          policy_no: policy.policy_number,
          commission_plan_id: plan.id,
          commission_rule_id: rule.id,
          recipient_type: recipientType,
          recipient_id: recipientId,
          recipient_name: recipientName,
          producer_id: snap.selling_producer_id || null,
          producer_level_assignment_id: snap.producer_level_assignment_id || null,
          transaction_type: transactionType,
          eligible_premium: snap.total_premium,
          rate: rule.commission_rate_percentage,
          commission_amount: amount,
          commission_status: 'CALCULATED',
          calculated_at: new Date().toISOString(),
          calculation_basis_detail: `Calculated ${rule.commission_rate_percentage}% commission under plan ${plan.id} for recipient ${recipientName} from eligible premium of $${snap.total_premium.toLocaleString()}`
        });
      }
    }
  }

  return txns;
}
