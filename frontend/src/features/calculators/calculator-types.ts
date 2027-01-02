export type CalculatorSlug =
  | "sip"
  | "goal-planner"
  | "rent-vs-buy"
  | "true-cost"
  | "life-event-stress-test"
  | "allocation"
  | "crypto-risk-tax"
  | "tax-impact";

export type CalculatorCategory =
  "ownership_housing" | "wealth_goals" | "tax_risk" | "stress_allocation";

export type CalculatorField = {
  key: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  unit: string;
  defaultValue: number;
  helper?: string;
};

export type CalculatorDefinition = {
  slug: CalculatorSlug;
  name: string;
  category: CalculatorCategory;
  description: string;
  formulaText: string;
  fields: CalculatorField[];
  assumptions: string[];
  taxBaselineLabel?: string;
};

export type CalculatorResult = {
  toolSlug: CalculatorSlug;
  summary: Array<{
    label: string;
    value: number;
    format: "currency" | "percent" | "number" | "months" | "years" | "year";
  }>;
  breakdown: Array<{
    label: string;
    value: number;
    format: "currency" | "percent" | "number" | "months" | "years" | "year";
  }>;
  chart: { label: string; values: Array<{ label: string; value: number }> };
  scenarios: Array<{
    name: "pessimistic" | "base" | "optimistic";
    note: string;
    value: number;
    format: "currency" | "percent" | "number" | "months" | "years" | "year";
  }>;
  assumptions: string[];
  formulaText: string;
  educationalTaxNotice?: string;
};

export type SavedCalculatorRun = {
  id: string;
  userId: string;
  toolSlug: CalculatorSlug;
  label?: string;
  inputs: Record<string, number>;
  assumptions: Record<string, number | string>;
  outputs: CalculatorResult;
  scenarioTable: CalculatorResult["scenarios"];
  createdAt: string;
};
