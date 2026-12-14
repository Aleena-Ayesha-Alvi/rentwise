import type { Inputs } from "./finance";

/** Illustrative starting points for a 2–3 BHK flat. Rough demo figures, not market data. */
export const PRESETS: { name: string; price: number; rent: number; maintenance: number }[] = [
  { name: "Gomti Nagar", price: 9_500_000, rent: 28_000, maintenance: 3_000 },
  { name: "Gomti Nagar Extension", price: 7_200_000, rent: 22_000, maintenance: 2_800 },
  { name: "Hazratganj", price: 14_000_000, rent: 38_000, maintenance: 4_000 },
  { name: "Indira Nagar", price: 8_000_000, rent: 24_000, maintenance: 2_000 },
  { name: "Sushant Golf City", price: 7_800_000, rent: 20_000, maintenance: 3_500 },
  { name: "Jankipuram", price: 5_200_000, rent: 15_000, maintenance: 1_500 },
];

export const DEFAULTS: Inputs = {
  price: 9_500_000,
  downPaymentPct: 20,
  stampDutyPct: 7,
  ratePct: 8.5,
  years: 20,
  monthlyRent: 28_000,
  maintenanceMonthly: 3_000,
  vacancyPct: 8,
  rentGrowthPct: 5,
  appreciationPct: 6,
};
