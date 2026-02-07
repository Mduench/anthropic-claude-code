import React, { useState } from "react";
import { createDeal } from "../hooks/useApi";

const INITIAL = {
  deal_name: "",
  company: "",
  competitor: "",
  outcome: "won",
  deal_size: "",
  stage: "Prospecting",
  objections: "",
  msp_tier: "Growth",
  region: "North America",
  deal_date: new Date().toISOString().split("T")[0],
  notes: "",
};

export default function DealForm({ filterOptions, onCreated }) {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createDeal({ ...form, deal_size: Number(form.deal_size) });
      setForm(INITIAL);
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>Log New Deal</h3>
      {error && <div style={styles.error}>{error}</div>}
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.grid}>
          <div style={styles.group}>
            <label style={styles.label}>Deal Name *</label>
            <input
              required
              style={styles.input}
              value={form.deal_name}
              onChange={(e) => update("deal_name", e.target.value)}
              placeholder="e.g. Q4 Endpoint Security"
            />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Company *</label>
            <input
              required
              style={styles.input}
              value={form.company}
              onChange={(e) => update("company", e.target.value)}
              placeholder="e.g. Acme Corp"
            />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Competitor *</label>
            <input
              required
              style={styles.input}
              value={form.competitor}
              onChange={(e) => update("competitor", e.target.value)}
              placeholder="e.g. ConnectWise"
              list="competitors-list"
            />
            <datalist id="competitors-list">
              {filterOptions.competitors.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Outcome *</label>
            <select
              style={styles.input}
              value={form.outcome}
              onChange={(e) => update("outcome", e.target.value)}
            >
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Deal Size ($) *</label>
            <input
              required
              type="number"
              min="0"
              step="0.01"
              style={styles.input}
              value={form.deal_size}
              onChange={(e) => update("deal_size", e.target.value)}
              placeholder="50000"
            />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Stage *</label>
            <select
              style={styles.input}
              value={form.stage}
              onChange={(e) => update("stage", e.target.value)}
            >
              {(filterOptions.stages.length > 0
                ? filterOptions.stages
                : ["Prospecting", "Discovery", "Proposal", "Negotiation", "Closed"]
              ).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div style={styles.group}>
            <label style={styles.label}>MSP Tier *</label>
            <select
              style={styles.input}
              value={form.msp_tier}
              onChange={(e) => update("msp_tier", e.target.value)}
            >
              {(filterOptions.msp_tiers.length > 0
                ? filterOptions.msp_tiers
                : ["Starter", "Growth", "Enterprise", "Strategic"]
              ).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Region *</label>
            <select
              style={styles.input}
              value={form.region}
              onChange={(e) => update("region", e.target.value)}
            >
              {(filterOptions.regions.length > 0
                ? filterOptions.regions
                : ["North America", "Europe", "Asia Pacific", "Latin America", "Middle East"]
              ).map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Deal Date</label>
            <input
              type="date"
              style={styles.input}
              value={form.deal_date}
              onChange={(e) => update("deal_date", e.target.value)}
            />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Objections</label>
            <input
              style={styles.input}
              value={form.objections}
              onChange={(e) => update("objections", e.target.value)}
              placeholder="e.g. Price too high"
            />
          </div>
        </div>
        <div style={styles.group}>
          <label style={styles.label}>Notes</label>
          <textarea
            style={{ ...styles.input, minHeight: 60, resize: "vertical" }}
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            placeholder="Additional context..."
          />
        </div>
        <button type="submit" style={styles.submitBtn} disabled={submitting}>
          {submitting ? "Saving..." : "Log Deal"}
        </button>
      </form>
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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: 12,
  },
  group: {
    display: "flex",
    flexDirection: "column",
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
    fontFamily: "inherit",
  },
  submitBtn: {
    padding: "10px 24px",
    borderRadius: 6,
    border: "none",
    background: "#3b82f6",
    color: "#fff",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 600,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "8px 12px",
    borderRadius: 6,
    fontSize: 13,
    marginBottom: 12,
  },
};
