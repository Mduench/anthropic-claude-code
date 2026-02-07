// Cynet ROI Calculator - Proof of Concept

// ── Industry breach cost multipliers (relative to baseline) ──
const INDUSTRY_RISK = {
  financial: 1.4,
  healthcare: 1.5,
  technology: 1.1,
  manufacturing: 1.0,
  retail: 1.2,
  government: 0.9,
  education: 0.8,
  other: 1.0,
};

// ── Constants & assumptions ──
const CYNET_COST_PER_ENDPOINT_MONTHLY = 7; // Illustrative Cynet pricing per endpoint/mo
const AVG_BREACH_COST_BASELINE = 4450000; // IBM 2023 avg cost of a data breach
const BREACH_PROBABILITY_BASELINE = 0.28; // ~28% chance of a material breach per year
const ALERT_REDUCTION_PCT = 0.9; // Cynet reduces actionable alerts by ~90%
const AUTOMATED_REMEDIATION_PCT = 0.80; // 80% of incidents auto-remediated
const MTTR_REDUCTION_FACTOR = 0.08; // Cynet cuts MTTR to ~8% of current
const MGMT_HOURS_PER_TOOL_YEAR = 320; // Hours/year managing each security tool
const CYNET_MGMT_HOURS_YEAR = 200; // Hours/year managing Cynet (single pane)

function fmt(n) {
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return '$' + Math.round(n).toLocaleString();
  return '$' + Math.round(n);
}

// ── Navigation ──
function nextStep(step) {
  document.querySelectorAll('.form-step').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));

  document.getElementById('step-' + step).classList.add('active');
  document.querySelectorAll('.step').forEach(el => {
    if (parseInt(el.dataset.step) <= step) el.classList.add('active');
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Gather tool selections ──
function getSelectedTools() {
  const tools = ['edr', 'ngav', 'siem', 'soar', 'vuln', 'ueba', 'deception', 'mdr'];
  const selected = [];
  tools.forEach(t => {
    const cb = document.getElementById('tool-' + t);
    if (cb && cb.checked) {
      const cost = parseFloat(document.getElementById('cost-' + t).value) || 0;
      selected.push({ name: t, cost });
    }
  });
  return selected;
}

// ── Main calculation ──
function calculateROI() {
  // Inputs
  const endpoints = parseInt(document.getElementById('endpoints').value) || 500;
  const industry = document.getElementById('industry').value;
  const secTeam = parseInt(document.getElementById('secteam').value) || 3;
  const avgSalary = parseFloat(document.getElementById('avg-salary').value) || 95000;
  const alertsDay = parseInt(document.getElementById('alerts-day').value) || 150;
  const mttr = parseFloat(document.getElementById('mttr').value) || 24;
  const incidentsYear = parseInt(document.getElementById('incidents-year').value) || 12;

  const selectedTools = getSelectedTools();
  const toolCount = selectedTools.length;
  const currentToolCost = selectedTools.reduce((s, t) => s + t.cost, 0);

  // ── 1. Cynet platform cost ──
  const cynetAnnualCost = endpoints * CYNET_COST_PER_ENDPOINT_MONTHLY * 12;

  // ── 2. Tool consolidation savings ──
  const toolSavings = Math.max(0, currentToolCost - cynetAnnualCost);

  // ── 3. Operational efficiency savings ──
  // Fewer alerts → less analyst time
  const hourlyRate = avgSalary / 2080;
  const minsPerAlert = 15;
  const currentAlertCostYear = alertsDay * 365 * (minsPerAlert / 60) * hourlyRate;
  const cynetAlertCostYear = alertsDay * (1 - ALERT_REDUCTION_PCT) * 365 * (minsPerAlert / 60) * hourlyRate;
  const opsSavings = currentAlertCostYear - cynetAlertCostYear;

  // ── 4. Breach risk reduction ──
  const riskMultiplier = INDUSTRY_RISK[industry] || 1.0;
  const breachCost = AVG_BREACH_COST_BASELINE * riskMultiplier;
  // Assume Cynet reduces breach probability by proportional to MTTR improvement
  const breachProbReduction = 0.55; // 55% reduction in breach likelihood
  const expectedBreachCostCurrent = BREACH_PROBABILITY_BASELINE * breachCost;
  const expectedBreachCostCynet = BREACH_PROBABILITY_BASELINE * (1 - breachProbReduction) * breachCost;
  const breachSavings = expectedBreachCostCurrent - expectedBreachCostCynet;

  // ── 5. Management overhead reduction ──
  const currentMgmtCost = toolCount * MGMT_HOURS_PER_TOOL_YEAR * hourlyRate;
  const cynetMgmtCost = CYNET_MGMT_HOURS_YEAR * hourlyRate;
  const mgmtSavings = Math.max(0, currentMgmtCost - cynetMgmtCost);

  // ── Totals ──
  const totalAnnualSavings = toolSavings + opsSavings + breachSavings + mgmtSavings;
  const threeYearSavings = totalAnnualSavings * 3;
  const roiPct = cynetAnnualCost > 0 ? ((totalAnnualSavings / cynetAnnualCost) * 100) : 0;
  const paybackMonths = totalAnnualSavings > 0 ? Math.ceil((cynetAnnualCost / totalAnnualSavings) * 12) : 0;

  // MTTR improvement
  const newMttr = Math.max(0.5, mttr * MTTR_REDUCTION_FACTOR);

  // ── Render results ──
  document.getElementById('total-savings').textContent = fmt(threeYearSavings);
  document.getElementById('roi-pct').textContent = Math.round(roiPct) + '%';
  document.getElementById('payback').textContent = paybackMonths <= 1 ? '< 1 month' : paybackMonths + ' months';

  document.getElementById('save-tools').textContent = fmt(toolSavings) + '/yr';
  document.getElementById('save-ops').textContent = fmt(opsSavings) + '/yr';
  document.getElementById('save-breach').textContent = fmt(breachSavings) + '/yr';
  document.getElementById('save-mgmt').textContent = fmt(mgmtSavings) + '/yr';

  // Comparison bars
  const totalCurrentCost = currentToolCost + currentAlertCostYear + currentMgmtCost;
  const maxBar = totalCurrentCost;
  const cynetTotalCost = cynetAnnualCost + cynetAlertCostYear + cynetMgmtCost;

  document.getElementById('bar-current').style.width = '100%';
  document.getElementById('bar-cynet').style.width = Math.round((cynetTotalCost / maxBar) * 100) + '%';
  document.getElementById('val-current').textContent = fmt(totalCurrentCost);
  document.getElementById('val-cynet').textContent = fmt(cynetTotalCost);

  // Operational metrics
  document.getElementById('metric-mttr').textContent = mttr + 'h → ' + newMttr.toFixed(1) + 'h';
  document.getElementById('metric-alerts').textContent = Math.round(ALERT_REDUCTION_PCT * 100) + '%';
  document.getElementById('metric-auto').textContent = Math.round(AUTOMATED_REMEDIATION_PCT * 100) + '%';
  document.getElementById('metric-coverage').textContent = toolCount + ' → 1';

  // Navigate to results
  nextStep(4);
}

// Prevent tool cost inputs from triggering card selection
document.querySelectorAll('.tool-cost input').forEach(input => {
  input.addEventListener('click', e => e.stopPropagation());
});
