// Budget calculators for KeluargaKas: the 50/30/20 rule and savings goals.
// Pure functions, so the dashboard and the Anggaran page share one answer.
export function split503020(income) {
  const n = Math.max(0, Number(income) || 0);
  return [
    { name: 'Kebutuhan (50%)', amount: Math.round(n * 0.5), hint: 'Makan, rumah, transport, pendidikan' },
    { name: 'Keinginan (30%)', amount: Math.round(n * 0.3), hint: 'Hiburan, makan di luar, hobi' },
    { name: 'Tabungan (20%)', amount: Math.round(n * 0.2), hint: 'Dana darurat, investasi, tujuan' },
  ];
}
export function monthsToGoal(target, saved, monthly) {
  const left = Math.max(0, target - saved);
  if (left === 0) return 0;
  if (!monthly || monthly <= 0) return null;
  return Math.ceil(left / monthly);
}
export function goalPercent(saved, target) {
  return target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
}
export function healthScore(income, expense, savedThisMonth) {
  if (!income) return 0;
  const saveRate = savedThisMonth / income;
  const spendRate = expense / income;
  let score = 50;
  if (saveRate >= 0.2) score += 30; else if (saveRate >= 0.1) score += 18; else if (saveRate > 0) score += 8;
  if (spendRate <= 0.8) score += 20; else if (spendRate <= 0.95) score += 8;
  return Math.max(0, Math.min(100, score));
}
