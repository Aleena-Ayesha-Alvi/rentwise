export interface Inputs {
  price: number; // ₹
  downPaymentPct: number; // % of price
  stampDutyPct: number; // stamp duty + registration, % of price
  ratePct: number; // home-loan interest, % p.a.
  years: number; // loan tenure
  monthlyRent: number; // ₹
  maintenanceMonthly: number; // ₹ society maintenance etc.
  vacancyPct: number; // % of the year the flat is empty
  rentGrowthPct: number; // % per year
  appreciationPct: number; // % per year
}

export interface YearRow {
  year: number;
  propertyValue: number;
  loanBalance: number;
  equity: number;
  cumulativeCashFlow: number;
}

export interface Analysis {
  loan: number;
  upfrontCash: number;
  emi: number;
  grossYieldPct: number;
  netYieldPct: number;
  monthlyCashFlow: number;
  cashOnCashPct: number;
  projection: YearRow[];
  /** First year in which equity + cumulative cash flow exceeds the cash put in, or null within the horizon. */
  breakEvenYear: number | null;
}

export function emi(principal: number, annualRatePct: number, years: number): number {
  const n = years * 12;
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRatePct / 1200;
  return r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
}

/** Outstanding loan after `months` payments on a reducing-balance loan. */
export function balanceAfter(principal: number, annualRatePct: number, years: number, months: number): number {
  const r = annualRatePct / 1200;
  const n = years * 12;
  if (months >= n) return 0;
  if (r === 0) return principal * (1 - months / n);
  const p = emi(principal, annualRatePct, years);
  return principal * (1 + r) ** months - p * (((1 + r) ** months - 1) / r);
}

export function analyse(i: Inputs, horizon = 15): Analysis {
  const loan = i.price * (1 - i.downPaymentPct / 100);
  const upfrontCash = i.price * (i.downPaymentPct / 100) + i.price * (i.stampDutyPct / 100);
  const monthlyEmi = emi(loan, i.ratePct, i.years);
  const occupancy = 1 - i.vacancyPct / 100;
  const annualRent = i.monthlyRent * 12;
  const netAnnualIncome = annualRent * occupancy - i.maintenanceMonthly * 12;
  const firstYearCashFlow = netAnnualIncome - monthlyEmi * 12;

  const projection: YearRow[] = [];
  let cumulative = 0;
  let breakEvenYear: number | null = null;
  for (let y = 1; y <= horizon; y++) {
    const rent = annualRent * (1 + i.rentGrowthPct / 100) ** (y - 1);
    const payments = y <= i.years ? monthlyEmi * 12 : 0;
    cumulative += rent * occupancy - i.maintenanceMonthly * 12 - payments;
    const value = i.price * (1 + i.appreciationPct / 100) ** y;
    const balance = Math.max(0, balanceAfter(loan, i.ratePct, i.years, y * 12));
    const row = { year: y, propertyValue: value, loanBalance: balance, equity: value - balance, cumulativeCashFlow: cumulative };
    projection.push(row);
    if (breakEvenYear === null && row.equity + cumulative >= upfrontCash) breakEvenYear = y;
  }

  return {
    loan,
    upfrontCash,
    emi: monthlyEmi,
    grossYieldPct: (annualRent / i.price) * 100,
    netYieldPct: (netAnnualIncome / i.price) * 100,
    monthlyCashFlow: firstYearCashFlow / 12,
    cashOnCashPct: upfrontCash > 0 ? (firstYearCashFlow / upfrontCash) * 100 : 0,
    projection,
    breakEvenYear,
  };
}

export function validate(i: Inputs): Partial<Record<keyof Inputs, string>> {
  const e: Partial<Record<keyof Inputs, string>> = {};
  if (!(i.price >= 100000)) e.price = "Enter a price of at least ₹1 lakh.";
  if (i.downPaymentPct < 0 || i.downPaymentPct > 100) e.downPaymentPct = "Use 0–100%.";
  if (i.ratePct < 0 || i.ratePct > 25) e.ratePct = "Use 0–25%.";
  if (!Number.isInteger(i.years) || i.years < 1 || i.years > 30) e.years = "Use 1–30 whole years.";
  if (i.monthlyRent < 0) e.monthlyRent = "Rent cannot be negative.";
  if (i.vacancyPct < 0 || i.vacancyPct > 100) e.vacancyPct = "Use 0–100%.";
  return e;
}

export const inr = (n: number) => {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  if (a >= 1e7) return `${sign}₹${(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${sign}₹${(a / 1e5).toFixed(1)} L`;
  return `${sign}₹${Math.round(a).toLocaleString("en-IN")}`;
};
export const pct = (n: number, d = 1) => `${n.toFixed(d)}%`;
