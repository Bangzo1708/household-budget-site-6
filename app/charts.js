// HomeLedger charts: small hand-drawn canvas charts, no library.
// drawDonut(canvas, slices) — spending share by category, total in the middle.
// drawTrend(canvas, months) — grouped income vs spending bars for 6 months.

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const box = canvas.getBoundingClientRect();
  const w = Math.max(10, Math.round(box.width));
  const h = Math.max(10, Math.round(box.height));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w, h };
}

export function drawDonut(canvas, slices) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 6;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 9);
  ctx.fillStyle = '#64748b';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 11);
}

export function drawTrend(canvas, months) {
  // months: [{ label, income, spent }]
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 44;
  const padR = 8;
  const padT = 14;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.spent]));
  const nice = Math.ceil(max / 1000) * 1000;
  // Gridlines + y labels.
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g += 1) {
    const v = (nice * g) / 4;
    const y = padT + plotH - (v / nice) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText('$' + (v / 1000).toFixed(v === 0 ? 0 : 1) + 'k', padL - 6, y);
  }
  // Bars: two per month, income green, spending blue.
  const slot = plotW / months.length;
  const barW = Math.min(22, (slot - 18) / 2);
  months.forEach((m, i) => {
    const x0 = padL + i * slot + (slot - barW * 2 - 4) / 2;
    const ih = (m.income / nice) * plotH;
    const sh = (m.spent / nice) * plotH;
    ctx.fillStyle = '#1f9d63';
    ctx.fillRect(x0, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#2f6fed';
    ctx.fillRect(x0 + barW + 4, padT + plotH - sh, barW, sh);
    ctx.fillStyle = '#475569';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.label, padL + i * slot + slot / 2, h - padB + 8);
  });
}

export function drawGoalRing(canvas, pct, color) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.min(100, pct) / 100) * Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(Math.round(pct) + '%', cx, cy);
}
