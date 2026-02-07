import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ObjectionsChart({ data }) {
  if (!data || !data.length) return null;

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Top Objections</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis type="number" tick={{ fontSize: 12 }} />
          <YAxis
            dataKey="objections"
            type="category"
            width={130}
            tick={{ fontSize: 12 }}
          />
          <Tooltip />
          <Bar dataKey="count" name="Total" fill="#3b82f6" radius={[0, 4, 4, 0]} />
          <Bar dataKey="lost_count" name="Lost Deals" fill="#ef4444" radius={[0, 4, 4, 0]} />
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
};
