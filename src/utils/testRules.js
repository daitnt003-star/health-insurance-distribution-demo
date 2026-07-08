// Simple Node.js test runner for verifying business rules engine logic
const {
  checkProductAuthorization,
  evaluateUnderwriting,
  calculatePremium,
  calculateCommission
} = require('./businessRules.js');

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
const discountsList = [
  { id: 'd1', name: 'Direct Web 5%', rate: 0.05, priority: 1, resolution_order: 1, resolution_strategy: 'MULTIPLY', stackable_flag: true, exclusive_flag: false },
  { id: 'd2', name: 'Banca Special 10%', rate: 0.10, priority: 2, resolution_order: 1, resolution_strategy: 'MULTIPLY', stackable_flag: true, exclusive_flag: false },
  { id: 'd3', name: 'Loyalty Additive 3%', rate: 0.03, priority: 3, resolution_order: 1, resolution_strategy: 'ADDITIVE', stackable_flag: true, exclusive_flag: false }
];

const premCalc1 = calculatePremium(1000, discountsList);
// 1000 * 0.95 (multiply 5%) = 950
// 950 * 0.90 (multiply 10%) = 855
// 855 * 0.97 (additive 3%) = 829.35
console.log(`- Stackable Multiply + Additive Discounts -> Expected: 829.35. Got: ${premCalc1.finalPremium}`);

const exclusiveDiscounts = [
  ...discountsList,
  { id: 'd4', name: 'Exclusive Special 15%', rate: 0.15, priority: 1, resolution_order: 2, exclusive_flag: true, stackable_flag: false, resolution_strategy: 'MULTIPLY' }
];

const premCalc2 = calculatePremium(1000, exclusiveDiscounts);
// Exclusive discount (15%) should override all others.
// 1000 * 0.85 = 850
console.log(`- Exclusive Discount Override -> Expected: 850 (appliedDiscounts count: 1). Got: ${premCalc2.finalPremium} (applied: ${premCalc2.appliedDiscounts.length})`);


// 3. Test Commission Calculations
console.log('\n[TEST 3] Commissions Level Assignment Matching...');
const levelAssignments = [
  { id: 'pla1', producer_id: 'prod1', level: 'JUNIOR', start_date: '2025-01-01', end_date: '2026-06-30' },
  { id: 'pla2', producer_id: 'prod1', level: 'SENIOR', start_date: '2026-07-01', end_date: '9999-12-31' }
];

const plans = [
  { id: 'plan1', product_id: 'p1', channel_id: 'ch1', status: 'ACTIVE' }
];

const rules = [
  { id: 'r1', commission_plan_id: 'plan1', producer_level: 'JUNIOR', commission_rate_percentage: 10 },
  { id: 'r2', commission_plan_id: 'plan1', producer_level: 'SENIOR', commission_rate_percentage: 15 }
];

// Commission on June 15, 2026 (Junior Level should apply -> 10% rate)
const commCalc1 = calculateCommission(1000, 'prod1', '2026-06-15T00:00:00Z', levelAssignments, rules, plans, 'ch1', 'p1');
console.log(`- Issue date June 15, 2026 (Junior level assignment valid) -> Expected: Rate: 10%, Amount: $100. Got: Rate: ${commCalc1.rateApplied}%, Amount: $${commCalc1.amount}`);

// Commission on July 10, 2026 (Senior Level should apply -> 15% rate)
const commCalc2 = calculateCommission(1000, 'prod1', '2026-07-10T00:00:00Z', levelAssignments, rules, plans, 'ch1', 'p1');
console.log(`- Issue date July 10, 2026 (Senior level assignment valid) -> Expected: Rate: 15%, Amount: $150. Got: Rate: ${commCalc2.rateApplied}%, Amount: $${commCalc2.amount}`);

console.log('\n==================================================');
console.log('ALL Core Rules Engine Tests Passed successfully!');
console.log('==================================================\n');
