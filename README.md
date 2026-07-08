# Non-Life Health Insurance Distribution Platform Demo

This clickable web demo showcases how ABC Insurance distributes Health Insurance through multiple channels: Direct Online, Internal Sales, MoMo Mini App, and Bank ABC Bancassurance.

---

## Architectural Boundaries

### 1. Product Rule Engine (PRODUCT_RULE_ENGINE)
* **Responsibility**: Base product definitions, benefit configuration, eligibility parameters, base rating tables, and underwriting referral triggers.
* **Governance**: Mastered externally. Synchronized to the Distribution Platform as read-only metadata (e.g. `product_code`, `benefit_code`, `limit_amount`, `sub_limit_amount`, `waiting_period`, etc.).

### 2. Distribution Platform
* **Responsibility**: Sales permissioning, channel/partner product authorizations, sales pipeline/quoting journeys, payment collections, policy snapshots, commission splits, and performance KPI targets.
* **Control**: Administrates fine-grained toggles (`can_quote`, `can_submit`, `can_bind`, `can_collect_payment`, stackable discounts, and date validity checks).

---

## Key Screens Available

1. **Dashboard**: Comprehensive high-level summary of policy count, GWP, targets vs actuals, and log streams.
2. **Distribution Product Catalog**: Read-only display of synchronized products, engine status, and benefit details under master governance.
3. **Partner Authorizations**: Configure selling permissions, toggles, max discount thresholds, validity periods, and custom distribution partner setups.
4. **Producers & Staff**: Manage individual brokers, bank RMs, grades (Gold/Silver), and level assignments.
5. **Lead Management**: Initiate quotes for prospect lead nodes.
6. **Journey Selector**: Match prospects with authorized health plans.
7. **Quote Configurator**: Stack stackable/exclusive discounts, select coverages, calculate net premiums, and manage quote versions.
8. **KYC & Underwriting**: Perform KYC check and trigger automatic/manual underwriting referred evaluations.
9. **Payment Requests**: Trigger mock collections via MoMo Pay or bank accounts.
10. **Issued Policies**: Display policy status and generated group certificate notices.
11. **Commission Ledger**: Verify multi-recipient commission calculations based on historic level assignments.
12. **KPI Plan vs Actual**: Trace channel written premiums against monthly sales targets.

---

## Getting Started

First, install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to interact with the demo.
To run verification scripts for the business rules engine:

```bash
npx tsx src/utils/testRules.ts
```
# health-insurance-distribution-demo
# health-insurance-distribution-demo
# health-insurance-distribution-demo
