import { Area, AreaChart, CartesianGrid, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { YearRow } from "../lib/finance";
import { inr } from "../lib/finance";

export default function ProjectionChart({ data }: { data: YearRow[] }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid stroke="var(--grid)" vertical={false} />
        <XAxis dataKey="year" tickFormatter={(y) => `Yr ${y}`} stroke="var(--muted)" fontSize={12} tickLine={false} />
        <YAxis tickFormatter={(v) => inr(v)} stroke="var(--muted)" fontSize={12} width={74} tickLine={false} axisLine={false} />
        <Tooltip
          formatter={(v, name) => [inr(Number(v)), name]}
          labelFormatter={(y) => `Year ${y}`}
          contentStyle={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--ink)" }}
        />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 13 }} />
        <Area type="monotone" dataKey="equity" name="Your equity" stackId="v" stroke="var(--pos)" fill="var(--pos)" fillOpacity={0.35} />
        <Area type="monotone" dataKey="loanBalance" name="Loan balance" stackId="v" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.18} />
        <Line type="monotone" dataKey="cumulativeCashFlow" name="Cumulative cash flow" stroke="var(--ink)" strokeDasharray="5 4" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
