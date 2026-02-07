const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || "postgresql://localhost:5432/deal_tracker",
});

const competitors = [
  "Datto",
  "ConnectWise",
  "NinjaRMM",
  "Kaseya",
  "Atera",
  "SyncroMSP",
  "Pulseway",
  "N-able",
];
const stages = [
  "Prospecting",
  "Discovery",
  "Proposal",
  "Negotiation",
  "Closed",
];
const mspTiers = ["Starter", "Growth", "Enterprise", "Strategic"];
const regions = [
  "North America",
  "Europe",
  "Asia Pacific",
  "Latin America",
  "Middle East",
];
const objectionsList = [
  "Price too high",
  "Missing features",
  "Integration concerns",
  "Contract terms",
  "Support quality",
  "Migration complexity",
  "Vendor lock-in",
  "Performance concerns",
  null,
];
const companies = [
  "Acme Corp",
  "Globex Inc",
  "Initech",
  "Umbrella LLC",
  "Stark Industries",
  "Wayne Enterprises",
  "Cyberdyne Systems",
  "Soylent Corp",
  "Aperture Science",
  "Oscorp",
  "LexCorp",
  "Tyrell Corp",
  "Massive Dynamic",
  "Weyland-Yutani",
  "Buy N Large",
];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start, end) {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
}

async function seed() {
  const client = await pool.connect();
  try {
    const deals = [];
    for (let i = 0; i < 150; i++) {
      const competitor = randomFrom(competitors);
      const outcome = Math.random() > 0.45 ? "won" : "lost";
      const dealSize = Math.round((Math.random() * 250000 + 5000) * 100) / 100;
      const date = randomDate(new Date("2024-01-01"), new Date("2025-12-31"));

      deals.push({
        deal_name: `Deal #${1000 + i}`,
        company: randomFrom(companies),
        competitor,
        outcome,
        deal_size: dealSize,
        stage: randomFrom(stages),
        objections: randomFrom(objectionsList),
        msp_tier: randomFrom(mspTiers),
        region: randomFrom(regions),
        deal_date: date.toISOString().split("T")[0],
        notes: outcome === "lost" ? `Lost to ${competitor}` : null,
      });
    }

    for (const d of deals) {
      await client.query(
        `INSERT INTO deals (deal_name, company, competitor, outcome, deal_size, stage, objections, msp_tier, region, deal_date, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          d.deal_name,
          d.company,
          d.competitor,
          d.outcome,
          d.deal_size,
          d.stage,
          d.objections,
          d.msp_tier,
          d.region,
          d.deal_date,
          d.notes,
        ]
      );
    }

    console.log(`Seeded ${deals.length} deals`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((err) => {
  console.error("Failed to seed database:", err);
  process.exit(1);
});
