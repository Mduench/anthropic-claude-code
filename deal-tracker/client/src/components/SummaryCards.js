import React from "react";
import { formatCurrency, formatPercent } from "../utils/format";

export default function SummaryCards({ summary }) {
  if (!summary) return null;

  const cards = [
    {
      title: "Total Deals",
      value: summary.total_deals,
      color: "#3b82f6",
    },
    {
      title: "Win Rate",
      value: summary.overall_win_rate ? formatPercent(summary.overall_win_rate) : "0%",
      color: "#059669",
    },
    {
      title: "Won Revenue",
      value: formatCurrency(summary.total_won_revenue || 0),
      color: "#10b981",
    },
    {
      title: "Lost Revenue",
      value: formatCurrency(summary.total_lost_revenue || 0),
      color: "#ef4444",
    },
    {
      title: "Avg Deal Size",
      value: formatCurrency(summary.avg_deal_size || 0),
      color: "#8b5cf6",
    },
  ];

  return (
    <div style={styles.grid}>
      {cards.map((card) => (
        <div key={card.title} style={styles.card}>
          <div style={styles.cardTitle}>{card.title}</div>
          <div style={{ ...styles.cardValue, color: card.color }}>{card.value}</div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  card: {
    background: "#fff",
    borderRadius: 8,
    padding: "20px 16px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    textAlign: "center",
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 700,
  },
};
