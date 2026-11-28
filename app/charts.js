// Small dependency-free SVG charts for KeluargaKas. No library, no network:
// every chart is built from the numbers already in the page.
export function donutChart(parts, size = 220) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 82, cx = size / 2, cy = size / 2;
  let angle = -Math.PI / 2, arcs = '';
  for (const p of parts) {
    const frac = p.value / total, a2 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    if (frac > 0) arcs += `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${p.color}"/>`;
    angle = a2;
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Grafik lingkaran pengeluaran per kategori">${arcs}<circle cx="${cx}" cy="${cy}" r="52" fill="#fff"/><text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#1c2b2a">Total</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="#5b6b69">Nov 2026</text></svg>`;
}
export function barChart(rows, width = 640, height = 260) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  const bw = width / rows.length;
  const bars = rows.map((r, i) => {
    const h = Math.max(4, (r.value / max) * (height - 60));
    const x = i * bw + 10, y = height - 34 - h;
    return `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(bw - 20).toFixed(0)}" height="${h.toFixed(0)}" rx="5" fill="${r.color}"/><text x="${(x + (bw - 20) / 2).toFixed(0)}" y="${(height - 14).toFixed(0)}" text-anchor="middle" font-size="12" fill="#5b6b69">${r.label}</text><text x="${(x + (bw - 20) / 2).toFixed(0)}" y="${(y - 6).toFixed(0)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1c2b2a">${r.short}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik batang bulanan">${bars}</svg>`;
}
export function progressPercent(spent, budget) { return budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0; }
