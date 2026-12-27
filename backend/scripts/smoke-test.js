import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { runCalculator } from "../src/utils/calculators.js";
import { evaluateDeal } from "../src/services/dealEngine.service.js";

// 1. All 8 financial calculators
const calcTests = [
  ["true-cost-ownership", { purchasePrice: 1850000, downPayment: 350000, holdingYears: 5, annualFuel: 80000, annualUpkeep: 45000 }],
  ["rent-vs-buy", { propertyPrice: 10000000, monthlyRent: 35000, horizonYears: 10, downPaymentPct: 20, loanRatePct: 8.75 }],
  ["life-event-stress-test", { liquidReserves: 600000, semiLiquidReserves: 300000, monthlyEssentials: 55000, monthlyEmis: 35000, emergencyOutlay: 250000 }],
  ["multi-asset-allocation-planner", { totalCapital: 2500000, years: 5, weights: { real_estate: 30, stocks: 25, mutual_funds: 20, gold: 12, automobiles: 6, luxury_goods: 4, cryptocurrency: 3 } }],
  ["sip-calculator", { monthlySip: 20000, years: 15, annualStepUpPct: 10 }],
  ["goal-planner", { todayCost: 3500000, yearsToGoal: 10, existingEarmarked: 500000 }],
  ["crypto-risk-tax-lab", { profitableGains: 200000, losses: 80000, grossSellVolume: 400000 }],
  ["tax-impact-simulator", { realisedGain: 350000, regime: "equity_ltcg" }]
];

for (const [slug, inputs] of calcTests) {
  const res = runCalculator(slug, inputs, {});
  assert.ok(res.outputs && res.scenarioTable.length >= 3, `${slug} failed`);
  console.log(`[calc OK] ${slug}`);
}

assert.equal(
  runCalculator("crypto-risk-tax-lab", { profitableGains: 200000, losses: 80000, grossSellVolume: 400000 }, {}).outputs.vdaTaxPlusCessInr,
  62400
);
assert.equal(
  runCalculator("crypto-risk-tax-lab", { profitableGains: 200000, losses: 80000, grossSellVolume: 400000 }, {}).outputs.tdsWithheldInr,
  4000
);
assert.equal(
  runCalculator("tax-impact-simulator", { realisedGain: 350000, regime: "equity_ltcg" }, {}).outputs.taxPlusCessInr,
  29250
);
assert.throws(() => runCalculator("multi-asset-allocation-planner", { totalCapital: 100000, weights: { real_estate: 50 } }, {}));
assert.throws(() => runCalculator("true-cost-ownership", { purchasePrice: 100000, downPayment: 200000 }, {}));

// 2. Deal Check Engine
const reDeal = evaluateDeal(
  { assetClass: "real_estate", askingPriceInr: 9800000, assetAttributes: { superBuiltUpSqft: 1480 } },
  { defaultStampDutyPct: "6.6" }
);
const autoDeal = evaluateDeal({ assetClass: "automobiles", askingPriceInr: 1420000, assetAttributes: { odometerKm: 42000 } });
assert.equal(reDeal.readinessVerdict, "wait");
assert.ok(autoDeal.redFlags.length >= 1);
console.log("[deal OK] real_estate + automobiles");

// 3. Express HTTP Endpoints (no MongoDB required for health / auth-guard / 404 checks)
const app = createApp();
const server = app.listen(0);
const port = server.address().port;
const base = `http://127.0.0.1:${port}`;
try {
  const rRoot = await fetch(`${base}/`);
  assert.equal(rRoot.status, 200);

  const rHealth = await fetch(`${base}/api/v1/health`);
  const jHealth = await rHealth.json();
  assert.equal(rHealth.status, 200);
  assert.equal(jHealth.success, true);
  assert.equal(jHealth.data.status, "ok");

  const rDash = await fetch(`${base}/api/v1/dashboard`);
  assert.equal(rDash.status, 401);
  const jDash = await rDash.json();
  assert.equal(jDash.error.code, "UNAUTHORIZED");

  const rStaff = await fetch(`${base}/api/v1/staff/users`);
  assert.equal(rStaff.status, 401);

  const rVault = await fetch(`${base}/api/v1/vault/documents`);
  assert.equal(rVault.status, 401);

  const r404 = await fetch(`${base}/api/v1/does-not-exist`);
  assert.equal(r404.status, 404);
  const j404 = await r404.json();
  assert.equal(j404.error.code, "ROUTE_NOT_FOUND");

  console.log("[http OK] /, /api/v1/health (200), /api/v1/dashboard (401), /api/v1/staff/users (401), /api/v1/vault/documents (401), 404 envelope");
} finally {
  server.close();
}

console.log("ALL SMOKE TESTS PASSED!");
