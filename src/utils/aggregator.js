export function aggregateByPosyandu(allRecords) {
  const grouped = {};

  for (const record of allRecords) {
    const key = record.Posyandu;
    if (!key) continue;

    if (!grouped[key]) {
      grouped[key] = { Posyandu: key };
    }

    for (const [metric, value] of Object.entries(record)) {
      if (metric === 'Posyandu' || metric === '_source') continue;
      grouped[key][metric] = (grouped[key][metric] || 0) + (value || 0);
    }
  }

  return Object.values(grouped).sort((a, b) => a.Posyandu.localeCompare(b.Posyandu));
}

export function getMetricNames(aggregated) {
  if (!aggregated.length) return [];
  const keys = Object.keys(aggregated[0]).filter((k) => k !== 'Posyandu' && k !== '_source');
  return keys;
}

export function buildStackedBarData(aggregated, metrics) {
  const categories = aggregated.map((r) => r.Posyandu);
  const series = metrics.map((metric) => ({
    name: metric,
    data: aggregated.map((r) => r[metric] || 0),
  }));
  return { categories, series };
}

export function buildDonutData(aggregated, metrics) {
  const totals = {};
  for (const metric of metrics) {
    totals[metric] = aggregated.reduce((sum, r) => sum + (r[metric] || 0), 0);
  }
  return totals;
}

export const METRIC_COLORS = [
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F43F5E',
  '#6366F1',
  '#0EA5E9',
  '#84CC16',
];

function findMetricKey(metrics, keywords) {
  const lower = metrics.map((m) => m.toLowerCase());
  for (const kw of keywords) {
    const idx = lower.findIndex((m) => m.includes(kw));
    if (idx !== -1) return metrics[idx];
  }
  return null;
}

export function computePrevalenceByMonth(recordsByMonth, allMetricNames, sasaranByMonth) {
  const stuntingKey = findMetricKey(allMetricNames, ['stunting', 'pendek', 'sangat pendek']);
  const wastingKey = findMetricKey(allMetricNames, ['wasting', 'gizi buruk', 'kurus', 'acute']);

  const monthKeys = Object.keys(recordsByMonth).sort();

  const stuntingSeries = [];
  const wastingSeries = [];

  for (const mk of monthKeys) {
    const records = recordsByMonth[mk];

    let stuntingTotal = 0;
    let wastingTotal = 0;

    for (const r of records) {
      if (stuntingKey) stuntingTotal += r[stuntingKey] || 0;
      if (wastingKey) wastingTotal += r[wastingKey] || 0;
    }

    let balitaTotal = 0;
    const sasaranMap = sasaranByMonth[mk];
    if (sasaranMap) {
      for (const posyandu of Object.keys(sasaranMap)) {
        balitaTotal += sasaranMap[posyandu] || 0;
      }
    }

    if (balitaTotal === 0) {
      balitaTotal = 1;
    }

    stuntingSeries.push({
      month: mk,
      total: stuntingTotal,
      balitaTotal,
      prevalence: parseFloat(((stuntingTotal / balitaTotal) * 100).toFixed(2)),
    });

    wastingSeries.push({
      month: mk,
      total: wastingTotal,
      balitaTotal,
      prevalence: parseFloat(((wastingTotal / balitaTotal) * 100).toFixed(2)),
    });
  }

  return { stuntingSeries, wastingSeries, monthKeys };
}
