/* =========================================================
   Panel de visitas · Free Leash
   Lee los eventos de assets/js/analytics.js (localStorage)
   y, si se configura un colector, los combina con los remotos.
   ========================================================= */
const KEY = "fl_analytics_v1";
const REMOTE_KEY = "fl_analytics_remote";

const $ = (s, c = document) => c.querySelector(s);
const fmtNum = new Intl.NumberFormat("es-ES");
const fmtDateTime = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

let allEvents = [];
let rangeDays = 30;

/* ---------- carga ---------- */
function readLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function readRemote() {
  try {
    const raw = localStorage.getItem(REMOTE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function mergeEvents(...groups) {
  const map = new Map();
  groups.flat().forEach((e) => {
    if (!e || !e.ts) return;
    const id = e.id || e.ts + (e.path || "") + (e.vid || "");
    if (!map.has(id)) map.set(id, e);
  });
  return [...map.values()].sort((a, b) => new Date(b.ts) - new Date(a.ts));
}

/* ---------- helpers ---------- */
const isView = (e) => !e.type || e.type === "pageview";
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const safeLabel = (v, fallback = "Desconocido") => (v && String(v).trim() ? String(v) : fallback);

function filtered() {
  const now = Date.now();
  const cutoff = rangeDays === "all" ? 0 : now - rangeDays * 24 * 60 * 60 * 1000;
  return allEvents.filter((e) => isView(e) && new Date(e.ts).getTime() >= cutoff);
}

function countBy(list, keyFn) {
  const map = new Map();
  list.forEach((e) => {
    const k = keyFn(e);
    map.set(k, (map.get(k) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

/* ---------- render ---------- */
function renderKpis(list) {
  const today = new Date().toDateString();
  const visitors = new Set(list.map((e) => e.vid).filter(Boolean));
  const sessions = new Set(list.map((e) => e.sid).filter(Boolean));
  const todayCount = list.filter((e) => new Date(e.ts).toDateString() === today).length;

  $("#kVisits").textContent = fmtNum.format(list.length);
  $("#kVisitors").textContent = fmtNum.format(visitors.size);
  $("#kSessions").textContent = fmtNum.format(sessions.size);
  $("#kToday").textContent = fmtNum.format(todayCount);
  $("#kVisitsHint").textContent = rangeDays === "all" ? "desde el inicio" : `en ${rangeDays} días`;
  $("#kVisitorsHint").textContent = `promedio ${(list.length / Math.max(visitors.size, 1)).toFixed(1)} páginas`;
  $("#kTodayHint").textContent = todayCount === 1 ? "visita hoy" : "visitas hoy";
}

function renderChart(list) {
  const chart = $("#chart");
  const days = rangeDays === "all" ? 30 : Number(rangeDays);
  const today = startOfDay(new Date());
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.push({ date: d, count: 0 });
  }
  const first = buckets[0].date.getTime();
  list.forEach((e) => {
    const t = startOfDay(new Date(e.ts)).getTime();
    const idx = Math.round((t - first) / 86400000);
    if (idx >= 0 && idx < buckets.length) buckets[idx].count++;
  });

  const max = Math.max(1, ...buckets.map((b) => b.count));
  const step = Math.max(1, Math.ceil(buckets.length / 8));
  chart.innerHTML = buckets.map((b, i) => {
    const h = b.count === 0 ? 2 : Math.max(6, Math.round((b.count / max) * 100));
    const label = `${b.date.getDate()}/${b.date.getMonth() + 1}`;
    const showLabel = i % step === 0 || i === buckets.length - 1;
    return `<div class="chart__col" title="${label}: ${b.count} visita(s)">
      ${b.count ? `<span class="chart__val">${b.count}</span>` : ""}
      <div class="chart__bar ${b.count === 0 ? "chart__bar--zero" : ""}" style="height:${h}%"></div>
      <span class="chart__label">${showLabel ? label : ""}</span>
    </div>`;
  }).join("");

  const total = list.length;
  $("#chartSub").textContent = max === 1 && total <= 1 ? "Sin actividad suficiente" : `máximo ${max} en un día`;
}

function renderRank(el, entries, { empty = "Sin datos todavía", limit = 8, suffix = "" } = {}) {
  if (!entries.length) {
    el.innerHTML = `<li class="rank__empty">${empty}</li>`;
    return;
  }
  const total = entries.reduce((n, [, v]) => n + v, 0) || 1;
  const max = entries[0][1];
  el.innerHTML = entries.slice(0, limit).map(([name, value]) => {
    const pct = Math.round((value / total) * 100);
    return `<li class="rank__item">
      <div class="rank__top">
        <span class="rank__name">${escapeHtml(name)}</span>
        <span class="rank__num">${fmtNum.format(value)} · ${pct}%${suffix}</span>
      </div>
      <div class="rank__bar"><div class="rank__fill" style="width:${Math.max(3, Math.round((value / max) * 100))}%"></div></div>
    </li>`;
  }).join("");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderFunnel(views) {
  const cutoff = rangeDays === "all" ? 0 : Date.now() - rangeDays * 24 * 60 * 60 * 1000;
  const actions = allEvents.filter((e) => e.type === "event" && new Date(e.ts).getTime() >= cutoff);
  const adds = actions.filter((e) => e.name === "add_to_cart").length;
  const orders = actions.filter((e) => e.name === "order_placed").length;
  const entries = [
    ["Visitas", views.length],
    ["Añadidos al carrito", adds],
    ["Pedidos iniciados", orders]
  ];
  const total = Math.max(1, views.length);
  $("#funnel").innerHTML = entries.map(([name, value]) => `
    <li class="rank__item">
      <div class="rank__top">
        <span class="rank__name">${name}</span>
        <span class="rank__num">${fmtNum.format(value)}${name === "Visitas" ? "" : ` · ${Math.round((value / total) * 100)}%`}</span>
      </div>
      <div class="rank__bar"><div class="rank__fill" style="width:${Math.max(3, Math.round((value / total) * 100))}%"></div></div>
    </li>`).join("");
}

function renderRecent(list) {
  const rows = list.slice(0, 20);
  $("#recentSub").textContent = rows.length ? `${rows.length} de ${list.length} visitas` : "";
  $("#recent").innerHTML = rows.map((e) => {
    const place = [e.city, e.country].filter(Boolean).join(", ") || "Desconocido";
    const source = e.label || (e.source === "direct" ? "Directo" : e.source || "—");
    return `<tr>
      <td>${fmtDateTime.format(new Date(e.ts))}${e.newVisitor ? ' <span class="tag tag--new">nuevo</span>' : ""}</td>
      <td>${escapeHtml(safeLabel(e.path, "index.html"))}</td>
      <td><span class="tag">${escapeHtml(source)}</span></td>
      <td>${escapeHtml(place)}${e.cc ? ` <span class="tag">${escapeHtml(e.cc)}</span>` : ""}</td>
      <td>${escapeHtml(safeLabel(e.device))}</td>
      <td>${escapeHtml(safeLabel(e.browser))}</td>
    </tr>`;
  }).join("");
  $("#empty").hidden = rows.length > 0;
}

const SOURCE_NAMES = {
  direct: "Directo", internal: "Navegación interna", google: "Google", bing: "Bing", yahoo: "Yahoo",
  duckduckgo: "DuckDuckGo", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok",
  youtube: "YouTube", twitter: "X / Twitter", pinterest: "Pinterest", whatsapp: "WhatsApp",
  linkedin: "LinkedIn", reddit: "Reddit", github: "GitHub", amazon: "Amazon",
  email: "Email", newsletter: "Newsletter", referral: "Sitio externo", other: "Otro"
};

function sourceKey(e) {
  const s = e.source || "otro";
  if (s === "referral" || s === "internal") return s + ":" + (e.label || "");
  return s;
}

function sourceName(key) {
  if (key.startsWith("referral:")) return key.slice(9) || "Sitio externo";
  if (key.startsWith("internal:")) return "Navegación interna";
  if (key.startsWith("utm:")) return key.slice(4) + " (campaña)";
  return SOURCE_NAMES[key] || key;
}

function render() {
  const list = filtered();
  renderKpis(list);
  renderChart(list);
  const sources = countBy(list, sourceKey).map(([k, v]) => [sourceName(k), v]);
  renderRank($("#sources"), sources, { empty: "Aún no hay fuentes registradas" });
  renderRank($("#countries"), countBy(list, (e) => safeLabel(e.country, "Sin geolocalizar")), { empty: "Sin datos de ubicación" });
  renderRank($("#devices"), countBy(list, (e) => safeLabel(e.device)), { empty: "Sin datos" });
  renderRank($("#browsers"), countBy(list, (e) => safeLabel(e.browser)), { empty: "Sin datos" });
  renderRank($("#paths"), countBy(list, (e) => safeLabel(e.path)), { empty: "Sin datos" });
  renderFunnel(list);
  renderRecent(list);
}

/* ---------- acciones ---------- */
function exportCsv() {
  const list = filtered();
  if (!list.length) return;
  const cols = ["ts", "path", "source", "label", "medium", "campaign", "country", "cc", "city", "region", "device", "os", "browser", "lang", "screen", "tz", "vid", "sid", "newVisitor", "ref"];
  const rows = [cols.join(",")].concat(list.map((e) => cols.map((c) => {
    const v = e[c] ?? "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n;]/.test(s) ? `"${s}"` : s;
  }).join(",")));
  const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `freeleash-visitas-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function setModeNote(remoteCount) {
  const note = $("#modeNote");
  const endpoint = (window.FL_ANALYTICS_CONFIG?.endpoint || "").trim();
  if (endpoint && remoteCount > 0) {
    note.hidden = false;
    note.textContent = `Mostrando ${fmtNum.format(remoteCount)} visitas del colector configurado, combinadas con las de este navegador.`;
  } else if (endpoint) {
    note.hidden = true;
  } else {
    note.hidden = false;
    note.textContent = "Modo local: este panel solo puede leer las visitas registradas en este navegador. Para medir a todos los visitantes, conecta un colector (abajo).";
  }
}

async function loadEndpoint(url) {
  const status = $("#endpointStatus");
  status.textContent = "Cargando visitas del colector…";
  try {
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const list = Array.isArray(data) ? data : Array.isArray(data.events) ? data.events : [];
    if (!list.length) throw new Error("el colector no devolvió visitas");
    try { localStorage.setItem(REMOTE_KEY, JSON.stringify(list.slice(-2000))); } catch {}
    window.FL_ANALYTICS_CONFIG.endpoint = url;
    allEvents = mergeEvents(readLocal(), readRemote());
    setModeNote(list.length);
    status.textContent = `Conectado: ${fmtNum.format(list.length)} visitas recibidas.`;
    render();
  } catch (err) {
    status.textContent = `No se pudo cargar el colector: ${err.message}. Revisa la URL y que permita CORS.`;
  }
}

/* ---------- init ---------- */
$("#range").addEventListener("change", (e) => {
  const v = e.target.value;
  rangeDays = v === "all" ? "all" : Number(v);
  render();
});

$("#exportBtn").addEventListener("click", exportCsv);

$("#clearBtn").addEventListener("click", () => {
  if (!confirm("¿Borrar las visitas guardadas en este navegador? Esta acción no se puede deshacer.")) return;
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(REMOTE_KEY);
  } catch {}
  allEvents = [];
  $("#endpointStatus").textContent = "Datos locales borrados.";
  render();
});

$("#endpointForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const url = $("#endpointInput").value.trim();
  if (!url) {
    $("#endpointStatus").textContent = "Escribe la URL del colector o déjala vacía para usar solo los datos locales.";
    return;
  }
  loadEndpoint(url);
});

(function init() {
  allEvents = mergeEvents(readLocal(), readRemote());
  const endpoint = (window.FL_ANALYTICS_CONFIG?.endpoint || "").trim();
  if (endpoint) {
    $("#endpointInput").value = endpoint;
    loadEndpoint(endpoint).catch(() => {});
  }
  setModeNote(readRemote().length);
  render();
})();
