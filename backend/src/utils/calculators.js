import { AppError } from "./response.js";

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

function calcLoanInterest(principal, annualRatePct, years) {
  if (principal <= 0 || years <= 0 || annualRatePct <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  const n = years * 12;
  const emi = (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
  return Math.max(0, emi * n - principal);
}

function calcSipCorpus(monthly, annualReturnPct, years, annualStepUpPct = 0) {
  const r = annualReturnPct / 100 / 12;
  let balance = 0;
  let invested = 0;
  for (let y = 0; y < years; y++) {
    const contribution = monthly * (1 + annualStepUpPct / 100) ** y;
    for (let m = 0; m < 12; m++) {
      balance = (balance + contribution) * (1 + r);
      invested += contribution;
    }
  }
  return { balance, invested };
}

function calcMonthlyForFutureGap(gap, annualReturnPct, years) {
  if (gap <= 0 || years <= 0) return 0;
  const r = annualReturnPct / 100 / 12;
  const n = years * 12;
  if (r === 0) return gap / n;
  return (gap * r) / ((1 + r) ** n - 1);
}

export function runCalculator(slug, inputs = {}, assumptions = {}) {
  switch (slug) {
    case "true-cost-ownership": {
      const price = Number(inputs.purchasePrice ?? 0);
      const downPayment = Number(inputs.downPayment ?? 0);
      const years = Number(inputs.holdingYears ?? 5);
      const annualFuel = Number(inputs.annualFuel ?? 0);
      const annualUpkeep = Number(inputs.annualUpkeep ?? 0);
      if (price < 0 || downPayment < 0 || downPayment > price) {
        throw new AppError(422, "INVALID_INPUT", "Down payment must be between ₹0 and purchase price.");
      }
      const loanRatePct = Number(assumptions.loanRatePct ?? 9.0);
      const dep5yPct = Number(assumptions.depreciation5yPct ?? 48);
      const oppCostPct = Number(assumptions.opportunityCostPct ?? 10.0);
      const upkeepInfPct = Number(assumptions.upkeepInflationPct ?? 6.0);

      const computeScenario = (depPct) => {
        const resaleValue = price * Math.max(0, 1 - depPct / 100);
        const loanInterest = calcLoanInterest(price - downPayment, loanRatePct, years);
        let running = 0;
        for (let y = 0; y < years; y++) {
          running += (annualFuel + annualUpkeep) * (1 + upkeepInfPct / 100) ** y;
        }
        const foregoneReturn = downPayment * ((1 + oppCostPct / 100) ** years - 1);
        const netTrueCost = price - resaleValue + loanInterest + running + foregoneReturn;
        return {
          depreciationPct: round2(depPct),
          resaleValueInr: round2(resaleValue),
          loanInterestInr: round2(loanInterest),
          runningCostInr: round2(running),
          opportunityCostInr: round2(foregoneReturn),
          netTrueCostInr: round2(netTrueCost),
          monthlyEquivalentInr: round2(years > 0 ? netTrueCost / (years * 12) : 0)
        };
      };

      const base = computeScenario(dep5yPct);
      return {
        outputs: {
          ...base,
          hiddenCostMultiplier: price > 0 ? round2(base.netTrueCostInr / price) : 0
        },
        scenarioTable: [
          { scenario: "Pessimistic", ...computeScenario(Math.min(95, dep5yPct + 10)) },
          { scenario: "Base Case", ...base },
          { scenario: "Optimistic", ...computeScenario(Math.max(5, dep5yPct - 10)) }
        ]
      };
    }

    case "rent-vs-buy": {
      const propertyPrice = Number(inputs.propertyPrice ?? 0);
      const monthlyRent = Number(inputs.monthlyRent ?? 0);
      const years = Number(inputs.horizonYears ?? 10);
      const downPct = Number(inputs.downPaymentPct ?? 20);
      const loanRatePct = Number(inputs.loanRatePct ?? 8.75);
      if (years < 1 || years > 30) {
        throw new AppError(422, "INVALID_HORIZON", "Horizon must be between 1 and 30 years.");
      }
      const homeGrowth = Number(assumptions.homeAppreciationPct ?? 6.0);
      const rentEsc = Number(assumptions.rentEscalationPct ?? 5.0);
      const surplusReturn = Number(assumptions.surplusReturnPct ?? 10.0);
      const stampPct = Number(assumptions.stampAndRegPct ?? 7.0);

      const compute = (appPct) => {
        const down = propertyPrice * (downPct / 100);
        const stamp = propertyPrice * (stampPct / 100);
        const loan = propertyPrice - down;
        const r = loanRatePct / 100 / 12;
        const totalN = 20 * 12;
        const emi = loan > 0 && r > 0 ? (loan * r * (1 + r) ** totalN) / ((1 + r) ** totalN - 1) : 0;
        let remPrincipal = loan;
        let rentPortfolio = down + stamp;
        let breakEvenYear = null;

        for (let y = 1; y <= years; y++) {
          const yearRent = monthlyRent * (1 + rentEsc / 100) ** (y - 1);
          for (let m = 0; m < 12; m++) {
            const interest = remPrincipal * r;
            const principalPaid = Math.min(remPrincipal, Math.max(0, emi - interest));
            remPrincipal -= principalPaid;
            const monthlySurplus = emi - yearRent;
            rentPortfolio = (rentPortfolio + monthlySurplus) * (1 + surplusReturn / 100 / 12);
          }
          const homeEq = propertyPrice * (1 + appPct / 100) ** y - remPrincipal;
          if (breakEvenYear === null && homeEq >= rentPortfolio) breakEvenYear = y;
        }
        const buyNetEquity = propertyPrice * (1 + appPct / 100) ** years - remPrincipal;
        return {
          homeGrowthPct: round2(appPct),
          buyNetEquityInr: round2(buyNetEquity),
          rentInvestWealthInr: round2(rentPortfolio),
          differenceInr: round2(buyNetEquity - rentPortfolio),
          breakEvenYear
        };
      };

      const base = compute(homeGrowth);
      return {
        outputs: base,
        scenarioTable: [
          { scenario: "Pessimistic", ...compute(Math.max(0, homeGrowth - 2.5)) },
          { scenario: "Base Case", ...base },
          { scenario: "Optimistic", ...compute(homeGrowth + 2.5) }
        ]
      };
    }

    case "life-event-stress-test": {
      const liquid = Number(inputs.liquidReserves ?? 0);
      const semiLiquid = Number(inputs.semiLiquidReserves ?? 0);
      const essentials = Number(inputs.monthlyEssentials ?? 0);
      const emis = Number(inputs.monthlyEmis ?? 0);
      const shock = Number(inputs.emergencyOutlay ?? 0);
      const burn = essentials + emis;
      if (burn <= 0) {
        throw new AppError(422, "INVALID_BURN", "Monthly essentials + EMIs must be greater than ₹0.");
      }
      const haircutPct = Number(assumptions.semiLiquidHaircutPct ?? 10);
      const usable = liquid + semiLiquid * (1 - haircutPct / 100);
      const runFor = (outlay) => {
        const runway = Math.max(0, (usable - outlay) / burn);
        return {
          oneTimeShockInr: round2(outlay),
          runwayMonths: round2(runway),
          status: runway >= 6 ? "adequate" : runway >= 3 ? "caution" : "fragile"
        };
      };
      const base = runFor(shock);
      return {
        outputs: { usableReservesInr: round2(usable), monthlyBurnInr: round2(burn), ...base },
        scenarioTable: [
          { scenario: "Optimistic (Mild)", ...runFor(Math.max(0, shock * 0.4)) },
          { scenario: "Base Shock", ...base },
          { scenario: "Pessimistic (Severe)", ...runFor(shock * 1.8) }
        ]
      };
    }

    case "multi-asset-allocation-planner": {
      const capital = Number(inputs.totalCapital ?? 0);
      const w = inputs.weights || {};
      const keys = ["real_estate", "stocks", "mutual_funds", "gold", "automobiles", "luxury_goods", "cryptocurrency"];
      const totalWeight = keys.reduce((sum, k) => sum + Number(w[k] ?? 0), 0);
      if (Math.abs(totalWeight - 100) > 0.01) {
        throw new AppError(422, "WEIGHTS_NOT_100", `Asset weights must equal 100% (got ${round2(totalWeight)}%).`);
      }
      const defaults = {
        real_estate: 7.5, stocks: 12.0, mutual_funds: 11.0,
        gold: 8.0, automobiles: -10.0, luxury_goods: 2.0, cryptocurrency: 15.0
      };
      const rates = { ...defaults, ...(assumptions.baseReturnsPct || {}) };
      const blended = keys.reduce((sum, k) => sum + (Number(w[k] ?? 0) / 100) * Number(rates[k] ?? 0), 0);
      const liquidShare = ["stocks", "mutual_funds", "gold", "cryptocurrency"].reduce((s, k) => s + Number(w[k] ?? 0), 0);
      const topClass = keys.reduce((best, k) => (Number(w[k] ?? 0) > Number(w[best] ?? 0) ? k : best), keys[0]);
      const horizon = Number(inputs.years ?? 5);
      const proj = (rate) => round2(capital * (1 + rate / 100) ** horizon);
      return {
        outputs: {
          liquidSharePct: round2(liquidShare),
          blendedRatePct: round2(blended),
          modelledBaseValueInr: proj(blended),
          topConcentrationClass: topClass,
          topConcentrationPct: round2(w[topClass] ?? 0)
        },
        scenarioTable: [
          { scenario: "Pessimistic", blendedRatePct: round2(blended - 4.8), modelledValueInr: proj(blended - 4.8) },
          { scenario: "Base Case", blendedRatePct: round2(blended), modelledValueInr: proj(blended) },
          { scenario: "Optimistic", blendedRatePct: round2(blended + 4.1), modelledValueInr: proj(blended + 4.1) }
        ]
      };
    }

    case "sip-calculator": {
      const monthly = Number(inputs.monthlySip ?? 0);
      const years = Number(inputs.years ?? 10);
      const stepUp = Number(inputs.annualStepUpPct ?? 0);
      if (years < 1 || years > 40) {
        throw new AppError(422, "INVALID_DURATION", "Duration must be between 1 and 40 years.");
      }
      const baseReturn = Number(assumptions.baseReturnPct ?? 11.0);
      const inflation = Number(assumptions.inflationPct ?? 6.0);
      const runFor = (rate) => {
        const { balance, invested } = calcSipCorpus(monthly, rate, years, stepUp);
        const realValue = balance / (1 + inflation / 100) ** years;
        return { assumedRatePct: round2(rate), nominalCorpusInr: round2(balance), totalInvestedInr: round2(invested), realValueInr: round2(realValue) };
      };
      const base = runFor(baseReturn);
      return {
        outputs: base,
        scenarioTable: [
          { scenario: "Pessimistic", ...runFor(Math.max(1, baseReturn - 3)) },
          { scenario: "Base Case", ...base },
          { scenario: "Optimistic", ...runFor(baseReturn + 3) }
        ]
      };
    }

    case "goal-planner": {
      const todayCost = Number(inputs.todayCost ?? 0);
      const years = Number(inputs.yearsToGoal ?? 10);
      const existing = Number(inputs.existingEarmarked ?? 0);
      if (years < 1 || years > 35) {
        throw new AppError(422, "INVALID_TIMELINE", "Years to goal must be between 1 and 35.");
      }
      const inflation = Number(assumptions.goalInflationPct ?? 7.5);
      const baseReturn = Number(assumptions.assumedReturnPct ?? 10.0);
      const futureTarget = todayCost * (1 + inflation / 100) ** years;
      const runFor = (rate) => {
        const existingFv = existing * (1 + rate / 100) ** years;
        const gap = Math.max(0, futureTarget - existingFv);
        const monthlyNeeded = calcMonthlyForFutureGap(gap, rate, years);
        return {
          assumedReturnPct: round2(rate),
          futureTargetInr: round2(futureTarget),
          existingSavingsFvInr: round2(existingFv),
          gapInr: round2(gap),
          requiredMonthlySavingsInr: round2(monthlyNeeded)
        };
      };
      const base = runFor(baseReturn);
      return {
        outputs: base,
        scenarioTable: [
          { scenario: "Pessimistic", ...runFor(Math.max(1, baseReturn - 2.5)) },
          { scenario: "Base Case", ...base },
          { scenario: "Optimistic", ...runFor(baseReturn + 2.5) }
        ]
      };
    }

    case "crypto-risk-tax-lab": {
      const gains = Number(inputs.profitableGains ?? 0);
      const losses = Number(inputs.losses ?? 0);
      const sellVolume = Number(inputs.grossSellVolume ?? 0);
      if (gains < 0 || losses < 0 || sellVolume < 0) {
        throw new AppError(422, "NEGATIVE_INPUT", "Gains, losses, and sell volume must be non-negative.");
      }
      const taxRatePct = Number(assumptions.vdaTaxPlusCessPct ?? 31.2);
      const tdsPct = Number(assumptions.tdsPct ?? 1.0);
      const vdaTax = gains * (taxRatePct / 100);
      const tds = sellVolume * (tdsPct / 100);
      const netProfit = gains - losses;
      const effectivePct = netProfit > 0 ? (vdaTax / netProfit) * 100 : null;
      return {
        outputs: {
          vdaTaxPlusCessInr: round2(vdaTax),
          tdsWithheldInr: round2(tds),
          netProfitBeforeTaxInr: round2(netProfit),
          effectiveTaxOnNetProfitPct: effectivePct === null ? null : round2(effectivePct)
        },
        scenarioTable: [
          { scenario: "Optimistic Volatility", drawdownPct: -25, recoveryGainNeededPct: 33.3 },
          { scenario: "Base Cycle", drawdownPct: -50, recoveryGainNeededPct: 100.0 },
          { scenario: "Pessimistic Crash", drawdownPct: -75, recoveryGainNeededPct: 300.0 }
        ]
      };
    }

    case "tax-impact-simulator": {
      const gain = Number(inputs.realisedGain ?? 0);
      if (gain < 0) {
        throw new AppError(422, "NEGATIVE_INPUT", "Realised gain must be non-negative.");
      }
      const regime = String(inputs.regime ?? "equity_ltcg");
      const exemptionInr = Number(assumptions.equityLtcgExemptionInr ?? 125000);
      const cessPct = Number(assumptions.cessPct ?? 4.0);
      const compute = (rKey, label) => {
        let baseRate = 0.125;
        let ex = 0;
        if (rKey === "equity_ltcg") { baseRate = 0.125; ex = exemptionInr; }
        else if (rKey === "equity_stcg") { baseRate = 0.2; }
        else if (rKey === "gold_property_ltcg") { baseRate = 0.125; }
        else if (rKey === "debt_slab_30") { baseRate = 0.3; }
        const taxable = Math.max(0, gain - ex);
        const tax = taxable * baseRate * (1 + cessPct / 100);
        const net = gain - tax;
        return {
          regime: rKey,
          label,
          taxPlusCessInr: round2(tax),
          postTaxNetGainInr: round2(net),
          effectiveTaxDragPct: gain > 0 ? round2((tax / gain) * 100) : 0
        };
      };
      const table = [
        compute("equity_ltcg", "Equity LTCG (>12m)"),
        compute("gold_property_ltcg", "Gold / Property LTCG (>24m)"),
        compute("equity_stcg", "Equity STCG (<=12m)"),
        compute("debt_slab_30", "Debt / FD (30% Slab)")
      ];
      const selected = table.find((r) => r.regime === regime) || table[0];
      return { outputs: selected, scenarioTable: table };
    }

    default:
      throw new AppError(404, "TOOL_NOT_FOUND", `Unknown calculator slug: ${slug}`);
  }
}
