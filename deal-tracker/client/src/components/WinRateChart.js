import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { formatCurrency } from "../utils/format";

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div style={styles.tooltip}>
      <div style={styles.tooltipTitle}>{d.competitor}</div>
      <div>Win Rate: <strong>{d.win_rate}%</strong></div>
      <div>Wins: {d.wins} / Losses: {d.losses}</div>
      <div>Total Deals: {d.total_deals}</div>
      <div>Avg Deal: {formatCurrency(d.avg_deal_size)}</div>
      <div>Total Revenue: {formatCurrency(d.total_revenue)}</div>
    </div>
  );
}

export default function WinRateChart({ data }) {
  if (!data.length) return null;

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Win Rate by Competitor</h3>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="competitor"
            tick={{ fontSize: 12 }}
            angle={-25}
            textAnchor="end"
            height={60}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="win_rate" name="Win Rate %" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const styles = {
  container: {
    background: "#fff",
    borderRadius: 8,
    padding: 20,
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    marginBottom: 24,
  },
  title: {
    margin: "0 0 16px",
    fontSize: 16,
    fontWeight: 600,
    color: "#1e293b",
  },
  tooltip: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 6,
    padding: 12,
    fontSize: 13,
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  tooltipTitle: {
    fontWeight: 700,
    marginBottom: 6,
    fontSize: 14,
  },
};
