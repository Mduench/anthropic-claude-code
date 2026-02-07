import React from "react";

export default function FilterBar({ filters, setFilters, filterOptions, onExport }) {
  const update = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      date_from: "",
      date_to: "",
      msp_tier: "",
      region: "",
      competitor: "",
      outcome: "",
    });
  };

  const hasActiveFilters = Object.values(filters).some((v) => v);

  return (
    <div style={styles.bar}>
      <div style={styles.row}>
        <div style={styles.group}>
          <label style={styles.label}>Date From</label>
          <input
            type="date"
            value={filters.date_from}
            onChange={(e) => update("date_from", e.target.value)}
            style={styles.input}
          />
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Date To</label>
          <input
            type="date"
            value={filters.date_to}
            onChange={(e) => update("date_to", e.target.value)}
            style={styles.input}
          />
        </div>
        <div style={styles.group}>
          <label style={styles.label}>MSP Tier</label>
          <select
            value={filters.msp_tier}
            onChange={(e) => update("msp_tier", e.target.value)}
            style={styles.input}
          >
            <option value="">All Tiers</option>
            {filterOptions.msp_tiers.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Region</label>
          <select
            value={filters.region}
            onChange={(e) => update("region", e.target.value)}
            style={styles.input}
          >
            <option value="">All Regions</option>
            {filterOptions.regions.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Competitor</label>
          <select
            value={filters.competitor}
            onChange={(e) => update("competitor", e.target.value)}
            style={styles.input}
          >
            <option value="">All Competitors</option>
            {filterOptions.competitors.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Outcome</label>
          <select
            value={filters.outcome}
            onChange={(e) => update("outcome", e.target.value)}
            style={styles.input}
          >
            <option value="">All</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </div>
      <div style={styles.actions}>
        {hasActiveFilters && (
          <button onClick={clearFilters} style={styles.clearBtn}>
            Clear Filters
          </button>
        )}
        <button onClick={onExport} style={styles.exportBtn}>
          Export CSV
        </button>
      </div>
    </div>
  );
}

const styles = {
  bar: {
    background: "#fff",
    borderRadius: 8,
    padding: "16px 20px",
    marginBottom: 24,
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  row: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    alignItems: "flex-end",
  },
  group: {
    display: "flex",
    flexDirection: "column",
    minWidth: 140,
    flex: "1 1 140px",
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: "#64748b",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  input: {
    padding: "8px 10px",
    borderRadius: 6,
    border: "1px solid #e2e8f0",
    fontSize: 14,
    background: "#f8fafc",
    outline: "none",
  },
  actions: {
    display: "flex",
    gap: 8,
    marginTop: 12,
    justifyContent: "flex-end",
  },
  clearBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid #e2e8f0",
    background: "#fff",
    cursor: "pointer",
    fontSize: 13,
    color: "#64748b",
  },
  exportBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    background: "#059669",
    color: "#fff",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 600,
  },
};
