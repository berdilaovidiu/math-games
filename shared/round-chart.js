/* The chart of the last 12 rounds: correct answers as bars, seconds per answer as a line.
   Uses the colours of the page. Each round needs { score, speed }; speed is null when nothing was timed.
   most: how many questions a round has. */
window.roundChart = (sessions, label, most = 10) => {
  const ss = sessions.slice(-12);
  const W = 340, H = 170, padL = 22, padR = 26, padB = 22, padT = 10;
  const bw = (W - padL - padR) / Math.max(ss.length, 1);
  const maxT = Math.max(6, ...ss.map(s => s.speed / 1000));
  const yS = v => padT + (H - padT - padB) * (1 - v / most);
  const yT = v => padT + (H - padT - padB) * (1 - v / maxT);
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">`;
  [0, most / 2, most].forEach(v => { svg += `<line x1="${padL}" x2="${W - padR}" y1="${yS(v)}" y2="${yS(v)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${padL - 6}" y="${yS(v) + 4}" font-size="10" text-anchor="end" fill="var(--ink-soft)" font-family="Nunito">${v}</text>`; });
  svg += `<text x="${W - padR + 6}" y="${yT(maxT) + 4}" font-size="10" fill="#E58E14" font-family="Nunito">${maxT.toFixed(0)}s</text><text x="${W - padR + 6}" y="${yT(0) + 4}" font-size="10" fill="#E58E14" font-family="Nunito">0s</text>`;
  ss.forEach((s, i) => {
    const x = padL + i * bw + bw * .18, w = bw * .64;
    svg += `<rect x="${x}" y="${yS(s.score)}" width="${w}" height="${yS(0) - yS(s.score)}" rx="5" fill="var(--orchid)" opacity="${i === ss.length - 1 ? 1 : .55}"/>`;
    svg += `<text x="${x + w / 2}" y="${H - 6}" font-size="10" text-anchor="middle" fill="var(--ink-soft)" font-family="Nunito">${sessions.length - ss.length + i + 1}</text>`;
  });
  const dots = ss.map((s, i) => s.speed == null ? null : [padL + i * bw + bw / 2, yT(s.speed / 1000)]).filter(Boolean);
  svg += `<polyline points="${dots.join(' ')}" fill="none" stroke="#FFB627" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  dots.forEach(([x, y]) => { svg += `<circle cx="${x}" cy="${y}" r="4" fill="#FFB627" stroke="var(--card)" stroke-width="2"/>`; });
  return svg + '</svg>';
};
