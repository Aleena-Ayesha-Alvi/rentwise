import { useEffect, useMemo, useState } from "react";
import Field from "./components/Field";
import ProjectionChart from "./components/ProjectionChart";
import { analyse, inr, pct, validate, type Inputs } from "./lib/finance";
import { DEFAULTS, PRESETS } from "./lib/presets";
import { loadSaved, storeSaved, type Saved } from "./lib/storage";

type Theme = "light" | "dark";

export default function App() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULTS);
  const [preset, setPreset] = useState("Gomti Nagar");
  const [saved, setSaved] = useState<Saved[]>(() => loadSaved());
  const [theme, setTheme] = useState<Theme>(() =>
    typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light",
  );

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => storeSaved(saved), [saved]);

  const errors = validate(inputs);
  const valid = Object.keys(errors).length === 0 && Object.values(inputs).every(Number.isFinite);
  const a = useMemo(() => (valid ? analyse(inputs) : null), [inputs, valid]);

  const set = (k: keyof Inputs) => (v: number) => setInputs((s) => ({ ...s, [k]: v }));

  function applyPreset(name: string) {
    const p = PRESETS.find((x) => x.name === name);
    setPreset(name);
    if (p) setInputs((s) => ({ ...s, price: p.price, monthlyRent: p.rent, maintenanceMonthly: p.maintenance }));
  }

  function save() {
    if (!a || saved.length >= 3) return;
    const name = `${preset || "Custom"}, ${inr(inputs.price)}`;
    setSaved((s) => [...s, { id: crypto.randomUUID(), name, inputs }]);
  }

  const positive = (a?.monthlyCashFlow ?? 0) >= 0;

  return (
    <>
      <header className="top">
        <div className="wrap top-inner">
          <a href="./" className="brand" aria-label="RentWise home">
            <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="var(--accent)" /><path d="M8 21l6-6 4 4 6-7" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            RentWise
          </a>
          <button className="theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </header>

      <main className="wrap layout">
        <section className="inputs" aria-labelledby="inputs-h">
          <h1 id="inputs-h">Will this flat pay for itself?</h1>
          <p className="lead">Enter a Lucknow property and see its rental yield, monthly cash flow and 15-year equity in one view.</p>

          <label htmlFor="preset" className="small-label">Start from a locality</label>
          <select id="preset" value={preset} onChange={(e) => applyPreset(e.target.value)}>
            {PRESETS.map((p) => <option key={p.name}>{p.name}</option>)}
            <option value="">Custom</option>
          </select>

          <fieldset>
            <legend>Purchase</legend>
            <Field id="price" label="Property price" prefix="₹" step={50000} value={inputs.price} onChange={(v) => { set("price")(v); setPreset(""); }} error={errors.price} hint={Number.isFinite(inputs.price) ? inr(inputs.price) : undefined} />
            <div className="two">
              <Field id="down" label="Down payment" suffix="%" value={inputs.downPaymentPct} onChange={set("downPaymentPct")} error={errors.downPaymentPct} />
              <Field id="stamp" label="Stamp duty & registration" suffix="%" step={0.5} value={inputs.stampDutyPct} onChange={set("stampDutyPct")} />
            </div>
            <div className="two">
              <Field id="rate" label="Loan interest" suffix="% p.a." step={0.05} value={inputs.ratePct} onChange={set("ratePct")} error={errors.ratePct} />
              <Field id="years" label="Tenure" suffix="years" value={inputs.years} onChange={set("years")} error={errors.years} />
            </div>
          </fieldset>

          <fieldset>
            <legend>Renting it out</legend>
            <div className="two">
              <Field id="rent" label="Monthly rent" prefix="₹" step={500} value={inputs.monthlyRent} onChange={(v) => { set("monthlyRent")(v); setPreset(""); }} error={errors.monthlyRent} />
              <Field id="maint" label="Maintenance / month" prefix="₹" step={250} value={inputs.maintenanceMonthly} onChange={set("maintenanceMonthly")} />
            </div>
            <div className="three">
              <Field id="vac" label="Vacancy" suffix="%" value={inputs.vacancyPct} onChange={set("vacancyPct")} error={errors.vacancyPct} />
              <Field id="rg" label="Rent growth" suffix="%/yr" step={0.5} value={inputs.rentGrowthPct} onChange={set("rentGrowthPct")} />
              <Field id="ap" label="Price growth" suffix="%/yr" step={0.5} value={inputs.appreciationPct} onChange={set("appreciationPct")} />
            </div>
          </fieldset>
        </section>

        <section className="results" aria-live="polite" aria-labelledby="results-h">
          <h2 id="results-h" className="sr-only">Results</h2>
          {!a ? (
            <div className="panel empty">Fix the highlighted fields to see the analysis.</div>
          ) : (
            <>
              <div className={`verdict ${positive ? "pos" : "neg"}`}>
                <div className="verdict-num">{positive ? "+" : ""}{inr(a.monthlyCashFlow)}<small> a month</small></div>
                <p>
                  {positive
                    ? `After the EMI of ${inr(a.emi)} and maintenance, the rent leaves you with a surplus from year one.`
                    : `The rent covers ${Math.max(0, Math.round(((a.emi + a.monthlyCashFlow) / a.emi) * 100))}% of the ${inr(a.emi)} EMI, so you top up the rest each month in year one.`}
                  {a.breakEvenYear ? ` Your equity and rent overtake the ${inr(a.upfrontCash)} you put in by year ${a.breakEvenYear}.` : " Within 15 years, equity and rent do not overtake the cash you put in."}
                </p>
              </div>

              <dl className="metrics">
                <div><dt>Gross rental yield</dt><dd>{pct(a.grossYieldPct, 2)}</dd></div>
                <div><dt>Net yield after costs</dt><dd>{pct(a.netYieldPct, 2)}</dd></div>
                <div><dt>Monthly EMI</dt><dd>{inr(a.emi)}</dd></div>
                <div><dt>Cash needed upfront</dt><dd>{inr(a.upfrontCash)}</dd></div>
                <div><dt>Cash-on-cash return</dt><dd className={a.cashOnCashPct >= 0 ? "up" : "down"}>{pct(a.cashOnCashPct)}</dd></div>
                <div><dt>Equity after 15 years</dt><dd>{inr(a.projection[a.projection.length - 1].equity)}</dd></div>
              </dl>

              <div className="panel">
                <div className="panel-head">
                  <h3>Equity, loan and cash flow over 15 years</h3>
                </div>
                <ProjectionChart data={a.projection} />
              </div>

              <div className="panel">
                <div className="panel-head">
                  <h3>Compare scenarios</h3>
                  <button onClick={save} disabled={saved.length >= 3}>{saved.length >= 3 ? "Limit of 3 reached" : "Save this scenario"}</button>
                </div>
                {saved.length === 0 ? (
                  <p className="muted">Save up to three scenarios to compare them side by side. They stay in this browser.</p>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>Scenario</th><th>Net yield</th><th>Cash flow / mo</th><th>Upfront</th><th>Break-even</th><th aria-label="Actions" /></tr>
                      </thead>
                      <tbody>
                        {saved.map((s) => {
                          const r = analyse(s.inputs);
                          return (
                            <tr key={s.id}>
                              <td><button className="link" onClick={() => setInputs(s.inputs)}>{s.name}</button></td>
                              <td>{pct(r.netYieldPct, 2)}</td>
                              <td className={r.monthlyCashFlow >= 0 ? "up" : "down"}>{inr(r.monthlyCashFlow)}</td>
                              <td>{inr(r.upfrontCash)}</td>
                              <td>{r.breakEvenYear ? `Year ${r.breakEvenYear}` : "Beyond 15 yrs"}</td>
                              <td><button className="link danger" onClick={() => setSaved((l) => l.filter((x) => x.id !== s.id))}>Remove</button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </main>
      <footer className="wrap foot">
        Built with React, TypeScript and Recharts by Aleena Ayesha Alvi. Locality figures are illustrative; this is not financial advice.
      </footer>
    </>
  );
}
