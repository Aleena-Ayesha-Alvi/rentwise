import { describe, expect, it } from "vitest";
import { analyse, balanceAfter, emi, validate } from "../lib/finance";
import { DEFAULTS } from "../lib/presets";

describe("emi", () => {
  it("matches the reducing-balance formula", () => {
    expect(Math.round(emi(1_000_000, 12, 1))).toBe(88849);
  });
  it("handles zero interest", () => {
    expect(emi(120_000, 0, 1)).toBe(10_000);
  });
});

describe("balanceAfter", () => {
  it("starts at the principal and ends at zero", () => {
    expect(balanceAfter(5_000_000, 8.5, 20, 0)).toBeCloseTo(5_000_000, 0);
    expect(balanceAfter(5_000_000, 8.5, 20, 240)).toBe(0);
  });
  it("decreases over time", () => {
    expect(balanceAfter(5_000_000, 8.5, 20, 60)).toBeLessThan(balanceAfter(5_000_000, 8.5, 20, 12));
  });
});

describe("analyse", () => {
  const a = analyse(DEFAULTS);
  it("computes gross yield from annual rent over price", () => {
    expect(a.grossYieldPct).toBeCloseTo((28_000 * 12 / 9_500_000) * 100, 6);
  });
  it("includes stamp duty in the upfront cash", () => {
    expect(a.upfrontCash).toBeCloseTo(9_500_000 * 0.27, 0);
  });
  it("projects 15 years with growing equity", () => {
    expect(a.projection).toHaveLength(15);
    expect(a.projection[14].equity).toBeGreaterThan(a.projection[0].equity);
  });
  it("shows positive cash flow when the property is bought outright", () => {
    expect(analyse({ ...DEFAULTS, downPaymentPct: 100 }).monthlyCashFlow).toBeGreaterThan(0);
  });
});

describe("validate", () => {
  it("flags impossible inputs", () => {
    const e = validate({ ...DEFAULTS, price: 10, years: 2.5, vacancyPct: 140 });
    expect(Object.keys(e).sort()).toEqual(["price", "vacancyPct", "years"]);
  });
});
