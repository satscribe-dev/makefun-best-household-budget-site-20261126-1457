// Hearth — tiny SVG charts, no library. Donut = spending by category,
// bars = income vs spending per month. Pure functions of numbers.
function polar(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function donutSlice(cx, cy, rOuter, rInner, startDeg, endDeg, color) {
  const large = endDeg - startDeg > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, startDeg);
  const [x2, y2] = polar(cx, cy, rOuter, endDeg);
  const [x3, y3] = polar(cx, cy, rInner, endDeg);
  const [x4, y4] = polar(cx, cy, rInner, startDeg);
  return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rInner} ${rInner} 0 ${large} 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${color}"><title>${color}</title></path>`;
}

export function donutChart(slices, size = 220) {
  const total = slices.reduce((s, x) => s + x.spent, 0);
  const cx = size / 2, cy = size / 2, rO = size / 2 - 4, rI = rO * 0.62;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${rO}" fill="none" stroke="#e5e2da" stroke-width="${rO - rI}"/><text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#6b7280">No spending</text></svg>`;
  }
  let angle = 0;
  const paths = slices.filter((s) => s.spent > 0).map((s) => {
    const share = (s.spent / total) * 360;
    const d = donutSlice(cx, cy, rO, rI, angle, angle + Math.max(share - 1.2, 0.5), s.color);
    angle += share;
    return d;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category donut chart">${paths}<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="13" fill="#6b7280">Spent in Nov</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="19" font-weight="700" fill="#1f2937">$${Math.round(total).toLocaleString('en-US')}</text></svg>`;
}

export function barChart(months, width = 640, height = 220) {
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending)), 1);
  const padL = 44, padB = 26, padT = 10;
  const plotW = width - padL - 8, plotH = height - padT - padB;
  const n = months.length;
  const groupW = plotW / n;
  const barW = Math.min(22, (groupW - 14) / 2);
  const y = (v) => padT + plotH - (v / max) * plotH;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + plotH - f * plotH;
    return `<line x1="${padL}" y1="${gy}" x2="${width - 8}" y2="${gy}" stroke="#e5e2da" stroke-width="1"/><text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="10" fill="#9ca3af">$${Math.round((max * f) / 1000)}k</text>`;
  }).join('');
  const bars = months.map((m, i) => {
    const gx = padL + i * groupW + (groupW - barW * 2 - 6) / 2;
    return `<rect x="${gx}" y="${y(m.income)}" width="${barW}" height="${padT + plotH - y(m.income)}" rx="3" fill="#2f6f5e"><title>${m.label} income $${Math.round(m.income).toLocaleString('en-US')}</title></rect>` +
      `<rect x="${gx + barW + 6}" y="${y(m.spending)}" width="${barW}" height="${padT + plotH - y(m.spending)}" rx="3" fill="#d95d39"><title>${m.label} spending $${Math.round(m.spending).toLocaleString('en-US')}</title></rect>` +
      `<text x="${padL + i * groupW + groupW / 2}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#6b7280">${m.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly income versus spending bar chart">${grid}${bars}<text x="${padL}" y="${height - 8}" font-size="11" fill="#6b7280"></text></svg>`;
}
