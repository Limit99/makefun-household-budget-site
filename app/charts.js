// Cermat Budget — hand-drawn canvas charts, no library.
// Each draw function clears its canvas, respects devicePixelRatio,
// and draws labels a phone can still read.

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(280, rect.width);
  const h = Math.max(200, rect.height);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

export function drawDonut(canvas, parts, hoverIndex = -1) {
  const { ctx, w, h } = setupCanvas(canvas);
  const cx = w / 2, cy = h / 2 - 6;
  const r = Math.min(w, h) * 0.34;
  const total = parts.reduce((s, p) => s + Math.max(0, p.value), 0) || 1;
  let angle = -Math.PI / 2;
  parts.forEach((p, i) => {
    const sweep = (Math.max(0, p.value) / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, i === hoverIndex ? r + 6 : r, angle, angle + sweep);
    ctx.arc(cx, cy, r * 0.58, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
    angle += sweep;
  });
  ctx.fillStyle = '#17231c';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = hoverIndex >= 0 && parts[hoverIndex] ? parts[hoverIndex].label : 'Total';
  const value = hoverIndex >= 0 && parts[hoverIndex] ? Math.round((parts[hoverIndex].value / total) * 100) + '%' : '100%';
  ctx.fillText(label, cx, cy - 2);
  ctx.font = '400 13px system-ui, sans-serif';
  ctx.fillText(value, cx, cy + 18);
}

export function drawBars(canvas, rows, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const max = Math.max(...rows.map(r => r.value), 1);
  const padL = 8, padR = 8, padT = 34, padB = 28;
  const chartW = w - padL - padR, chartH = h - padT - padB;
  const gap = 10;
  const bw = Math.max(18, (chartW - gap * (rows.length - 1)) / rows.length);
  ctx.font = '11px system-ui, sans-serif';
  rows.forEach((row, i) => {
    const bh = (row.value / max) * chartH;
    const x = padL + i * (bw + gap), y = padT + chartH - bh;
    ctx.fillStyle = row.color || '#1f7a4d';
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, 6);
    ctx.fill();
    ctx.fillStyle = '#17231c';
    ctx.textAlign = 'center';
    ctx.fillText(row.short, x + bw / 2, padT + chartH + 18);
    ctx.fillText(row.display, x + bw / 2, y - 5);
  });
  if (opts.baselineLabel) {
    ctx.fillStyle = '#66736a';
    ctx.textAlign = 'left';
    ctx.fillText(opts.baselineLabel, padL, 12);
  }
}

export function drawLine(canvas, points, opts = {}) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 52, padR = 14, padT = 16, padB = 30;
  const chartW = w - padL - padR, chartH = h - padT - padB;
  const max = Math.max(...points.map(p => p.y), 1) * 1.15;
  const min = 0;
  ctx.strokeStyle = '#d7e0d9';
  ctx.fillStyle = '#66736a';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const val = min + (max - min) * (g / 4);
    const y = padT + chartH - (g / 4) * chartH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y); ctx.stroke();
    ctx.fillText(opts.format ? opts.format(val) : String(Math.round(val)), padL - 6, y + 4);
  }
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = padL + (points.length === 1 ? chartW / 2 : (i / (points.length - 1)) * chartW);
    const y = padT + chartH - ((p.y - min) / (max - min)) * chartH;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    p._x = x; p._y = y;
  });
  ctx.strokeStyle = opts.color || '#1f7a4d';
  ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
  ctx.fillStyle = opts.color || '#1f7a4d';
  points.forEach(p => { ctx.beginPath(); ctx.arc(p._x, p._y, 3.5, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#66736a'; ctx.textAlign = 'center';
  points.forEach(p => ctx.fillText(p.x, p._x, padT + chartH + 20));
  if (opts.hoverIndex >= 0 && points[opts.hoverIndex]) {
    const p = points[opts.hoverIndex];
    ctx.fillStyle = '#17231c';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText((opts.format ? opts.format(p.y) : p.y), p._x, p._y - 10);
  }
}

export function drawProjection(canvas, seriesNow, seriesWhatIf, format) {
  const { ctx, w, h } = setupCanvas(canvas);
  const padL = 56, padR = 64, padT = 16, padB = 30;
  const chartW = w - padL - padR, chartH = h - padT - padB;
  const all = [...seriesNow, ...seriesWhatIf];
  let max = Math.max(...all, 0), min = Math.min(...all, 0);
  if (max === min) max = min + 1;
  const span = (max - min) * 1.12;
  max += span * 0.06; min -= span * 0.06;
  const X = i => padL + (i / (seriesNow.length - 1)) * chartW;
  const Y = v => padT + chartH - ((v - min) / (max - min)) * chartH;
  ctx.strokeStyle = '#d7e0d9';
  ctx.fillStyle = '#66736a';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const val = min + (max - min) * (g / 4);
    const y = padT + chartH - (g / 4) * chartH;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + chartW, y); ctx.stroke();
    ctx.fillText(format(val), padL - 6, y + 4);
  }
  if (min < 0 && max > 0) {
    ctx.strokeStyle = '#b8c6bb';
    ctx.beginPath(); ctx.moveTo(padL, Y(0)); ctx.lineTo(padL + chartW, Y(0)); ctx.stroke();
  }
  const line = (series, color, label) => {
    ctx.beginPath();
    series.forEach((v, i) => { if (i === 0) ctx.moveTo(X(i), Y(v)); else ctx.lineTo(X(i), Y(v)); });
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineWidth = 1;
    const last = series[series.length - 1];
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(X(series.length - 1), Y(last), 4, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, padL + chartW + 8, Y(last) - 2);
    ctx.font = '400 11px system-ui, sans-serif';
    ctx.fillText(format(last), padL + chartW + 8, Y(last) + 12);
    ctx.font = '11px system-ui, sans-serif';
  };
  line(seriesWhatIf, '#e39a2d', 'What-if');
  line(seriesNow, '#1f7a4d', 'Plan now');
  ctx.fillStyle = '#66736a'; ctx.textAlign = 'center';
  seriesNow.forEach((_, i) => { if (i % 2 === 0 || i === seriesNow.length - 1) ctx.fillText('Mo ' + (i + 1), X(i), padT + chartH + 20); });
}
