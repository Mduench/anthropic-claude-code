import React, { useState, useCallback } from "react";
import FilterBar from "./components/FilterBar";
import SummaryCards from "./components/SummaryCards";
import WinRateChart from "./components/WinRateChart";
import CompetitorTable from "./components/CompetitorTable";
import ObjectionsChart from "./components/ObjectionsChart";
import DealForm from "./components/DealForm";
import DealsTable from "./components/DealsTable";
import { useFilters, useDeals, useStats, getExportUrl } from "./hooks/useApi";

const TABS = ["Dashboard", "Log Deal", "All Deals"];

export default function App() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [filters, setFilters] = useState({
    date_from: "",
    date_to: "",
    msp_tier: "",
    region: "",
    competitor: "",
    outcome: "",
  });

  const filterOptions = useFilters();
  const { deals, loading, refetch: refetchDeals } = useDeals(filters);
  const { summary, winRateByCompetitor, topObjections, refetch: refetchStats } = useStats(filters);

  const handleExport = useCallback(() => {
    window.open(getExportUrl(filters), "_blank");
  }, [filters]);

  const handleDealCreated = useCallback(() => {
    refetchDeals();
    refetchStats();
    setActiveTab("Dashboard");
  }, [refetchDeals, refetchStats]);

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h1 style={styles.h1}>Deal Tracker</h1>
        <nav style={styles.nav}>
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                ...styles.tabBtn,
                ...(activeTab === tab ? styles.activeTab : {}),
              }}
            >
              {tab}
            </button>
          ))}
        </nav>
      </header>

      <main style={styles.main}>
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          filterOptions={filterOptions}
          onExport={handleExport}
        />

        {activeTab === "Dashboard" && (
          <>
            <SummaryCards summary={summary} />
            <div style={styles.chartRow}>
              <div style={styles.chartCol}>
                <WinRateChart data={winRateByCompetitor} />
              </div>
              <div style={styles.chartCol}>
                <ObjectionsChart data={topObjections} />
              </div>
            </div>
            <CompetitorTable data={winRateByCompetitor} />
          </>
        )}

        {activeTab === "Log Deal" && (
          <DealForm filterOptions={filterOptions} onCreated={handleDealCreated} />
        )}

        {activeTab === "All Deals" && (
          <DealsTable deals={deals} loading={loading} onRefresh={() => { refetchDeals(); refetchStats(); }} />
        )}
      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    background: "#f1f5f9",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    color: "#1e293b",
  },
  header: {
    background: "#1e293b",
    padding: "16px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  h1: {
    margin: 0,
    fontSize: 20,
    fontWeight: 700,
    color: "#fff",
  },
  nav: {
    display: "flex",
    gap: 4,
  },
  tabBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    background: "transparent",
    color: "#94a3b8",
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
  },
  activeTab: {
    background: "#334155",
    color: "#fff",
  },
  main: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: 24,
  },
  chartRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: 24,
  },
  chartCol: {
    minWidth: 0,
  },
};
