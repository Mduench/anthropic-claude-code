const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || "postgresql://localhost:5432/deal_tracker",
});

async function init() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS deals (
        id SERIAL PRIMARY KEY,
        deal_name VARCHAR(255) NOT NULL,
        company VARCHAR(255) NOT NULL,
        competitor VARCHAR(255) NOT NULL,
        outcome VARCHAR(10) NOT NULL CHECK (outcome IN ('won', 'lost')),
        deal_size NUMERIC(12, 2) NOT NULL,
        stage VARCHAR(100) NOT NULL,
        objections TEXT,
        msp_tier VARCHAR(50) NOT NULL,
        region VARCHAR(100) NOT NULL,
        deal_date DATE NOT NULL DEFAULT CURRENT_DATE,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_deals_competitor ON deals(competitor);
      CREATE INDEX IF NOT EXISTS idx_deals_outcome ON deals(outcome);
      CREATE INDEX IF NOT EXISTS idx_deals_deal_date ON deals(deal_date);
      CREATE INDEX IF NOT EXISTS idx_deals_msp_tier ON deals(msp_tier);
      CREATE INDEX IF NOT EXISTS idx_deals_region ON deals(region);
    `);
    console.log("Database initialized successfully");
  } finally {
    client.release();
    await pool.end();
  }
}

init().catch((err) => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
