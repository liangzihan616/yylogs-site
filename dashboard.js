"use strict";
const byId = (id) => document.getElementById(id);
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const clock = (value) => {
  const seconds = Math.max(0, Math.floor(value));
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
};
const exact = (seconds) => {
  const tenths = Math.round(seconds * 10);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, "0")}`;
};
const percent = (seconds) => `${seconds * 100 / combat.seconds}%`;
const axisTimes = (parts) => Array.from({ length: parts + 1 }, (_, i) => combat.seconds * i / parts);
const formatted = (value) => new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(value);
const stats = document.querySelectorAll(".stat-value");
stats[0].innerHTML = `${formatted(combat.totalDamage / 10000)} <small>万</small>`;
stats[1].textContent = clock(combat.battleSeconds);
stats[3].innerHTML = `${combat.players.length} <small>人</small>`;
const heroDuration = byId("hero-duration");
if (heroDuration) heroDuration.textContent = clock(combat.battleSeconds);
const hpY = (hp) => 40 - hp * .36;
const hpPoints = combat.hpTrend.map((hp, i) => `${1 + i * 100 / (combat.hpTrend.length - 1)},${hpY(hp)}`);
const hpTrend = byId("hp-trend");
hpTrend.innerHTML = `<path d="M${hpPoints.join(" L")} L101 42 H1Z"/><polyline points="${hpPoints.join(" ")}"/><circle class="hp-marker" r="3.1" fill="#fff" stroke="#4c8ac1" stroke-width="1.6"/>`;
const hpMarker = hpTrend.querySelector(".hp-marker");
const hpValue = byId("replay-hp");
function hpAt(progress) {
  const last = combat.hpTrend.length - 1;
  const index = progress * last;
  const start = Math.floor(index);
  const a = combat.hpTrend[start];
  const b = combat.hpTrend[Math.min(start + 1, last)];
  return a + (b - a) * (index - start);
}

const picker = byId("player-picker");
const replay = byId("replay-clock");
const replayToggle = byId("replay-toggle");
const replayBar = replayToggle.closest(".replay-bar");
const replayTime = byId("replay-time");
const reference = document.querySelector(".timeline-reference");
const timeline = byId("buff-timeline");
const bossList = byId("boss-list");
let snapshot = combat.snapshot;
let frame = null;
let lastFrame = 0;
let lastPaint = 0;
let ranges = [];
let plotMarker;
let plotTimeX;
replay.max = combat.seconds;
replay.value = snapshot;
byId("replay-end").textContent = ` / ${clock(combat.seconds)}`;
for (const { name } of combat.players) picker.add(new Option(name));
bossList.innerHTML = combat.boss.map(({ name }) => `<li>
  <span class="effect-icon">${icon("target")}</span>
  <div class="effect-text"><strong>${name}</strong><small></small></div>
  <span class="time-ring" aria-hidden="true"></span><span class="time-left"></span>
</li>`).join("");
const bossRows = Array.from(bossList.children).map((row) => ({
  row, status: row.querySelector("small"), ring: row.querySelector(".time-ring"), time: row.querySelector(".time-left")
}));
function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}
function paintSnapshot() {
  const time = clock(snapshot);
  const progress = snapshot / combat.seconds;
  const hp = hpAt(progress);
  hpMarker.setAttribute("cx", 1 + 100 * progress);
  hpMarker.setAttribute("cy", hpY(hp));
  setText(hpValue, hp > 0 && hp < .5 ? "<1" : String(Math.round(hp)));
  plotMarker?.setAttribute("transform", `translate(${plotTimeX(snapshot)},0)`);
  setText(replayTime, time);
  setText(reference, `快照 ${time}`);
  replay.setAttribute("aria-valuetext", `战斗时间 ${exact(snapshot)}`);
  replay.style.setProperty("--played", percent(snapshot));
  timeline.style.setProperty("--snapshot", percent(snapshot));
  for (const node of ranges) {
    const state = snapshot < Number(node.dataset.start) ? "future" : snapshot >= Number(node.dataset.end) ? "ended" : "active";
    if (node.dataset.state !== state) node.dataset.state = state;
  }
  combat.boss.forEach(({ spans }, i) => {
    const { row, status, ring, time: remaining } = bossRows[i];
    const span = spans.find(([a, b]) => a <= snapshot && snapshot < b);
    row.classList.toggle("is-active", Boolean(span));
    setText(status, span ? "生效中" : "此时未生效");
    if (!span) {
      ring.style.setProperty("--remaining", "0%");
      setText(remaining, "—");
      return;
    }
    const [a, b, truncated] = span;
    ring.style.setProperty("--remaining", `${100 * (b - snapshot) / (b - a)}%`);
    setText(remaining, `${truncated ? "≥ " : ""}${(b - snapshot).toFixed(1)} 秒`);
  });
}
function renderBuffs() {
  const player = combat.players[picker.selectedIndex] || combat.players[0];
  const axis = `<div class="timeline-axis"><span class="axis-title">Buff 名称</span><div class="timeline-ticks" aria-hidden="true">${axisTimes(4).map((t) => `<span>${clock(t)}</span>`).join("")}</div></div>`;
  const rows = player.buffs.map(([name, glyph, tone, spans]) => {
    const chunks = spans.map(([start, end, truncated]) => {
      const time = `${exact(start)}–${exact(end)}${truncated ? " · 持续至演示结束" : ""}`;
      return `<span class="buff-range ${tone}" data-start="${start}" data-end="${end}" style="--position:${percent(start)};--length:${percent(end - start)}" title="${time}"><span class="sr-only">${time}</span></span>`;
    }).join("");
    return `<div class="buff-row"><div class="buff-label"><span class="effect-icon ${tone}">${icon(glyph)}</span><span>${name}</span></div><div class="buff-track"><div class="track-ticks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>${chunks}</div></div>`;
  }).join("");
  timeline.innerHTML = axis + rows;
  timeline.setAttribute("role", "group");
  timeline.setAttribute("aria-label", `${player.name}的 Buff 时间轴`);
  ranges = Array.from(timeline.querySelectorAll(".buff-range"));
  paintSnapshot();
}
function setPlaying(playing) {
  if (frame !== null) cancelAnimationFrame(frame);
  frame = null;
  lastFrame = 0;
  lastPaint = 0;
  replayBar.classList.toggle("is-playing", playing);
  replayToggle.innerHTML = icon(playing ? "pause" : "play");
  replayToggle.setAttribute("aria-label", playing ? "暂停战斗回放" : "以 4 倍速播放战斗");
  if (playing) frame = requestAnimationFrame(replayFrame);
}
function replayFrame(now) {
  if (lastFrame) snapshot = Math.min(combat.seconds, snapshot + (now - lastFrame) * .004);
  lastFrame = now;
  if (now - lastPaint >= 100 || snapshot >= combat.seconds) {
    lastPaint = now;
    replay.value = snapshot;
    paintSnapshot();
  }
  if (snapshot < combat.seconds) frame = requestAnimationFrame(replayFrame);
  else setPlaying(false);
}
function pauseReplay() {
  setPlaying(false);
  replay.value = snapshot;
  paintSnapshot();
}
replayToggle.addEventListener("click", () => {
  if (frame !== null) return pauseReplay();
  if (snapshot >= combat.seconds) {
    snapshot = 0;
    replay.value = snapshot;
    paintSnapshot();
  }
  setPlaying(true);
});
replay.addEventListener("input", () => {
  if (frame !== null) setPlaying(false);
  snapshot = Number(replay.value);
  paintSnapshot();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && frame !== null) pauseReplay();
});
picker.addEventListener("change", renderBuffs);
renderBuffs();

const chart = byId("dps-chart");
const graph = byId("dps-svg");
const slider = byId("dps-probe");
const tooltip = byId("chart-tooltip");
const lineLegend = byId("line-legend");
const shown = new Set(combat.players.map((_, i) => i));
const points = combat.times.length;
const peak = Math.max(...combat.players.flatMap((player) => player.values));
const tickScale = 10 ** Math.floor(Math.log10(peak / 4));
const tickSize = Math.ceil(peak / 4 / tickScale) * tickScale;
let geometry;
let cursorNode;
let dpsActive = false;

function drawLegend() {
  lineLegend.innerHTML = combat.players.map(({ name, color }, index) =>
    `<button type="button" data-index="${index}" aria-pressed="true"><span class="line-dot" style="--series:${color}"></span>${name}</button>`
  ).join("");
}
function clearCursor() {
  dpsActive = false;
  tooltip.hidden = true;
  if (cursorNode) cursorNode.innerHTML = "";
}
function activateCursor() {
  dpsActive = true;
  renderCursor();
}
const dpsValue = (value) => `${value.toFixed(1)}K`;

function renderCursor() {
  if (!geometry || !cursorNode) return;
  const index = Number(slider.value);
  const { stepX, valueY, top, bottom, width, left } = geometry;
  const px = stepX(index);
  const time = clock(Math.round(combat.times[index]));
  const values = combat.players.map((player, i) => ({ ...player, value: player.values[index], active: shown.has(i) })).filter((player) => player.active);
  slider.setAttribute("aria-valuetext", `${time}，${values.map(({ name, value }) => `${name} ${dpsValue(value)} DPS`).join("，")}`);
  if (!dpsActive) return;
  cursorNode.innerHTML = `<line class="cursorline" x1="${px}" x2="${px}" y1="${top}" y2="${bottom}"/>` +
    values.map(({ color, value }) => `<circle cx="${px}" cy="${valueY(value)}" r="4.3" fill="#fff" stroke="${color}" stroke-width="2"/>`).join("");
  tooltip.innerHTML = `<strong>${time}</strong>` + values.map(({ name, color, value }) =>
    `<span class="tip-row"><i class="line-dot" style="--series:${color}"></i><span>${name}</span><b>${dpsValue(value)}</b></span>`
  ).join("");
  const tipWidth = 142;
  const suggested = px + tipWidth + 17 > width ? px - tipWidth - 12 : px + 12;
  tooltip.style.left = `${Math.min(width - tipWidth, Math.max(left, suggested))}px`;
  tooltip.hidden = false;
}

function spline(data, stepX, valueY) {
  const pts = data.map((value, i) => [stepX(i), valueY(value)]);
  const d = pts.slice(1).map(([x, y], i) => {
    const [x0, y0] = pts[i];
    const mid = (x0 + x) / 2;
    return ` C${mid} ${y0} ${mid} ${y} ${x} ${y}`;
  }).join("");
  return `M${pts[0].join(" ")}${d}`;
}

function drawChart() {
  const { width, height } = chart.getBoundingClientRect();
  if (width <= 0 || height <= 0) return;
  const compact = width < 520;
  const left = compact ? 36 : 44;
  const right = compact ? 12 : 19;
  const top = 13;
  const bottom = height - 27;
  const end = width - right;
  const valueY = (k) => bottom - (bottom - top) * k / (4 * tickSize);
  const timeX = (sec) => left + (end - left) * sec / combat.seconds;
  const stepX = (i) => timeX(combat.times[i]);
  geometry = { width, left, top, bottom, stepX, valueY };
  chart.style.setProperty("--plot-left", `${left}px`);
  chart.style.setProperty("--plot-right", `${right}px`);
  chart.style.setProperty("--plot-top", `${top}px`);
  chart.style.setProperty("--plot-bottom", `${height - bottom}px`);
  graph.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const times = axisTimes(compact ? 4 : 5);
  const horizontal = Array.from({ length: 5 }, (_, i) => i * tickSize).map((k) =>
    `<line class="gridline" x1="${left}" x2="${end}" y1="${valueY(k)}" y2="${valueY(k)}"/><text x="${left - 6}" y="${valueY(k) + 4}" text-anchor="end">${k ? k + "K" : "0"}</text>`
  ).join("");
  const vertical = times.map((sec, i) =>
    `<line class="gridline" x1="${timeX(sec)}" x2="${timeX(sec)}" y1="${top}" y2="${bottom}"/><text x="${timeX(sec)}" y="${bottom + 19}" text-anchor="${i === 0 ? "start" : i === times.length - 1 ? "end" : "middle"}">${clock(sec)}</text>`
  ).join("");
  const gradients = combat.players.map(({ color }, i) =>
    `<linearGradient id="dps-fill-${i}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity=".${i === 0 ? 18 : 10}"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient>`
  ).join("");
  const series = combat.players.map((player, i) => ({ ...player, index: i, path: spline(player.values, stepX, valueY) })).filter(({ index }) => shown.has(index)).reverse();
  const fills = series.map(({ path, index }) => `<path d="${path} L${stepX(points - 1)} ${bottom}H${stepX(0)}Z" fill="url(#dps-fill-${index})"/>`).join("");
  const lines = series.map(({ path, color, style, index }) =>
    `<path class="curve" d="${path}" stroke="${color}" stroke-width="${index === 0 ? 2.5 : 2.15}" stroke-dasharray="${style}"/>`
  ).join("");
  graph.innerHTML = `<defs>${gradients}</defs>${horizontal}${vertical}${fills}${lines}<line class="replay-plot-marker" y1="${top}" y2="${bottom}" transform="translate(${timeX(snapshot)},0)"/><g class="chart-cursor"></g>`;
  plotMarker = graph.querySelector(".replay-plot-marker");
  plotTimeX = timeX;
  cursorNode = graph.querySelector(".chart-cursor");
  renderCursor();
}

drawLegend();
lineLegend.addEventListener("click", (event) => {
  const item = event.target.closest("button[data-index]");
  if (!item) return;
  const index = Number(item.dataset.index);
  if (shown.has(index)) {
    if (shown.size === 1) return;
    shown.delete(index);
  } else shown.add(index);
  lineLegend.querySelectorAll("button").forEach((button) => {
    const isShown = shown.has(Number(button.dataset.index));
    button.setAttribute("aria-pressed", String(isShown));
    if (isShown && shown.size === 1) button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
  });
  drawChart();
});
slider.max = points - 1;
slider.addEventListener("focus", activateCursor);
slider.addEventListener("input", activateCursor);
slider.addEventListener("blur", clearCursor);
slider.addEventListener("keydown", (event) => {
  if (event.key === "Escape") clearCursor();
});
function selectDpsPoint(event) {
  const bounds = slider.getBoundingClientRect();
  const target = (event.clientX - bounds.left) / bounds.width * combat.seconds;
  slider.value = combat.times.reduce((nearest, time, i) =>
    Math.abs(time - target) < Math.abs(combat.times[nearest] - target) ? i : nearest, 0);
  activateCursor();
}
slider.addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse" && event.buttons === 0) selectDpsPoint(event);
});
slider.addEventListener("pointerup", selectDpsPoint);
slider.addEventListener("pointerleave", () => {
  if (document.activeElement !== slider || !slider.matches(":focus-visible")) clearCursor();
});
const redraw = new ResizeObserver(drawChart);
redraw.observe(chart);
drawChart();

const donut = byId("skills-donut");
const skillLegend = byId("skill-legend");
const circumference = 2 * Math.PI * 83;
let selectedSkill = null;

function renderDonut() {
  let accumulated = 0;
  const segments = combat.skills.map(({ share, color }, index) => {
    const length = circumference * share / 100;
    const offset = circumference * accumulated / 100;
    accumulated += share;
    const opacity = selectedSkill === null || selectedSkill === index ? 1 : .25;
    return `<circle class="donut-segment" cx="110" cy="110" r="83" fill="none" stroke="${color}" stroke-width="22" stroke-dasharray="${Math.max(.1, length - 4)} ${circumference}" stroke-dashoffset="-${offset}" transform="rotate(-90 110 110)" opacity="${opacity}"/>`;
  }).join("");
  const ringMarkup = `<circle cx="110" cy="110" r="100" fill="none" stroke="#e2eef9"/><circle cx="110" cy="110" r="83" fill="none" stroke="#e3eff9" stroke-width="22"/>${segments}<circle cx="110" cy="110" r="67" fill="none" stroke="#e1edf8"/>`;
  donut.querySelectorAll(".donut-bg").forEach((part) => part.remove());
  donut.insertAdjacentHTML("beforeend", `<g class="donut-bg">${ringMarkup}</g>`);
  const active = selectedSkill === null ? null : combat.skills[selectedSkill];
  byId("donut-label").textContent = active ? active.name : "总 DPS";
  const value = active ? active.share.toFixed(1) : (combat.teamDps / 1000).toFixed(2);
  byId("donut-value").innerHTML = `${value}<span>${active ? "%" : "K"}</span>`;
  skillLegend.querySelectorAll("button").forEach((row, index) => row.setAttribute("aria-pressed", String(index === selectedSkill)));
}

skillLegend.innerHTML = combat.skills.map(({ name, icon: glyph, share, color }, index) =>
  `<button class="skill-row" type="button" data-index="${index}" aria-pressed="false"><span class="effect-icon">${icon(glyph)}</span><strong>${name}</strong><span class="skill-fraction" style="--series:${color};--bar:${share / Math.max(...combat.skills.map((skill) => skill.share)) * 100}%" aria-hidden="true"><i></i></span><span class="skill-pct">${share.toFixed(1)}%</span></button>`
).join("");
skillLegend.addEventListener("click", (event) => {
  const row = event.target.closest("button[data-index]");
  if (!row) return;
  const index = Number(row.dataset.index);
  selectedSkill = selectedSkill === index ? null : index;
  renderDonut();
});
renderDonut();
