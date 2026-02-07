const express = require("express");
const cors = require("cors");
const pool = require("./db/pool");
const { stringify } = require("csv-stringify/sync");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Build WHERE clause from query filters
function buildFilters(query) {
  const conditions = [];
  const params = [];
  let idx = 1;

  if (query.date_from) {
    conditions.push(`deal_date >= $${idx++}`);
    params.push(query.date_from);
  }
  if (query.date_to) {
    conditions.push(`deal_date <= $${idx++}`);
    params.push(query.date_to);
  }
  if (query.msp_tier) {
    conditions.push(`msp_tier = $${idx++}`);
    params.push(query.msp_tier);
  }
  if (query.region) {
    conditions.push(`region = $${idx++}`);
    params.push(query.region);
  }
  if (query.competitor) {
    conditions.push(`competitor = $${idx++}`);
    params.push(query.competitor);
  }
  if (query.outcome) {
    conditions.push(`outcome = $${idx++}`);
    params.push(query.outcome);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  return { where, params };
}

// GET /api/deals - list deals with filters
app.get("/api/deals", async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const result = await pool.query(
      `SELECT * FROM deals ${where} ORDER BY deal_date DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching deals:", err);
    res.status(500).json({ error: "Failed to fetch deals" });
  }
});

// POST /api/deals - create a new deal
app.post("/api/deals", async (req, res) => {
  try {
    const {
      deal_name,
      company,
      competitor,
      outcome,
      deal_size,
      stage,
      objections,
      msp_tier,
      region,
      deal_date,
      notes,
    } = req.body;

    if (!deal_name || !company || !competitor || !outcome || !deal_size || !stage || !msp_tier || !region) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!["won", "lost"].includes(outcome)) {
      return res.status(400).json({ error: "Outcome must be 'won' or 'lost'" });
    }

    const result = await pool.query(
      `INSERT INTO deals (deal_name, company, competitor, outcome, deal_size, stage, objections, msp_tier, region, deal_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        deal_name,
        company,
        competitor,
        outcome,
        Number(deal_size),
        stage,
        objections || null,
        msp_tier,
        region,
        deal_date || new Date().toISOString().split("T")[0],
        notes || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating deal:", err);
    res.status(500).json({ error: "Failed to create deal" });
  }
});

// DELETE /api/deals/:id
app.delete("/api/deals/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid deal ID" });
    }
    await pool.query("DELETE FROM deals WHERE id = $1", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error("Error deleting deal:", err);
    res.status(500).json({ error: "Failed to delete deal" });
  }
});

// GET /api/stats/win-rate-by-competitor - win rate grouped by competitor
app.get("/api/stats/win-rate-by-competitor", async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const result = await pool.query(
      `SELECT
        competitor,
        COUNT(*) AS total_deals,
        SUM(CASE WHEN outcome = 'won' THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN outcome = 'lost' THEN 1 ELSE 0 END) AS losses,
        ROUND(SUM(CASE WHEN outcome = 'won' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*) * 100, 1) AS win_rate,
        SUM(deal_size) AS total_revenue,
        ROUND(AVG(deal_size), 2) AS avg_deal_size
      FROM deals
      ${where}
      GROUP BY competitor
      ORDER BY win_rate DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching win rate stats:", err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// GET /api/stats/summary - overall summary stats
app.get("/api/stats/summary", async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const result = await pool.query(
      `SELECT
        COUNT(*) AS total_deals,
        SUM(CASE WHEN outcome = 'won' THEN 1 ELSE 0 END) AS total_wins,
        SUM(CASE WHEN outcome = 'lost' THEN 1 ELSE 0 END) AS total_losses,
        ROUND(SUM(CASE WHEN outcome = 'won' THEN 1 ELSE 0 END)::NUMERIC / NULLIF(COUNT(*), 0) * 100, 1) AS overall_win_rate,
        SUM(CASE WHEN outcome = 'won' THEN deal_size ELSE 0 END) AS total_won_revenue,
        SUM(CASE WHEN outcome = 'lost' THEN deal_size ELSE 0 END) AS total_lost_revenue,
        ROUND(AVG(deal_size), 2) AS avg_deal_size
      FROM deals
      ${where}`,
      params
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching summary:", err);
    res.status(500).json({ error: "Failed to fetch summary" });
  }
});

// GET /api/stats/by-region
app.get("/api/stats/by-region", async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const result = await pool.query(
      `SELECT
        region,
        COUNT(*) AS total_deals,
        SUM(CASE WHEN outcome = 'won' THEN 1 ELSE 0 END) AS wins,
        ROUND(SUM(CASE WHEN outcome = 'won' THEN 1 ELSE 0 END)::NUMERIC / COUNT(*) * 100, 1) AS win_rate,
        SUM(deal_size) AS total_revenue
      FROM deals
      ${where}
      GROUP BY region
      ORDER BY win_rate DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching region stats:", err);
    res.status(500).json({ error: "Failed to fetch region stats" });
  }
});

// GET /api/stats/top-objections
app.get("/api/stats/top-objections", async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const result = await pool.query(
      `SELECT
        objections,
        COUNT(*) AS count,
        SUM(CASE WHEN outcome = 'lost' THEN 1 ELSE 0 END) AS lost_count
      FROM deals
      ${where.length > 0 ? where + " AND objections IS NOT NULL" : "WHERE objections IS NOT NULL"}
      GROUP BY objections
      ORDER BY count DESC
      LIMIT 10`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching objections:", err);
    res.status(500).json({ error: "Failed to fetch objections" });
  }
});

// GET /api/filters - get distinct filter values
app.get("/api/filters", async (req, res) => {
  try {
    const [competitors, tiers, regions, stages] = await Promise.all([
      pool.query("SELECT DISTINCT competitor FROM deals ORDER BY competitor"),
      pool.query("SELECT DISTINCT msp_tier FROM deals ORDER BY msp_tier"),
      pool.query("SELECT DISTINCT region FROM deals ORDER BY region"),
      pool.query("SELECT DISTINCT stage FROM deals ORDER BY stage"),
    ]);
    res.json({
      competitors: competitors.rows.map((r) => r.competitor),
      msp_tiers: tiers.rows.map((r) => r.msp_tier),
      regions: regions.rows.map((r) => r.region),
      stages: stages.rows.map((r) => r.stage),
    });
  } catch (err) {
    console.error("Error fetching filters:", err);
    res.status(500).json({ error: "Failed to fetch filter options" });
  }
});

// GET /api/export/csv - export deals as CSV
app.get("/api/export/csv", async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const result = await pool.query(
      `SELECT deal_name, company, competitor, outcome, deal_size, stage, objections, msp_tier, region, deal_date, notes
       FROM deals ${where} ORDER BY deal_date DESC`,
      params
    );

    const csv = stringify(result.rows, {
      header: true,
      columns: [
        { key: "deal_name", header: "Deal Name" },
        { key: "company", header: "Company" },
        { key: "competitor", header: "Competitor" },
        { key: "outcome", header: "Outcome" },
        { key: "deal_size", header: "Deal Size" },
        { key: "stage", header: "Stage" },
        { key: "objections", header: "Objections" },
        { key: "msp_tier", header: "MSP Tier" },
        { key: "region", header: "Region" },
        { key: "deal_date", header: "Deal Date" },
        { key: "notes", header: "Notes" },
      ],
    });

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=deals-export.csv");
    res.send(csv);
  } catch (err) {
    console.error("Error exporting CSV:", err);
    res.status(500).json({ error: "Failed to export CSV" });
  }
});

app.listen(PORT, () => {
  console.log(`Deal Tracker API running on port ${PORT}`);
});
