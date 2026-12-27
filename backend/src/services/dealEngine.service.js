const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export function evaluateDeal(input, cityDoc = null) {
  const asking = Number(input.askingPriceInr);
  const attr = input.assetAttributes || {};
  const assetClass = input.assetClass;

  let fairMin = asking * 0.9;
  let fairMax = asking * 0.96;
  let confidenceScore = 72;
  let costBreakdown = [];
  let redFlags = [];
  let checklistItems = [];
  let sellerQuestions = [];
  let allInCost = asking;

  if (assetClass === "real_estate") {
    const stampPct = Number(cityDoc?.defaultStampDutyPct?.toString() ?? 6.6);
    const stampDuty = asking * (stampPct / 100);
    const legalAndSociety = 115000;
    const annualMaint = Number(attr.annualMaintenanceInr ?? 52200);
    allInCost = asking + stampDuty + legalAndSociety + annualMaint;
    fairMin = asking * 0.9;
    fairMax = asking * 0.95;
    confidenceScore = cityDoc ? 78 : 48;
    costBreakdown = [
      { label: "Asking Base Price", amountInr: round2(asking), category: "base" },
      { label: `Stamp Duty & Registration (~${stampPct}%)`, amountInr: round2(stampDuty), category: "statutory" },
      { label: "Legal, Brokerage & Society Transfer", amountInr: round2(legalAndSociety), category: "fees" },
      { label: "Year-1 Maintenance & Property Tax", amountInr: round2(annualMaint), category: "upkeep" }
    ];
    if (attr.superBuiltUpSqft && !attr.carpetSqft) {
      redFlags.push({
        severity: "high",
        title: "Super Built-Up vs. RERA Carpet Area",
        detail: "Verify exact RERA carpet area and undivided land share (UDS) before comparing price/sq.ft."
      });
    }
    checklistItems = [
      { key: "sale_agreement", label: "Sale Agreement Draft", isChecked: false, vaultDocId: null },
      { key: "ec_15y", label: "15-Year Encumbrance Certificate (EC)", isChecked: false, vaultDocId: null },
      { key: "oc_khata", label: "Occupancy Certificate (OC) & Khata", isChecked: false, vaultDocId: null },
      { key: "society_noc", label: "Society No-Dues Certificate", isChecked: false, vaultDocId: null }
    ];
    sellerQuestions = [
      "What is the exact RERA carpet area versus super built-up area?",
      "Is there an active home loan on the property requiring bank NOC?",
      "Are all municipal property taxes and sinking-fund dues cleared to date?"
    ];
  } else if (assetClass === "automobiles") {
    const dep3y = asking * 0.32;
    const fuel3y = 220800;
    const upkeepIns = 154800;
    const rtoTransfer = 16000;
    allInCost = dep3y + fuel3y + upkeepIns + rtoTransfer;
    fairMin = asking * 0.91;
    fairMax = asking * 0.965;
    confidenceScore = 80;
    costBreakdown = [
      { label: "Expected 3-Yr Depreciation (~32%)", amountInr: round2(dep3y), category: "depreciation" },
      { label: "Estimated 3-Yr Fuel / Energy", amountInr: round2(fuel3y), category: "fuel" },
      { label: "Comprehensive Insurance, Service & Tyres", amountInr: round2(upkeepIns), category: "upkeep" },
      { label: "RTO Transfer & Hypothecation Removal", amountInr: round2(rtoTransfer), category: "statutory" }
    ];
    const km = Number(attr.odometerKm ?? 0);
    if (km >= 35000) {
      redFlags.push({
        severity: "medium",
        title: "Major Service Interval Check",
        detail: `At ${km.toLocaleString("en-IN")} km, confirm major fluids, brakes, and authorised OEM service log.`
      });
    }
    checklistItems = [
      { key: "rc_smart_card", label: "Original RC Smart Card", isChecked: false, vaultDocId: null },
      { key: "service_history", label: "Authorised OEM Service History Printout", isChecked: false, vaultDocId: null },
      { key: "insurance_ncb", label: "Insurance NCB & Claim History", isChecked: false, vaultDocId: null },
      { key: "form_29_30", label: "Signed Form 29 & Form 30 + Bank NOC", isChecked: false, vaultDocId: null }
    ];
    sellerQuestions = [
      "Can we inspect the OEM service log at an authorised workshop?",
      "Have any body panels been repainted or insurance claims filed?",
      "Are both smart keys and the spare tyre toolkit intact?"
    ];
  } else {
    allInCost = asking * 1.03;
    costBreakdown = [
      { label: "Asking Price", amountInr: round2(asking), category: "base" },
      { label: "Estimated GST / Spread / Verification", amountInr: round2(asking * 0.03), category: "fees" }
    ];
    checklistItems = [
      { key: "tax_invoice", label: "GST Tax Invoice & Purity/Serial Record", isChecked: false, vaultDocId: null },
      { key: "independent_verify", label: "Independent Authentication / BIS HUID Check", isChecked: false, vaultDocId: null }
    ];
    sellerQuestions = ["Can you provide the original GST invoice and verifiable serial/HUID code?"];
  }

  const premiumPct = fairMax > 0 ? round2(((asking - fairMax) / fairMax) * 100) : 0;
  let readinessVerdict = "go";
  if (premiumPct > 10) readinessVerdict = "walk_away";
  else if (premiumPct > 4 || assetClass === "real_estate") readinessVerdict = "wait";

  if (premiumPct > 4) {
    redFlags.unshift({
      severity: premiumPct > 10 ? "high" : "medium",
      title: "Price Premium Above Fair Band",
      detail: `Asking price is ~${premiumPct}% above the estimated upper fair-price benchmark.`
    });
  }

  return {
    status: confidenceScore < 50 ? "low_confidence" : "completed",
    readinessVerdict,
    confidenceScore,
    fairPriceMinInr: round2(fairMin),
    fairPriceMaxInr: round2(fairMax),
    premiumOverFairPct: premiumPct,
    allInCostInr: round2(allInCost),
    costBreakdown,
    redFlags,
    checklistItems,
    sellerQuestions
  };
}
