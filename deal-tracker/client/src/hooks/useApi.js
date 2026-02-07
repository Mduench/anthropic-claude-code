import { useState, useEffect, useCallback } from "react";

const API_BASE = "/api";

function buildQueryString(params) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) qs.append(key, value);
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export function useFilters() {
  const [filterOptions, setFilterOptions] = useState({
    competitors: [],
    msp_tiers: [],
    regions: [],
    stages: [],
  });

  useEffect(() => {
    fetch(`${API_BASE}/filters`)
      .then((r) => r.json())
      .then(setFilterOptions)
      .catch(console.error);
  }, []);

  return filterOptions;
}

export function useDeals(filters) {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDeals = useCallback(() => {
    setLoading(true);
    fetch(`${API_BASE}/deals${buildQueryString(filters)}`)
      .then((r) => r.json())
      .then((data) => {
        setDeals(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [filters]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  return { deals, loading, refetch: fetchDeals };
}

export function useStats(filters) {
  const [summary, setSummary] = useState(null);
  const [winRateByCompetitor, setWinRateByCompetitor] = useState([]);
  const [regionStats, setRegionStats] = useState([]);
  const [topObjections, setTopObjections] = useState([]);

  const fetchStats = useCallback(() => {
    const qs = buildQueryString(filters);
    Promise.all([
      fetch(`${API_BASE}/stats/summary${qs}`).then((r) => r.json()),
      fetch(`${API_BASE}/stats/win-rate-by-competitor${qs}`).then((r) => r.json()),
      fetch(`${API_BASE}/stats/by-region${qs}`).then((r) => r.json()),
      fetch(`${API_BASE}/stats/top-objections${qs}`).then((r) => r.json()),
    ])
      .then(([sum, wr, reg, obj]) => {
        setSummary(sum);
        setWinRateByCompetitor(wr);
        setRegionStats(reg);
        setTopObjections(obj);
      })
      .catch(console.error);
  }, [filters]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { summary, winRateByCompetitor, regionStats, topObjections, refetch: fetchStats };
}

export async function createDeal(deal) {
  const res = await fetch(`${API_BASE}/deals`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(deal),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to create deal");
  }
  return res.json();
}

export async function deleteDeal(id) {
  const res = await fetch(`${API_BASE}/deals/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete deal");
  return res.json();
}

export function getExportUrl(filters) {
  return `${API_BASE}/export/csv${buildQueryString(filters)}`;
}
