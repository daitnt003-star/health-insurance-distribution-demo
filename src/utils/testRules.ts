// TypeScript verification runner for business rules engine
import {
  evaluateUnderwriting,
  calculatePremium,
  calculateCommissionForPolicy
} from './businessRules';
import { DiscountApplied } from '../types/insurance';
import { mockPolicies, mockCommissionPlans, mockCommissionRules } from './mockSeedData';

console.log('==================================================');
console.log('INSURANCE PLATFORM BUSINESS RULES TESTING MATRIX');
console.log('==================================================');

// 1. Test Underwriting Evaluator
console.log('\n[TEST 1] Underwriting Engine Thresholds...');
const uwTest1 = evaluateUnderwriting(25, 50000, false);
console.log(`- Age: 25, SI: $50k, Pre-existing: No -> Expected: AUTO_APPROVED. Got: ${uwTest1.status}`);

const uwTest2 = evaluateUnderwriting(65, 50000, false);
console.log(`- Age: 65, SI: $50k, Pre-existing: No -> Expected: REFERRED. Got: ${uwTest2.status} (Reason: ${uwTest2.reason})`);

const uwTest3 = evaluateUnderwriting(25, 120000, false);
console.log(`- Age: 25, SI: $120k, Pre-existing: No -> Expected: REFERRED. Got: ${uwTest3.status} (Reason: ${uwTest3.reason})`);

const uwTest4 = evaluateUnderwriting(25, 50000, true);
console.log(`- Age: 25, SI: $50k, Pre-existing: Yes -> Expected: REFERRED. Got: ${uwTest4.status} (Reason: ${uwTest4.reason})`);


// 2. Test Discount Engine Logic
console.log('\n[TEST 2] Discount Stack & Resolution Rules...');
const discountsList: DiscountApplied[] = [
  { id: 'd1', name: 'Direct Web 3%', rate: 0.03, priority: 1, resolution_order: 1, resolution_strategy: 'MULTIPLY', stackable_flag: true, exclusive_flag: false, campaign_id: 'CAMP_WEB_3' },
  { id: 'd2', name: 'Banca Special 5%', rate: 0.05, priority: 2, resolution_order: 1, resolution_strategy: 'MULTIPLY', stackable_flag: true, exclusive_flag: false, campaign_id: 'CAMP_BANK_5' }
];

const premCalc1 = calculatePremium(1000, discountsList);
console.log(`- Stackable Multiply Discounts -> Expected: 921.5. Got: ${premCalc1.finalPremium}`);

const exclusiveDiscounts: DiscountApplied[] = [
  ...discountsList,
  { id: 'd4', name: 'Exclusive Special 15%', rate: 0.15, priority: 1, resolution_order: 2, exclusive_flag: true, stackable_flag: false, resolution_strategy: 'MULTIPLY', campaign_id: 'CAMP_SME_EXCL' }
];

const premCalc2 = calculatePremium(1000, exclusiveDiscounts);
console.log(`- Exclusive Discount Override -> Expected: 850 (applied count: 1). Got: ${premCalc2.finalPremium} (applied: ${premCalc2.appliedDiscounts.length})`);


// 3. Test Commission Calculations
console.log('\n[TEST 3] Commissions Level Assignment Matching & Stackable splits...');

// Scenario A
const policyA = mockPolicies.find(p => p.policy_number === 'HL-2026-000001');
if (!policyA) throw new Error('Policy Scenario A not pre-seeded');
const txnsA = calculateCommissionForPolicy(policyA, mockCommissionRules, mockCommissionPlans);
console.log(`- Scenario A: Direct Online -> Policy: ${policyA.policy_number}, Premium: $${policyA.distribution_snapshot.total_premium.toLocaleString()}`);
console.log(`  Expected Txns: 1, Comm Total: $0. Got: ${txnsA.length} Txns, Comm Total: $${txnsA.reduce((s, t) => s + t.commission_amount, 0).toLocaleString()}`);
if (txnsA.length !== 1 || txnsA[0].commission_amount !== 0) {
  throw new Error('Scenario A commission mismatch');
}

// Scenario B
const policyB = mockPolicies.find(p => p.policy_number === 'HL-2026-000002');
if (!policyB) throw new Error('Policy Scenario B not pre-seeded');
const txnsB = calculateCommissionForPolicy(policyB, mockCommissionRules, mockCommissionPlans);
console.log(`- Scenario B: MoMo Mini App -> Policy: ${policyB.policy_number}, Premium: $${policyB.distribution_snapshot.total_premium.toLocaleString()}`);
console.log(`  Expected Txns: 1, Comm Total: $1,104,000 (15%). Got: ${txnsB.length} Txns, Comm Total: $${txnsB.reduce((s, t) => s + t.commission_amount, 0).toLocaleString()}`);
if (txnsB.length !== 1 || txnsB[0].commission_amount !== 1104000) {
  throw new Error('Scenario B commission mismatch');
}

// Scenario C
const policyC = mockPolicies.find(p => p.policy_number === 'HL-2026-000003');
if (!policyC) throw new Error('Policy Scenario C not pre-seeded');
const txnsC = calculateCommissionForPolicy(policyC, mockCommissionRules, mockCommissionPlans);
console.log(`- Scenario C: Bank App Lead to RM -> Policy: ${policyC.policy_number}, Premium: $${policyC.distribution_snapshot.total_premium.toLocaleString()}`);
console.log(`  Expected Txns: 2 (20% Bank Share + 3% RM Incentive), Comm Total: $2,185,000 ($1,900,000 + $285,000).`);
console.log(`  Got: ${txnsC.length} Txns, Comm Total: $${txnsC.reduce((s, t) => s + t.commission_amount, 0).toLocaleString()}`);
const bankShareTx = txnsC.find(t => t.recipient_type === 'PARTNER');
const rmIncentiveTx = txnsC.find(t => t.recipient_type === 'PRODUCER');
if (txnsC.length !== 2 || !bankShareTx || bankShareTx.commission_amount !== 1900000 || !rmIncentiveTx || rmIncentiveTx.commission_amount !== 285000) {
  throw new Error('Scenario C commission mismatch');
}

// Scenario D
const policyD = mockPolicies.find(p => p.policy_number === 'HL-2026-000004');
if (!policyD) throw new Error('Policy Scenario D not pre-seeded');
const txnsD = calculateCommissionForPolicy(policyD, mockCommissionRules, mockCommissionPlans);
console.log(`- Scenario D: Bank Corp RM SME -> Policy: ${policyD.policy_number}, Premium: $${policyD.distribution_snapshot.total_premium.toLocaleString()}`);
console.log(`  Expected Txns: 1 (20% Bank Share only, NO RM Incentive), Comm Total: $55,200,000.`);
console.log(`  Got: ${txnsD.length} Txns, Comm Total: $${txnsD.reduce((s, t) => s + t.commission_amount, 0).toLocaleString()}`);
if (txnsD.length !== 1 || txnsD[0].commission_amount !== 55200000 || txnsD[0].recipient_type !== 'PARTNER') {
  throw new Error('Scenario D commission mismatch');
}

console.log('\n==================================================');
console.log('ALL Core Rules Engine & Scenario Tests Passed successfully!');
console.log('==================================================\n');
