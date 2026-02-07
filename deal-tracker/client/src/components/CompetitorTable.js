import React from "react";
import { formatCurrency, formatPercent } from "../utils/format";

export default function CompetitorTable({ data }) {
  if (!data.length) return null;

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Competitor Breakdown</h3>
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Competitor</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Deals</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Wins</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Losses</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Win Rate</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Avg Deal</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Total Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.competitor} style={styles.tr}>
                <td style={styles.td}>{row.competitor}</td>
                <td style={{ ...styles.td, textAlign: "right" }}>{row.total_deals}</td>
                <td style={{ ...styles.td, textAlign: "right", color: "#059669" }}>{row.wins}</td>
                <td style={{ ...styles.td, textAlign: "right", color: "#ef4444" }}>{row.losses}</td>
                <td style={{ ...styles.td, textAlign: "right" }}>
                  <span
                    style={{
                      ...styles.badge,
                      background: Number(row.win_rate) >= 50 ? "#dcfce7" : "#fee2e2",
                      color: Number(row.win_rate) >= 50 ? "#166534" : "#991b1b",
                    }}
                  >
                    {formatPercent(row.win_rate)}
                  </span>
                </td>
                <td style={{ ...styles.td, textAlign: "right" }}>
                  {formatCurrency(row.avg_deal_size)}
                </td>
                <td style={{ ...styles.td, textAlign: "right" }}>
                  {formatCurrency(row.total_revenue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
  tableWrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 14,
  },
  th: {
    padding: "10px 12px",
    textAlign: "left",
    fontWeight: 600,
    color: "#64748b",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "2px solid #e2e8f0",
  },
  tr: {
    borderBottom: "1px solid #f1f5f9",
  },
  td: {
    padding: "10px 12px",
    color: "#334155",
  },
  badge: {
    padding: "2px 8px",
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
  },
};
