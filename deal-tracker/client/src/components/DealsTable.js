import React from "react";
import { formatCurrency, formatDate } from "../utils/format";
import { deleteDeal } from "../hooks/useApi";

export default function DealsTable({ deals, loading, onRefresh }) {
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this deal?")) return;
    try {
      await deleteDeal(id);
      onRefresh();
    } catch (err) {
      alert("Failed to delete deal");
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading deals...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Recent Deals ({deals.length})</h3>
      </div>
      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Deal</th>
              <th style={styles.th}>Company</th>
              <th style={styles.th}>Competitor</th>
              <th style={styles.th}>Outcome</th>
              <th style={{ ...styles.th, textAlign: "right" }}>Size</th>
              <th style={styles.th}>Stage</th>
              <th style={styles.th}>Tier</th>
              <th style={styles.th}>Region</th>
              <th style={styles.th}>Date</th>
              <th style={styles.th}>Objections</th>
              <th style={styles.th}></th>
            </tr>
          </thead>
          <tbody>
            {deals.slice(0, 50).map((deal) => (
              <tr key={deal.id} style={styles.tr}>
                <td style={styles.td}>{deal.deal_name}</td>
                <td style={styles.td}>{deal.company}</td>
                <td style={styles.td}>{deal.competitor}</td>
                <td style={styles.td}>
                  <span
                    style={{
                      ...styles.badge,
                      background: deal.outcome === "won" ? "#dcfce7" : "#fee2e2",
                      color: deal.outcome === "won" ? "#166534" : "#991b1b",
                    }}
                  >
                    {deal.outcome.toUpperCase()}
                  </span>
                </td>
                <td style={{ ...styles.td, textAlign: "right" }}>
                  {formatCurrency(deal.deal_size)}
                </td>
                <td style={styles.td}>{deal.stage}</td>
                <td style={styles.td}>{deal.msp_tier}</td>
                <td style={styles.td}>{deal.region}</td>
                <td style={styles.td}>{formatDate(deal.deal_date)}</td>
                <td style={{ ...styles.td, maxWidth: 150, overflow: "hidden", textOverflow: "ellipsis" }}>
                  {deal.objections || "-"}
                </td>
                <td style={styles.td}>
                  <button
                    onClick={() => handleDelete(deal.id)}
                    style={styles.deleteBtn}
                    title="Delete deal"
                  >
                    x
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {deals.length > 50 && (
          <div style={styles.more}>
            Showing 50 of {deals.length} deals. Export CSV for full data.
          </div>
        )}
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
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    margin: 0,
    fontSize: 16,
    fontWeight: 600,
    color: "#1e293b",
  },
  loading: {
    textAlign: "center",
    padding: 40,
    color: "#64748b",
    fontSize: 14,
  },
  tableWrap: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13,
  },
  th: {
    padding: "8px 10px",
    textAlign: "left",
    fontWeight: 600,
    color: "#64748b",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    borderBottom: "2px solid #e2e8f0",
    whiteSpace: "nowrap",
  },
  tr: {
    borderBottom: "1px solid #f1f5f9",
  },
  td: {
    padding: "8px 10px",
    color: "#334155",
    whiteSpace: "nowrap",
  },
  badge: {
    padding: "2px 8px",
    borderRadius: 12,
    fontSize: 11,
    fontWeight: 600,
  },
  deleteBtn: {
    background: "none",
    border: "1px solid #e2e8f0",
    borderRadius: 4,
    cursor: "pointer",
    color: "#94a3b8",
    fontSize: 12,
    padding: "2px 6px",
  },
  more: {
    textAlign: "center",
    padding: "12px 0 0",
    color: "#94a3b8",
    fontSize: 13,
  },
};
